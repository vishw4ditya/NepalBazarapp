import { supabase } from '../lib/supabase';

export async function validateCouponCode(code) {
  const normalized = code.trim().toUpperCase();
  if (!normalized) throw new Error('Please enter a coupon code.');

  const { data, error } = await supabase
    .from('coupons')
    .select('id, code, discount_type, discount_value, status, expires_at')
    .eq('code', normalized)
    .eq('status', 'active')
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new Error('Coupon code is invalid or inactive.');

  if (data.expires_at && new Date(data.expires_at) < new Date()) {
    throw new Error('This coupon has expired.');
  }

  return data;
}

export function computeCouponDiscount(coupon, subtotal) {
  if (!coupon) return 0;
  const val = Number(coupon.discount_value || 0);
  if (coupon.discount_type === 'percentage') {
    return Number(((subtotal * val) / 100).toFixed(2));
  }
  return Math.min(subtotal, val);
}

/**
 * Revalidates prices & stock against live Supabase tables before creating order.
 */
export async function placeCustomerOrder({
  customerId,
  customerEmail,
  customerPhone,
  address,
  shippingMethod,
  paymentMethod,
  couponCode,
  cartItems,
}) {
  if (!customerId) throw new Error('You must be signed in to place an order.');
  if (!cartItems || cartItems.length === 0) throw new Error('Your cart is empty.');
  if (!address) throw new Error('Delivery address is required.');

  // 1. Fetch authoritative product & variant data from Supabase
  const productIds = [...new Set(cartItems.map((i) => i.productId))];
  const { data: dbProducts, error: prodErr } = await supabase
    .from('products')
    .select('id, name, sku, price, status, product_variants ( id, sku, price, stock_quantity )')
    .in('id', productIds);

  if (prodErr) throw prodErr;

  const validatedItems = [];
  let subtotal = 0;

  for (const item of cartItems) {
    const dbProd = (dbProducts || []).find((p) => p.id === item.productId);
    if (!dbProd || dbProd.status !== 'active') {
      throw new Error(`${item.name} is no longer available.`);
    }

    let unitPrice = Number(dbProd.price);
    let sku = dbProd.sku;
    let variantId = item.variantId || null;

    if (variantId) {
      const dbVar = (dbProd.product_variants || []).find((v) => v.id === variantId);
      if (!dbVar) throw new Error(`Selected variant for ${dbProd.name} is unavailable.`);
      if (Number(dbVar.stock_quantity) < item.quantity) {
        throw new Error(`Only ${dbVar.stock_quantity} units left for ${dbProd.name}.`);
      }
      if (dbVar.price) unitPrice = Number(dbVar.price);
      if (dbVar.sku) sku = dbVar.sku;
    }

    subtotal += unitPrice * item.quantity;
    validatedItems.push({
      product_id: dbProd.id,
      variant_id: variantId,
      product_name: dbProd.name,
      sku: sku || dbProd.sku || 'SKU',
      quantity: item.quantity,
      unit_price: unitPrice,
      line_total: Number((unitPrice * item.quantity).toFixed(2)),
    });
  }

  // 2. Revalidate coupon server-side
  let coupon = null;
  let discountAmount = 0;
  if (couponCode) {
    coupon = await validateCouponCode(couponCode);
    discountAmount = computeCouponDiscount(coupon, subtotal);
  }

  const shippingAmount = shippingMethod === 'express' ? 15 : subtotal > 100 ? 0 : 12;
  const taxAmount = Number((Math.max(0, subtotal - discountAmount) * 0.085).toFixed(2));
  const totalAmount = Number(
    Math.max(0, subtotal - discountAmount + shippingAmount + taxAmount).toFixed(2)
  );

  const orderNumber = `ORD-${Date.now().toString().slice(-6)}`;
  const paymentStatus = paymentMethod === 'cod' ? 'pending' : 'pending';

  // 3. Create order record
  const { data: order, error: orderErr } = await supabase
    .from('orders')
    .insert({
      order_number: orderNumber,
      customer_id: customerId,
      customer_email: customerEmail,
      customer_phone: customerPhone || address.phone || null,
      order_status: 'pending',
      fulfillment_status: 'unfulfilled',
      payment_status: paymentStatus,
      subtotal,
      discount_amount: discountAmount,
      tax_amount: taxAmount,
      shipping_amount: shippingAmount,
      total_amount: totalAmount,
      coupon_id: coupon?.id || null,
      shipping_address: address,
      billing_address: address,
      payment_method: paymentMethod,
    })
    .select()
    .single();

  if (orderErr) throw orderErr;

  // 4. Insert order_items
  const itemsPayload = validatedItems.map((vi) => ({ ...vi, order_id: order.id }));
  const { error: itemsErr } = await supabase.from('order_items').insert(itemsPayload);
  if (itemsErr) throw itemsErr;

  // 5. Log initial order_status_history
  await supabase.from('order_status_history').insert({
    order_id: order.id,
    previous_status: null,
    new_status: 'pending',
    notes: 'Order placed by customer',
  });

  // 6. Create notification
  await supabase.from('notifications').insert({
    recipient_id: customerId,
    notification_type: 'order',
    title: `Order ${orderNumber} placed`,
    message: `Your order of $${totalAmount.toFixed(2)} has been received.`,
    is_read: false,
  });

  return order;
}

