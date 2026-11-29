import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Copy, MapPin, Truck, MessageCircle, RotateCcw, WifiOff } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { fetchOrderDetail, submitReturnRequest } from '../services/orderService';
import Header from '../components/Header';
import { StatusBadge } from '../components/ui/Primitives';
import TrackingTimeline from '../components/TrackingTimeline';
import { BottomSheet, EmptyState, LoadingSkeleton } from '../components/ui/Feedback';

const STATUS_TO_STAGE = {
  pending: 0,
  confirmed: 1,
  processing: 2,
  packed: 3,
  shipped: 4,
  in_transit: 5,
  out_for_delivery: 6,
  delivered: 7,
};

export default function OrderTrackingPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { customer, cancelOrder, showToast, refreshOrders } = useStore();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showReturnSheet, setShowReturnSheet] = useState(false);
  const [returnReason, setReturnReason] = useState('');
  const [submittingReturn, setSubmittingReturn] = useState(false);

  const loadOrder = useCallback(async () => {
    if (!customer?.id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchOrderDetail(id, customer.id);
      setOrder(data);
    } catch (err) {
      setError(err.message || 'Unable to load order details.');
    } finally {
      setLoading(false);
    }
  }, [id, customer?.id]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  if (loading) {
    return (
      <div className="flex-1 flex flex-col bg-[#FAF9F6]">
        <Header title="Order Details" />
        <div className="p-4">
          <LoadingSkeleton type="list" />
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="flex-1 flex flex-col bg-[#FAF9F6]">
        <Header title="Order Details" />
        <EmptyState
          icon={WifiOff}
          title={error ? 'Unable to load order' : 'Order not found'}
          description={error || 'This order could not be found.'}
          actionLabel={error ? 'Retry' : 'Back to Orders'}
          onAction={() => (error ? loadOrder() : navigate('/orders'))}
        />
      </div>
    );
  }

  const shipment = order.shipments?.[0];
  const statusLower = (shipment?.shipment_status || order.order_status || 'pending').toLowerCase();
  const isCancelled = order.order_status?.toLowerCase() === 'cancelled';
  const stage = STATUS_TO_STAGE[statusLower] ?? 0;
  const addr = order.shipping_address;

  const copyTracking = () => {
    if (!shipment?.tracking_number) return;
    navigator.clipboard?.writeText(shipment.tracking_number);
    showToast('Tracking number copied');
  };

  const handleCancel = async () => {
    await cancelOrder(order.id);
    await loadOrder();
  };

  const handleReturnSubmit = async (e) => {
    e.preventDefault();
    if (!returnReason.trim()) return;
    setSubmittingReturn(true);
    try {
      await submitReturnRequest({
        orderId: order.id,
        customerId: customer.id,
        reason: returnReason.trim(),
        items: (order.order_items || []).map((it) => ({
          orderItemId: it.id,
          quantity: it.quantity,
        })),
      });
      showToast('Return request submitted', 'success');
      setShowReturnSheet(false);
      setReturnReason('');
      await loadOrder();
      await refreshOrders();
    } catch (err) {
      showToast(err.message || 'Failed to submit return', 'error');
    } finally {
      setSubmittingReturn(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-[#FAF9F6] pb-6 animate-fade-in">
      <Header title={order.order_number} />

      <div className="px-4 pt-4 space-y-4">
        {/* Shipment / Status Card */}
        <div className="bg-white rounded-2xl border border-[#ECEAE4] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] text-[#71717A] font-medium">Order Status</p>
              <p className="text-base font-extrabold text-[#18181B] capitalize">
                {order.order_status}
              </p>
            </div>
            <StatusBadge
              status={
                order.order_status.charAt(0).toUpperCase() + order.order_status.slice(1)
              }
            />
          </div>

          {shipment ? (
            <div className="pt-2.5 border-t border-[#F4F2ED] flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-[#52525B]">
                <Truck className="w-4 h-4 text-[#18181B]" />
                <span className="font-semibold text-[#18181B]">
                  {shipment.carrier || 'Carrier'}
                </span>
              </div>
              {shipment.tracking_number && (
                <button
                  type="button"
                  onClick={copyTracking}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#71717A] hover:text-[#18181B]"
                >
                  <span className="truncate max-w-[130px]">{shipment.tracking_number}</span>
                  <Copy className="w-3 h-3" />
                </button>
              )}
            </div>
          ) : (
            <p className="text-[11px] text-[#71717A] pt-2 border-t border-[#F4F2ED]">
              Tracking details will appear once your order is dispatched.
            </p>
          )}
        </div>

        {/* Shipment Timeline */}
        <div className="bg-white rounded-2xl border border-[#ECEAE4] p-4">
          <h2 className="text-sm font-bold text-[#18181B] mb-4">Shipment Progress</h2>
          <TrackingTimeline currentStage={stage} isCancelled={isCancelled} />
        </div>

        {/* Return & Refund Status if present */}
        {(order.returns?.length > 0 || order.refunds?.length > 0) && (
          <div className="bg-white rounded-2xl border border-[#ECEAE4] p-4 space-y-2">
            <h2 className="text-sm font-bold text-[#18181B]">Returns & Refunds</h2>
            {order.returns?.map((r) => (
              <div key={r.id} className="text-xs flex justify-between text-[#52525B]">
                <span>Return ({r.return_reason})</span>
                <span className="font-bold text-[#18181B] capitalize">{r.return_status}</span>
              </div>
            ))}
            {order.refunds?.map((rf) => (
              <div key={rf.id} className="text-xs flex justify-between text-[#52525B]">
                <span>Refund (${Number(rf.amount).toFixed(2)})</span>
                <span className="font-bold text-emerald-700 capitalize">{rf.refund_status}</span>
              </div>
            ))}
          </div>
        )}

        {/* Delivery Address */}
        {addr && (
          <div className="bg-white rounded-2xl border border-[#ECEAE4] p-4">
            <h2 className="text-sm font-bold text-[#18181B] mb-2 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#71717A]" />
              <span>Delivery Address</span>
            </h2>
            <p className="text-xs font-semibold text-[#18181B]">{addr.full_name}</p>
            <p className="text-xs text-[#52525B] mt-0.5 leading-relaxed">
              {addr.address_line_1}
              {addr.address_line_2 ? `, ${addr.address_line_2}` : ''}, {addr.city},{' '}
              {addr.state} {addr.postal_code}
            </p>
            <p className="text-[11px] text-[#71717A] mt-1">{addr.phone}</p>
          </div>
        )}

        {/* Ordered Items */}
        <div className="bg-white rounded-2xl border border-[#ECEAE4] p-4 space-y-3">
          <h2 className="text-sm font-bold text-[#18181B]">Items in Order</h2>
          {(order.order_items || []).map((item) => (
            <div
              key={item.id}
              onClick={() => navigate(`/product/${item.product_id}`)}
              className="flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#18181B] truncate">
                  {item.product_name}
                </p>
                <p className="text-[11px] text-[#71717A]">
                  SKU: {item.sku} • Qty {item.quantity}
                </p>
              </div>
              <span className="text-xs font-bold text-[#18181B]">
                ${(Number(item.unit_price) * Number(item.quantity)).toFixed(2)}
              </span>
            </div>
          ))}
          <div className="border-t border-[#F4F2ED] pt-2.5 flex justify-between text-xs font-bold text-[#18181B]">
            <span>Total ({order.payment_method})</span>
            <span>${Number(order.total_amount || 0).toFixed(2)}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/support')}
            className="flex-1 h-11 rounded-2xl bg-white border border-[#ECEAE4] text-xs font-bold text-[#18181B] flex items-center justify-center gap-1.5"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Support</span>
          </button>

          {['pending', 'processing'].includes(order.order_status?.toLowerCase()) && (
            <button
              type="button"
              onClick={handleCancel}
              className="flex-1 h-11 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700"
            >
              Cancel Order
            </button>
          )}

          {order.order_status?.toLowerCase() === 'delivered' &&
            (!order.returns || order.returns.length === 0) && (
              <button
                type="button"
                onClick={() => setShowReturnSheet(true)}
                className="flex-1 h-11 rounded-2xl bg-[#18181B] text-white text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Request Return</span>
              </button>
            )}
        </div>
      </div>

      <BottomSheet
        isOpen={showReturnSheet}
        onClose={() => setShowReturnSheet(false)}
        title="Request Return"
      >
        <form onSubmit={handleReturnSubmit} className="space-y-3 pb-4">
          <p className="text-xs text-[#52525B]">
            Tell us why you would like to return items from {order.order_number}.
          </p>
          <textarea
            rows={3}
            required
            placeholder="Reason for return (e.g. Damaged item, wrong size)..."
            value={returnReason}
            onChange={(e) => setReturnReason(e.target.value)}
            className="w-full p-3.5 rounded-xl bg-white border border-[#ECEAE4] text-sm text-[#18181B]"
          />
          <button
            type="submit"
            disabled={submittingReturn}
            className="w-full h-11 rounded-2xl bg-[#18181B] text-white text-sm font-bold disabled:opacity-50"
          >
            {submittingReturn ? 'Submitting...' : 'Submit Return Request'}
          </button>
        </form>
      </BottomSheet>
    </div>
  );
}
