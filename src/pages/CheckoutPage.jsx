import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MapPin,
  Plus,
  Truck,
  Zap,
  CreditCard,
  Smartphone,
  Building2,
  Wallet,
  Banknote,
  Check,
  Edit3,
  Lock,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import Header from '../components/Header';
import { EmptyState } from '../components/ui/Feedback';

const PAYMENT_METHODS = [
  { id: 'upi', label: 'UPI', sub: 'Requires payment gateway confirmation', icon: Smartphone },
  { id: 'card', label: 'Credit / Debit Card', sub: 'Requires payment gateway confirmation', icon: CreditCard },
  { id: 'netbanking', label: 'Net Banking', sub: 'Requires payment gateway confirmation', icon: Building2 },
  { id: 'wallet', label: 'Digital Wallet', sub: 'Requires payment gateway confirmation', icon: Wallet },
  { id: 'cod', label: 'Cash on Delivery', sub: 'Pay upon delivery', icon: Banknote },
];

export default function CheckoutPage() {
  const navigate = useNavigate();
  const {
    customer,
    cart,
    addresses,
    appliedCoupon,
    computeCouponDiscount,
    placeOrder,
  } = useStore();

  const [step, setStep] = useState(1);
  const defaultAddr = addresses.find((a) => a.is_default) || addresses[0];
  const [selectedAddressId, setSelectedAddressId] = useState(defaultAddr?.id || '');
  const [shippingMethod, setShippingMethod] = useState('standard');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [isPlacing, setIsPlacing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!selectedAddressId && addresses.length > 0) {
      setSelectedAddressId((addresses.find((a) => a.is_default) || addresses[0]).id);
    }
  }, [addresses, selectedAddressId]);

  if (!customer) {
    return (
      <div className="flex-1 flex flex-col bg-[#FAF9F6]">
        <Header title="Checkout" />
        <EmptyState
          icon={Lock}
          title="Sign in to checkout"
          description="Please sign in or create an account to place your order securely."
          actionLabel="Sign In"
          onAction={() => navigate('/auth', { state: { from: '/checkout' } })}
        />
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="flex-1 flex flex-col bg-[#FAF9F6]">
        <Header title="Checkout" />
        <EmptyState
          icon={CreditCard}
          title="Nothing to checkout"
          description="Add items to your cart before proceeding to checkout."
          actionLabel="Browse Products"
          onAction={() => navigate('/explore')}
        />
      </div>
    );
  }

  const selectedAddress = addresses.find((a) => a.id === selectedAddressId) || addresses[0];
  const subtotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const discount = computeCouponDiscount(appliedCoupon, subtotal);
  const shippingCost = shippingMethod === 'express' ? 15 : subtotal > 100 ? 0 : 12;
  const tax = Number((Math.max(0, subtotal - discount) * 0.085).toFixed(2));
  const total = Number(Math.max(0, subtotal - discount + shippingCost + tax).toFixed(2));

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      setError('Please select or add a delivery address.');
      setStep(1);
      return;
    }
    if (isPlacing) return;
    setError('');
    setIsPlacing(true);
    try {
      const order = await placeOrder({
        address: selectedAddress,
        shippingMethod,
        paymentMethod,
      });
      navigate('/payment-success', { state: { order } });
    } catch (err) {
      setError(err.message || 'Unable to place order. Please review your cart.');
    } finally {
      setIsPlacing(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-[#FAF9F6] animate-fade-in">
      <Header
        title="Checkout"
        onBack={() => (step > 1 ? setStep(step - 1) : navigate(-1))}
      />

      {/* Stepper */}
      <div className="px-4 py-3 bg-white border-b border-[#ECEAE4]">
        <div className="flex items-center justify-between">
          {['Address', 'Shipping', 'Payment', 'Review'].map((label, idx) => {
            const num = idx + 1;
            const active = step === num;
            const done = step > num;
            return (
              <button
                key={label}
                type="button"
                onClick={() => num < step && setStep(num)}
                className="flex items-center gap-1.5"
              >
                <span
                  className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center ${
                    done
                      ? 'bg-emerald-600 text-white'
                      : active
                      ? 'bg-[#18181B] text-white'
                      : 'bg-[#F4F2ED] text-[#A1A1AA]'
                  }`}
                >
                  {done ? <Check className="w-3.5 h-3.5" /> : num}
                </span>
                <span
                  className={`text-[11px] font-semibold ${
                    active || done ? 'text-[#18181B]' : 'text-[#A1A1AA]'
                  }`}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 px-4 py-4 space-y-4">
        {error && (
          <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
            {error}
          </div>
        )}

        {/* Step 1: Delivery Address */}
        {step === 1 && (
          <div className="space-y-3 animate-fade-in">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#18181B]">Select Delivery Address</h2>
              <button
                type="button"
                onClick={() => navigate('/addresses/new')}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#C2593F]"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add New</span>
              </button>
            </div>

            {addresses.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#ECEAE4] p-5 text-center space-y-3">
                <p className="text-xs text-[#71717A]">No saved addresses found.</p>
                <button
                  type="button"
                  onClick={() => navigate('/addresses/new')}
                  className="px-4 py-2 rounded-full bg-[#18181B] text-white text-xs font-bold"
                >
                  Add Delivery Address
                </button>
              </div>
            ) : (
              addresses.map((addr) => {
                const selected = addr.id === selectedAddress?.id;
                return (
                  <div
                    key={addr.id}
                    onClick={() => setSelectedAddressId(addr.id)}
                    className={`rounded-2xl border p-3.5 cursor-pointer transition-all ${
                      selected
                        ? 'bg-white border-[#18181B] ring-1 ring-[#18181B]'
                        : 'bg-white border-[#ECEAE4]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-[#18181B] shrink-0" />
                        <span className="text-xs font-bold text-[#18181B]">{addr.full_name}</span>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#F4F2ED] text-[#52525B]">
                          {addr.address_type}
                        </span>
                        {addr.is_default && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                            Default
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/addresses/${addr.id}/edit`);
                        }}
                        className="text-[#71717A] hover:text-[#18181B]"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-xs text-[#52525B] mt-1.5 pl-6 leading-relaxed">
                      {addr.address_line_1}
                      {addr.address_line_2 ? `, ${addr.address_line_2}` : ''}, {addr.city},{' '}
                      {addr.state} {addr.postal_code}
                    </p>
                    <p className="text-[11px] text-[#71717A] mt-1 pl-6">{addr.phone}</p>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Step 2: Shipping */}
        {step === 2 && (
          <div className="space-y-3 animate-fade-in">
            <h2 className="text-sm font-bold text-[#18181B]">Choose Shipping Method</h2>

            <button
              type="button"
              onClick={() => setShippingMethod('standard')}
              className={`w-full text-left rounded-2xl border p-4 flex items-center justify-between ${
                shippingMethod === 'standard'
                  ? 'bg-white border-[#18181B] ring-1 ring-[#18181B]'
                  : 'bg-white border-[#ECEAE4]'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F4F2ED] flex items-center justify-center">
                  <Truck className="w-5 h-5 text-[#18181B]" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#18181B]">Standard Delivery</p>
                  <p className="text-[11px] text-[#71717A]">3–5 business days</p>
                </div>
              </div>
              <span className="text-xs font-bold text-[#18181B]">
                {subtotal > 100 ? 'Free' : '$12.00'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShippingMethod('express')}
              className={`w-full text-left rounded-2xl border p-4 flex items-center justify-between ${
                shippingMethod === 'express'
                  ? 'bg-white border-[#18181B] ring-1 ring-[#18181B]'
                  : 'bg-white border-[#ECEAE4]'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FEF2F2] flex items-center justify-center">
                  <Zap className="w-5 h-5 text-[#C2593F]" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#18181B]">Express Air Delivery</p>
                  <p className="text-[11px] text-[#71717A]">1–2 business days</p>
                </div>
              </div>
              <span className="text-xs font-bold text-[#18181B]">$15.00</span>
            </button>
          </div>
        )}

        {/* Step 3: Payment */}
        {step === 3 && (
          <div className="space-y-2.5 animate-fade-in">
            <h2 className="text-sm font-bold text-[#18181B] mb-1">Payment Method</h2>
            {PAYMENT_METHODS.map((pm) => {
              const Icon = pm.icon;
              const active = paymentMethod === pm.id;
              return (
                <button
                  key={pm.id}
                  type="button"
                  onClick={() => setPaymentMethod(pm.id)}
                  className={`w-full text-left rounded-2xl border p-3.5 flex items-center justify-between ${
                    active
                      ? 'bg-white border-[#18181B] ring-1 ring-[#18181B]'
                      : 'bg-white border-[#ECEAE4]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#F4F2ED] flex items-center justify-center text-[#18181B]">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#18181B]">{pm.label}</p>
                      <p className="text-[11px] text-[#71717A]">{pm.sub}</p>
                    </div>
                  </div>
                  <div
                    className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                      active ? 'border-[#18181B]' : 'border-[#D4D4D8]'
                    }`}
                  >
                    {active && <span className="w-2 h-2 rounded-full bg-[#18181B]" />}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Step 4: Review */}
        {step === 4 && (
          <div className="space-y-3 animate-fade-in">
            <h2 className="text-sm font-bold text-[#18181B]">Order Review</h2>

            <div className="bg-white rounded-2xl border border-[#ECEAE4] p-3.5 space-y-2.5">
              {cart.map((item) => (
                <div key={item.id} className="flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-[#18181B] truncate">{item.name}</p>
                    <p className="text-[11px] text-[#71717A]">
                      {item.variantLabel} • Qty {item.quantity}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-[#18181B]">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-2xl border border-[#ECEAE4] p-4 space-y-2 text-xs">
              <div className="flex justify-between text-[#52525B]">
                <span>Subtotal</span>
                <span className="font-semibold text-[#18181B]">${subtotal.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount</span>
                  <span className="font-semibold">-${discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#52525B]">
                <span>Tax</span>
                <span className="font-semibold text-[#18181B]">${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[#52525B]">
                <span>Delivery Charges</span>
                <span className="font-semibold text-[#18181B]">
                  {shippingCost === 0 ? 'Free' : `$${shippingCost.toFixed(2)}`}
                </span>
              </div>
              <div className="border-t border-[#F4F2ED] pt-2.5 flex justify-between text-sm font-extrabold text-[#18181B]">
                <span>Total Payable</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="sticky bottom-0 bg-white/95 backdrop-blur-md border-t border-[#ECEAE4] px-4 py-3 pb-safe">
        {step < 4 ? (
          <button
            type="button"
            disabled={step === 1 && !selectedAddress}
            onClick={() => setStep(step + 1)}
            className="w-full h-12 rounded-2xl bg-[#18181B] text-white text-sm font-bold hover:bg-[#27272A] disabled:opacity-40"
          >
            Continue
          </button>
        ) : (
          <button
            type="button"
            disabled={isPlacing}
            onClick={handlePlaceOrder}
            className="w-full h-12 rounded-2xl bg-[#18181B] text-white text-sm font-bold hover:bg-[#27272A] disabled:opacity-60"
          >
            {isPlacing ? 'Validating & Placing Order...' : `Place Order • $${total.toFixed(2)}`}
          </button>
        )}
      </div>
    </div>
  );
}
