import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import {
  resolveCustomerRecord,
  signInCustomer,
  signUpCustomer,
  signOutCustomer,
  sendPasswordReset,
  updateCustomerProfile,
  fetchCustomerAddresses,
  createCustomerAddress,
  updateCustomerAddress,
  deleteCustomerAddress,
} from '../services/customerService';
import {
  fetchCustomerOrders,
  placeCustomerOrder,
  cancelCustomerOrder,
  validateCouponCode,
  computeCouponDiscount,
} from '../services/orderService';
import {
  fetchNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from '../services/engagementService';
import { fetchStoreSettings } from '../services/productService';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [customer, setCustomer] = useState(null);
  const [storeSettings, setStoreSettings] = useState(null);

  const storageKeyPrefix = customer?.id ? `kova_${customer.id}` : 'kova_guest';

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('kova_guest_cart') || '[]');
    } catch {
      return [];
    }
  });
  const [savedForLater, setSavedForLater] = useState([]);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [wishlist, setWishlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('kova_guest_wishlist') || '[]');
    } catch {
      return [];
    }
  });

  const [addresses, setAddresses] = useState([]);
  const [orders, setOrders] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [toast, setToast] = useState(null);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Persist cart & wishlist per user
  useEffect(() => {
    try {
      localStorage.setItem(`${storageKeyPrefix}_cart`, JSON.stringify(cart));
    } catch {}
  }, [cart, storageKeyPrefix]);

  useEffect(() => {
    try {
      localStorage.setItem(`${storageKeyPrefix}_wishlist`, JSON.stringify(wishlist));
    } catch {}
  }, [wishlist, storageKeyPrefix]);

  const showToast = useCallback((message, type = 'default') => {
    const id = Date.now();
    setToast({ id, message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3000);
  }, []);

  const loadCustomerData = useCallback(async (cust) => {
    if (!cust) {
      setAddresses([]);
      setOrders([]);
      setNotifications([]);
      return;
    }
    try {
      const [addrs, ords, notifs] = await Promise.all([
        fetchCustomerAddresses(cust.id),
        fetchCustomerOrders(cust.id),
        fetchNotifications(cust.id),
      ]);
      setAddresses(addrs);
      setOrders(ords);
      setNotifications(notifs);
    } catch (err) {
      console.error('Error loading customer data:', err);
    }
  }, []);

  // Initialize Supabase Auth session + store_settings
  useEffect(() => {
    fetchStoreSettings().then(setStoreSettings).catch(() => {});

    supabase.auth.getSession().then(async ({ data: { session: s } }) => {
      setSession(s);
      if (s?.user) {
        try {
          const cust = await resolveCustomerRecord(s.user);
          setCustomer(cust);
          // Merge guest cart if any
          const guestCart = JSON.parse(localStorage.getItem('kova_guest_cart') || '[]');
          const userCart = JSON.parse(localStorage.getItem(`kova_${cust.id}_cart`) || '[]');
          if (guestCart.length > 0) {
            const merged = [...userCart];
            for (const g of guestCart) {
              if (!merged.some((u) => u.productId === g.productId && u.variantId === g.variantId)) {
                merged.push(g);
              }
            }
            setCart(merged);
            localStorage.removeItem('kova_guest_cart');
          } else if (userCart.length > 0) {
            setCart(userCart);
          }
          await loadCustomerData(cust);
        } catch (err) {
          console.error('Failed to resolve customer record:', err);
        }
      }
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      setSession(newSession);
      if (newSession?.user) {
        try {
          const cust = await resolveCustomerRecord(newSession.user);
          setCustomer(cust);
          await loadCustomerData(cust);
        } catch (err) {
          console.error('Auth state customer sync error:', err);
        }
      } else {
        setCustomer(null);
        setAddresses([]);
        setOrders([]);
        setNotifications([]);
      }
    });

    return () => subscription.unsubscribe();
  }, [loadCustomerData]);

  // Realtime subscriptions for authenticated customer's orders & notifications
  useEffect(() => {
    if (!customer?.id) return;

    const channel = supabase
      .channel(`customer-${customer.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
          filter: `customer_id=eq.${customer.id}`,
        },
        () => {
          fetchCustomerOrders(customer.id).then(setOrders).catch(console.error);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `recipient_id=eq.${customer.id}`,
        },
        (payload) => {
          setNotifications((prev) => [payload.new, ...prev]);
          showToast(payload.new.title || 'New notification');
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [customer?.id, showToast]);

  // Auth actions
  const login = async (email, password) => {
    const res = await signInCustomer({ email, password });
    showToast('Welcome back!', 'success');
    return res;
  };

  const register = async ({ email, password, fullName, phone }) => {
    const res = await signUpCustomer({ email, password, fullName, phone });
    showToast('Account created! Please check your email if verification is enabled.', 'success');
    return res;
  };

  const logout = async () => {
    await signOutCustomer();
    setCart([]);
    setAppliedCoupon(null);
    showToast('Signed out');
  };

  const resetPassword = async (email) => {
    await sendPasswordReset(email);
    showToast('Password reset link sent to your email', 'success');
  };

  const updateProfile = async (updates) => {
    if (!customer?.id) return;
    const updated = await updateCustomerProfile(customer.id, {
      ...updates,
      isFallback: Boolean(customer._isFallbackProfile),
    });
    setCustomer((prev) => ({
      ...prev,
      ...updated,
      email: updated.email || prev?.email,
    }));
    showToast('Profile updated', 'success');
  };

  // Cart actions
  const addToCart = useCallback(
    (product, options = {}) => {
      if (!product.inStock) {
        showToast('This item is currently out of stock', 'error');
        return false;
      }
      const variantId = options.variantId || product.variants?.[0]?.id || null;
      const selectedVariant = product.variants?.find((v) => v.id === variantId);
      const maxStock = selectedVariant
        ? Number(selectedVariant.stock_quantity || 0)
        : product.stockQuantity ?? 99;
      const qty = Math.min(options.quantity || 1, maxStock);

      if (maxStock <= 0) {
        showToast('Selected variant is out of stock', 'error');
        return false;
      }

      const unitPrice = selectedVariant?.price ? Number(selectedVariant.price) : product.price;
      const variantLabel =
        options.variantLabel ||
        (selectedVariant?.attributes
          ? Object.values(selectedVariant.attributes).join(' • ')
          : 'Standard');

      setCart((prev) => {
        const idx = prev.findIndex(
          (i) => i.productId === product.id && i.variantId === variantId
        );
        if (idx > -1) {
          const nextQty = Math.min(prev[idx].quantity + qty, maxStock);
          const updated = [...prev];
          updated[idx] = { ...updated[idx], quantity: nextQty, price: unitPrice, maxStock };
          return updated;
        }
        return [
          ...prev,
          {
            id: `cart-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            productId: product.id,
            variantId,
            variantLabel,
            name: product.name,
            brand: product.brand,
            price: unitPrice,
            originalPrice: product.originalPrice,
            image: product.images?.[0] || '',
            quantity: qty,
            maxStock,
          },
        ];
      });
      showToast(`Added ${product.name} to cart`, 'success');
      return true;
    },
    [showToast]
  );

  const updateCartQuantity = useCallback((cartItemId, delta) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.id !== cartItemId) return item;
        const max = item.maxStock || 99;
        const next = Math.max(1, Math.min(max, item.quantity + delta));
        return { ...item, quantity: next };
      })
    );
  }, []);

  const removeFromCart = useCallback(
    (cartItemId) => {
      setCart((prev) => prev.filter((item) => item.id !== cartItemId));
      showToast('Removed from cart');
    },
    [showToast]
  );

  const saveForLater = useCallback(
    (cartItemId) => {
      setCart((prev) => {
        const target = prev.find((i) => i.id === cartItemId);
        if (target) {
          setSavedForLater((s) =>
            s.some((x) => x.productId === target.productId && x.variantId === target.variantId)
              ? s
              : [...s, target]
          );
        }
        return prev.filter((i) => i.id !== cartItemId);
      });
      showToast('Saved for later');
    },
    [showToast]
  );

  const moveToCart = useCallback(
    (savedItemId) => {
      setSavedForLater((prev) => {
        const target = prev.find((i) => i.id === savedItemId);
        if (target) setCart((c) => [...c, { ...target, id: `cart-${Date.now()}` }]);
        return prev.filter((i) => i.id !== savedItemId);
      });
      showToast('Moved to cart', 'success');
    },
    [showToast]
  );

  const applyCoupon = async (code) => {
    const coupon = await validateCouponCode(code);
    setAppliedCoupon(coupon);
    showToast(`Coupon ${coupon.code} applied`, 'success');
    return coupon;
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    showToast('Coupon removed');
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCoupon(null);
  };

  // Wishlist
  const toggleWishlist = useCallback(
    (productId) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        showToast(exists ? 'Removed from wishlist' : 'Saved to wishlist', exists ? 'default' : 'success');
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [showToast]
  );

  const isWishlisted = useCallback((productId) => wishlist.includes(productId), [wishlist]);

  // Addresses
  const addAddress = async (addr) => {
    if (!customer?.id) throw new Error('Sign in required');
    const created = await createCustomerAddress(customer.id, addr);
    await fetchCustomerAddresses(customer.id).then(setAddresses);
    showToast('Address saved', 'success');
    return created;
  };

  const updateAddress = async (id, addr) => {
    if (!customer?.id) throw new Error('Sign in required');
    const updated = await updateCustomerAddress(id, customer.id, addr);
    await fetchCustomerAddresses(customer.id).then(setAddresses);
    showToast('Address updated', 'success');
    return updated;
  };

  const deleteAddress = async (id) => {
    if (!customer?.id) throw new Error('Sign in required');
    await deleteCustomerAddress(id, customer.id);
    setAddresses((prev) => prev.filter((a) => a.id !== id));
    showToast('Address deleted');
  };

  const setDefaultAddress = async (id) => {
    const target = addresses.find((a) => a.id === id);
    if (!target || !customer?.id) return;
    await updateCustomerAddress(id, customer.id, { ...target, is_default: true });
    await fetchCustomerAddresses(customer.id).then(setAddresses);
    showToast('Default address updated');
  };

  // Orders
  const placeOrder = async ({ address, shippingMethod, paymentMethod }) => {
    if (!customer?.id) throw new Error('Please sign in to place an order.');
    const order = await placeCustomerOrder({
      customerId: customer.id,
      customerEmail: customer.email || session?.user?.email,
      customerPhone: customer.phone || address?.phone || null,
      address,
      shippingMethod,
      paymentMethod,
      couponCode: appliedCoupon?.code || null,
      cartItems: cart,
    });
    clearCart();
    await fetchCustomerOrders(customer.id).then(setOrders);
    return order;
  };

  const cancelOrder = async (orderId) => {
    if (!customer?.id) return;
    await cancelCustomerOrder(orderId, customer.id);
    await fetchCustomerOrders(customer.id).then(setOrders);
    showToast('Order cancelled');
  };

  // Notifications
  const markAsRead = async (id) => {
    await markNotificationRead(id);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
  };

  const markAllRead = async () => {
    if (!customer?.id) return;
    await markAllNotificationsRead(customer.id);
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    showToast('All notifications marked as read');
  };

  const unreadNotificationsCount = notifications.filter((n) => !n.is_read).length;
  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);

  const profile = customer
    ? {
        id: customer.id,
        firstName: customer.first_name || 'Customer',
        lastName: customer.last_name || '',
        name: `${customer.first_name || ''} ${customer.last_name || ''}`.trim() || customer.email,
        email: customer.email,
        phone: customer.phone || '',
        avatar: customer.avatar_url || null,
      }
    : null;

  return (
    <StoreContext.Provider
      value={{
        session,
        authLoading,
        customer,
        profile,
        storeSettings,
        login,
        register,
        logout,
        resetPassword,
        updateProfile,
        cart,
        cartCount,
        savedForLater,
        appliedCoupon,
        computeCouponDiscount,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        saveForLater,
        moveToCart,
        applyCoupon,
        removeCoupon,
        clearCart,
        wishlist,
        toggleWishlist,
        isWishlisted,
        addresses,
        addAddress,
        updateAddress,
        deleteAddress,
        setDefaultAddress,
        orders,
        refreshOrders: () => customer?.id && fetchCustomerOrders(customer.id).then(setOrders),
        placeOrder,
        cancelOrder,
        notifications,
        unreadNotificationsCount,
        markNotificationAsRead: markAsRead,
        markAllNotificationsRead: markAllRead,
        toast,
        showToast,
        isOffline,
        setIsOffline,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
