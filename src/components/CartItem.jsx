import React from 'react';
import { Trash2, Bookmark, ImageOff } from 'lucide-react';
import { QuantitySelector } from './ui/Controls';
import { PriceDisplay } from './ui/Primitives';

export default function CartItem({ item, onUpdateQty, onRemove, onSaveForLater }) {
  return (
    <div className="bg-white rounded-2xl border border-[#ECEAE4] p-3 flex gap-3 animate-fade-in">
      <div className="w-20 h-20 rounded-xl bg-[#F4F2ED] overflow-hidden shrink-0 flex items-center justify-center">
        {item.image ? (
          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
        ) : (
          <ImageOff className="w-5 h-5 text-[#A1A1AA]" />
        )}
      </div>
      <div className="flex-1 min-w-0 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h4 className="text-[13px] font-semibold text-[#18181B] leading-snug line-clamp-2">
              {item.name}
            </h4>
            <button
              type="button"
              onClick={() => onRemove(item.id)}
              aria-label="Remove item"
              className="text-[#A1A1AA] hover:text-[#C2593F] p-0.5 shrink-0 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
          <p className="text-[11px] text-[#71717A] mt-0.5">
            {item.variantLabel || 'Standard'}
          </p>
        </div>

        <div className="flex items-center justify-between mt-2.5">
          <PriceDisplay price={item.price * item.quantity} size="sm" showBadge={false} />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSaveForLater(item.id)}
              title="Save for later"
              className="text-[11px] font-medium text-[#71717A] hover:text-[#18181B] flex items-center gap-1"
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Save</span>
            </button>
            <QuantitySelector
              compact
              value={item.quantity}
              onDecrease={() => onUpdateQty(item.id, -1)}
              onIncrease={() => onUpdateQty(item.id, 1)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
