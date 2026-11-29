import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, Truck, Package } from 'lucide-react';
import { StatusBadge } from './ui/Primitives';

function formatStatus(status) {
  if (!status) return 'Pending';
  return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
}

export default function OrderCard({ order }) {
  const navigate = useNavigate();
  const items = order.order_items || [];
  const firstItem = items[0];
  const firstImage =
    firstItem?.products?.product_images?.find((i) => i.is_primary)?.image_url ||
    firstItem?.products?.product_images?.[0]?.image_url;
  const totalQty = items.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  const statusLabel = formatStatus(order.order_status);
  const dateLabel = new Date(order.created_at).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="bg-white rounded-2xl border border-[#ECEAE4] p-3.5 space-y-3 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-bold text-[#18181B]">{order.order_number}</p>
          <p className="text-[11px] text-[#71717A]">{dateLabel}</p>
        </div>
        <StatusBadge status={statusLabel} />
      </div>

      <div className="flex items-center gap-3 py-1">
        <div className="w-16 h-16 rounded-xl bg-[#F4F2ED] overflow-hidden shrink-0 flex items-center justify-center">
          {firstImage ? (
            <img src={firstImage} alt={firstItem?.product_name} className="w-full h-full object-cover" />
          ) : (
            <Package className="w-6 h-6 text-[#A1A1AA]" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-[13px] font-semibold text-[#18181B] line-clamp-1">
            {firstItem?.product_name || 'Order Items'}
          </h4>
          {items.length > 1 && (
            <p className="text-[11px] text-[#71717A]">
              +{items.length - 1} more item{items.length > 2 ? 's' : ''}
            </p>
          )}
          <div className="flex items-center gap-3 mt-1.5 text-xs text-[#52525B]">
            <span>Qty: {totalQty}</span>
            <span className="font-bold text-[#18181B]">
              ${Number(order.total_amount || 0).toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 pt-1 border-t border-[#F4F2ED]">
        <button
          type="button"
          onClick={() => navigate(`/orders/${order.id}/track`)}
          className="flex-1 py-2 px-3 rounded-xl bg-[#F4F2ED] text-[#18181B] text-xs font-semibold flex items-center justify-center gap-1 hover:bg-[#EAE7E0] transition-colors"
        >
          <span>View Details</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
        {statusLabel !== 'Cancelled' && (
          <button
            type="button"
            onClick={() => navigate(`/orders/${order.id}/track`)}
            className="flex-1 py-2 px-3 rounded-xl bg-[#18181B] text-white text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-[#27272A] transition-colors"
          >
            <Truck className="w-3.5 h-3.5" />
            <span>Track Order</span>
          </button>
        )}
      </div>
    </div>
  );
}
