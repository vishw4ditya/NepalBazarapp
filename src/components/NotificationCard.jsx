import React from 'react';
import {
  PackageCheck,
  CreditCard,
  Truck,
  CheckCircle2,
  RotateCcw,
  Tag,
} from 'lucide-react';

const TYPE_META = {
  order: { icon: PackageCheck, bg: 'bg-zinc-100 text-[#18181B]' },
  payment: { icon: CreditCard, bg: 'bg-emerald-50 text-emerald-700' },
  shipment: { icon: Truck, bg: 'bg-blue-50 text-blue-700' },
  delivery: { icon: CheckCircle2, bg: 'bg-emerald-50 text-emerald-700' },
  refund: { icon: RotateCcw, bg: 'bg-amber-50 text-amber-700' },
  promo: { icon: Tag, bg: 'bg-[#FEF2F2] text-[#C2593F]' },
};

export default function NotificationCard({ notification, onClick }) {
  const meta = TYPE_META[notification.notification_type] || TYPE_META.order;
  const Icon = meta.icon;
  const timeLabel = new Date(notification.created_at).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left rounded-2xl border p-3.5 flex gap-3 transition-all active:scale-[0.99] ${
        notification.is_read
          ? 'bg-white border-[#ECEAE4]'
          : 'bg-[#FFFDF9] border-[#18181B]/20 shadow-xs'
      }`}
    >
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${meta.bg}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <h4 className="text-[13px] font-bold text-[#18181B] leading-snug">
            {notification.title}
          </h4>
          {!notification.is_read && (
            <span className="w-2 h-2 rounded-full bg-[#C2593F] shrink-0 mt-1.5" />
          )}
        </div>
        <p className="text-xs text-[#52525B] leading-relaxed mt-0.5 line-clamp-2">
          {notification.message}
        </p>
        <span className="inline-block text-[10px] font-medium text-[#A1A1AA] mt-1.5">
          {timeLabel}
        </span>
      </div>
    </button>
  );
}
