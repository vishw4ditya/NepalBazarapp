import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2, Clock, Package, ArrowRight } from 'lucide-react';
import { StatusBadge } from '../components/ui/Primitives';

export default function PaymentSuccessPage() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const order = state?.order;

  if (!order) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center bg-[#FAF9F6]">
        <CheckCircle2 className="w-12 h-12 text-[#18181B] mb-3" />
        <h1 className="text-lg font-extrabold text-[#18181B]">Order Submitted</h1>
        <p className="text-xs text-[#71717A] mt-1 mb-6">
          View your latest order status in My Orders.
        </p>
        <button
          type="button"
          onClick={() => navigate('/orders')}
          className="w-full h-11 rounded-2xl bg-[#18181B] text-white text-xs font-bold"
        >
          View Orders
        </button>
      </div>
    );
  }

  const isPaid = order.payment_status?.toLowerCase() === 'paid';

  return (
    <div className="flex-1 flex flex-col justify-between bg-[#FAF9F6] px-5 py-8 animate-fade-in">
      <div className="flex-1 flex flex-col items-center justify-center text-center">
        <div
          className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${
            isPaid ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
          }`}
        >
          {isPaid ? <CheckCircle2 className="w-9 h-9" /> : <Clock className="w-9 h-9" />}
        </div>

        <h1 className="text-xl font-extrabold text-[#18181B]">
          {isPaid ? 'Order Confirmed' : 'Order Placed • Payment Pending'}
        </h1>
        <p className="text-xs text-[#71717A] mt-1.5 max-w-[270px] leading-relaxed">
          {isPaid
            ? 'Your order has been confirmed and sent to fulfillment.'
            : 'Your order is saved in our system. Payment status will update once confirmed.'}
        </p>

        <div className="w-full bg-white rounded-2xl border border-[#ECEAE4] p-4 mt-6 space-y-3 text-left">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#71717A]">Order Number</span>
            <span className="font-bold text-[#18181B]">{order.order_number}</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#71717A]">Payment Status</span>
            <StatusBadge status={isPaid ? 'Paid' : 'Pending'} />
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#71717A]">Order Total</span>
            <span className="font-bold text-[#18181B]">
              ${Number(order.total_amount || 0).toFixed(2)}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#71717A]">Payment Method</span>
            <span className="font-semibold text-[#18181B] uppercase">{order.payment_method}</span>
          </div>
        </div>
      </div>

      <div className="space-y-2.5 pt-4 pb-safe">
        <button
          type="button"
          onClick={() => navigate(`/orders/${order.id}/track`)}
          className="w-full h-12 rounded-2xl bg-[#18181B] text-white text-sm font-bold flex items-center justify-center gap-2"
        >
          <Package className="w-4 h-4" />
          <span>View Order</span>
        </button>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="w-full h-12 rounded-2xl bg-white border border-[#ECEAE4] text-[#18181B] text-sm font-bold flex items-center justify-center gap-1.5"
        >
          <span>Continue Shopping</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