export async function fetchCustomerOrders(customerId) {
  const { data, error } = await supabase
    .from('orders')
    .select(
      `
      id,
      order_number,
      order_status,
      fulfillment_status,
      payment_status,
      subtotal,
      discount_amount,
      tax_amount,
      shipping_amount,
      total_amount,
      shipping_address,
      payment_method,
      created_at,
      order_items (
        id,
        product_id,
        variant_id,
        product_name,
        sku,
        quantity,
        unit_price,
        products (
          product_images ( image_url, is_primary )
        )
      ),
      shipments (
        id,
        carrier,
        tracking_number,
        tracking_url,
        shipment_status,
        shipped_at,
        delivered_at
      )
    `
    )
    .eq('customer_id', customerId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function fetchOrderDetail(orderId, customerId) {
  const { data, error } = await supabase
    .from('orders')
    .select(
      `
      *,
      order_items (
        id,
        product_id,
        variant_id,
        product_name,
        sku,
        quantity,
        unit_price,
        products (
          product_images ( image_url, is_primary )
        )
      ),
      shipments ( * ),
      order_status_history ( id, previous_status, new_status, notes, created_at ),
      returns ( id, return_status, return_reason, created_at ),
      refunds ( id, amount, refund_status, reason, processed_at, created_at )
    `
    )
    .eq('id', orderId)
    .eq('customer_id', customerId)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function cancelCustomerOrder(orderId, customerId) {
  const { data, error } = await supabase
    .from('orders')
    .update({ order_status: 'cancelled' })
    .eq('id', orderId)
    .eq('customer_id', customerId)
    .in('order_status', ['pending', 'processing'])
    .select()
    .single();

  if (error) throw error;

  await supabase.from('order_status_history').insert({
    order_id: orderId,
    previous_status: 'processing',
    new_status: 'cancelled',
    notes: 'Cancelled by customer',
  });

  return data;
}

export async function submitReturnRequest({ orderId, customerId, reason, items }) {
  const { data: ret, error: retErr } = await supabase
    .from('returns')
    .insert({
      order_id: orderId,
      customer_id: customerId,
      return_status: 'requested',
      return_reason: reason,
    })
    .select()
    .single();

  if (retErr) throw retErr;

  if (items?.length > 0) {
    await supabase.from('return_items').insert(
      items.map((it) => ({
        return_id: ret.id,
        order_item_id: it.orderItemId,
        quantity: it.quantity,
      }))
    );
  }

  return ret;
}
