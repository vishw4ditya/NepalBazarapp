import React from 'react';
import { Sparkles, Tag } from 'lucide-react';

export default function CategoryCard({ category, isActive = false, onClick, variant = 'pill' }) {
  const imageUrl = category.image_url || category.image;
  const Icon = category.id === 'all' ? Sparkles : Tag;

  if (variant === 'tile') {
    return (
      <button
        type="button"
        onClick={onClick}
        className="flex flex-col items-center gap-1.5 shrink-0 group"
      >
        <div
          className={`w-14 h-14 rounded-2xl overflow-hidden border transition-all flex items-center justify-center ${
            isActive
              ? 'border-[#18181B] ring-2 ring-[#18181B]/10 bg-[#18181B] text-white'
              : 'border-[#ECEAE4] bg-white text-[#18181B] group-hover:border-[#D4D0C7]'
          }`}
        >
          {imageUrl ? (
            <img src={imageUrl} alt={category.name} className="w-full h-full object-cover" />
          ) : (
            <Icon className="w-5 h-5" />
          )}
        </div>
        <span
          className={`text-[11px] font-medium max-w-[64px] truncate ${
            isActive ? 'text-[#18181B] font-semibold' : 'text-[#52525B]'
          }`}
        >
          {category.name}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold shrink-0 border transition-all ${
        isActive
          ? 'bg-[#18181B] text-white border-[#18181B]'
          : 'bg-white text-[#52525B] border-[#ECEAE4] hover:border-[#D4D0C7]'
      }`}
    >
      <Icon className="w-3.5 h-3.5" />
      <span>{category.name}</span>
    </button>
  );
}
