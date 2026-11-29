import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingBag, Tag, X, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import Header from '../components/Header';
import CartItem from '../components/CartItem';
import { EmptyState } from '../components/ui/Feedback';

export default function CartPage() {
  const navigate = useNavigate();
  const {
    cart,
    savedForLater,
    appliedCoupon,
    computeCouponDiscount,
    updateCartQuantity,
    removeFromCart,
    saveForLater,
    moveToCart,
    applyCoupon,
    removeCoupon,
  } = useStore();

  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const couponDiscount = computeCouponDiscount(appliedCoupon, subtotal);
  const shipping = subtotal > 100 || cart.length === 0 ? 0 : 12;
  const tax = Math.max(0, (subtotal - couponDiscount) * 0.085);
  const total = Math.max(0, subtotal - couponDiscount + shipping + tax);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setCouponError('');
    setApplyingCoupon(true);
    try {
      await applyCoupon(couponInput);
      setCouponInput('');
    } catch (err) {
      setCouponError(err.message || 'Invalid coupon code');
    } finally {
      setApplyingCoupon(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-[#FAF9F6] animate-fade-in">
      <Header title={`My Cart (${cart.reduce((s, i) => s + i.quantity, 0)})`} />

      {cart.length === 0 ? (
        <div className="flex-1 flex flex-col justify-center">
          <EmptyState
            icon={ShoppingBag}
            title="Your cart is empty"
            description="Looks like you haven't added anything to your bag yet."
            actionLabel="Start Shopping"
            onAction={() => navigate('/explore')}
          />
          {savedForLater.length > 0 && (
            <div className="px-4 pb-6">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#71717A] mb-2.5">
                Saved for Later ({savedForLater.length})
              </h3>
              <div className="space-y-2.5">
                {savedForLater.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl border border-[#ECEAE4] p-3 flex items-center gap-3"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-[#18181B] truncate">{item.name}</p>
                      <p className="text-xs font-bold text-[#18181B] mt-0.5">${item.price}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => moveToCart(item.id)}
                      className="px-3 py-1.5 rounded-full bg-[#18181B] text-white text-[11px] font-semibold"
                    >
                      Move to Cart
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="flex-1 px-4 pt-4 pb-6 space-y-4">
            <div className="space-y-2.5">
              {cart.map((item) => (
                <CartItem
                  key={item.id}
                  item={item}
                  onUpdateQty={updateCartQuantity}
                  onRemove={removeFromCart}
                  onSaveForLater={saveForLater}
                />
              ))}
            </div>

            {/* Coupon Input */}
            <div className="bg-white rounded-2xl border border-[#ECEAE4] p-3.5">
              <p className="text-xs font-bold text-[#18181B] mb-2 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-[#C2593F]" />
                <span>Promo Code</span>
              </p>
              {appliedCoupon ? (
                <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
                  <div>
                    <p className="text-xs font-bold text-emerald-800">{appliedCoupon.code}</p>
                    <p className="text-[11px] text-emerald-700">
                      {appliedCoupon.discount_type === 'percentage'
                        ? `${appliedCoupon.discount_value}% off`
                        : `$${appliedCoupon.discount_value} off`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="w-6 h-6 rounded-full bg-white flex items-center justify-center text-emerald-800"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <>
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Enter coupon code"
                      className="flex-1 h-10 px-3 rounded-xl bg-[#FAF9F6] border border-[#E6E4DF] text-xs font-medium text-[#18181B] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#18181B]"
                    />
                    <button
                      type="submit"
                      disabled={applyingCoupon}
                      className="px-4 h-10 rounded-xl bg-[#18181B] text-white text-xs font-bold hover:bg-[#27272A] disabled:opacity-50"
                    >
                      {applyingCoupon ? '...' : 'Apply'}
                    </button>
                  </form>
                  {couponError && (
                    <p className="text-[11px] text-rose-600 font-medium mt-1.5">{couponError}</p>
                  )}
                </>
              )}
            </div>

            {/* Summary */}
            <div className="bg-white rounded-2xl border border-[#ECEAE4] p-4 space-y-2.5">
              <h3 className="text-sm font-bold text-[#18181B] mb-1">Estimated Summary</h3>
              <div className="flex justify-between text-xs text-[#52525B]">
                <span>Subtotal</span>
                <span className="font-semibold text-[#18181B]">${subtotal.toFixed(2)}</span>
              </div>
              {couponDiscount > 0 && (
                <div className="flex justify-between text-xs text-emerald-700">
                  <span>Coupon ({appliedCoupon.code})</span>
                  <span className="font-semibold">-${couponDiscount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-xs text-[#52525B]">
                <span>Shipping</span>
                <span className="font-semibold text-[#18181B]">
                  {shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between text-xs text-[#52525B]">
                <span>Estimated Tax (8.5%)</span>
                <span className="font-semibold text-[#18181B]">${tax.toFixed(2)}</span>
              </div>
              <div className="border-t border-[#F4F2ED] pt-2.5 flex justify-between text-sm font-extrabold text-[#18181B]">
                <span>Estimated Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="sticky bottom-0 bg-white/95 backdrop-blur-md border-t border-[#ECEAE4] px-4 py-3 pb-safe">
            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="w-full h-12 rounded-2xl bg-[#18181B] text-white text-sm font-bold flex items-center justify-center gap-2 hover:bg-[#27272A]"
            >
              <span>Proceed to Checkout • ${total.toFixed(2)}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
