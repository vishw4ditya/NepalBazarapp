import React from 'react';
import { Star } from 'lucide-react';

export function PriceDisplay({ price, originalPrice, size = 'md', showBadge = true }) {
  const hasDiscount = originalPrice && originalPrice > price;
  const discountPct = hasDiscount ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;

  const priceSizes = {
    sm: 'text-sm font-semibold',
    md: 'text-base font-bold',
    lg: 'text-2xl font-bold',
  };

  return (
    <div className="flex items-center flex-wrap gap-1.5">
      <span className={`${priceSizes[size]} text-[#18181B] tracking-tight`}>
        ${Number(price).toFixed(price % 1 === 0 ? 0 : 2)}
      </span>
      {hasDiscount && (
        <>
          <span className="text-xs text-[#71717A] line-through">
            ${Number(originalPrice).toFixed(0)}
          </span>
          {showBadge && (
            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-[#FEF2F2] text-[#C2593F]">
              -{discountPct}%
            </span>
          )}
        </>
      )}
    </div>
  );
}

export function Rating({ rating, count, size = 'sm' }) {
  return (
    <div className="inline-flex items-center gap-1">
      <Star
        className={`${size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'} fill-[#EAB308] text-[#EAB308]`}
      />
      <span className={`${size === 'sm' ? 'text-xs' : 'text-sm'} font-semibold text-[#18181B]`}>
        {rating}
      </span>
      {count !== undefined && (
        <span className={`${size === 'sm' ? 'text-xs' : 'text-sm'} text-[#71717A]`}>
          ({count})
        </span>
      )}
    </div>
  );
}

export function StatusBadge({ status }) {
  const styles = {
    Processing: 'bg-amber-50 text-amber-700 border-amber-200/70',
    Shipped: 'bg-blue-50 text-blue-700 border-blue-200/70',
    Delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
    Cancelled: 'bg-rose-50 text-rose-700 border-rose-200/70',
    'In Stock': 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
    'Out of Stock': 'bg-zinc-100 text-zinc-600 border-zinc-200',
    Pending: 'bg-amber-50 text-amber-700 border-amber-200/70',
    Paid: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
        styles[status] || 'bg-zinc-100 text-zinc-700 border-zinc-200'
      }`}
    >
      {status}
    </span>
  );
}
