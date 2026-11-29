import React from 'react';
import { Minus, Plus, Search, X } from 'lucide-react';

export function QuantitySelector({ value, onDecrease, onIncrease, min = 1, compact = false }) {
  return (
    <div
      className={`inline-flex items-center border border-[#E4E4E7] bg-white rounded-full ${
        compact ? 'h-7 px-1 gap-1.5' : 'h-9 px-1.5 gap-3'
      }`}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onDecrease();
        }}
        disabled={value <= min}
        aria-label="Decrease quantity"
        className={`${
          compact ? 'w-5 h-5' : 'w-7 h-7'
        } rounded-full flex items-center justify-center text-[#18181B] hover:bg-[#F4F4F5] disabled:opacity-30 transition-colors`}
      >
        <Minus className="w-3.5 h-3.5" />
      </button>
      <span className={`${compact ? 'text-xs' : 'text-sm'} font-semibold min-w-[16px] text-center`}>
        {value}
      </span>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onIncrease();
        }}
        aria-label="Increase quantity"
        className={`${
          compact ? 'w-5 h-5' : 'w-7 h-7'
        } rounded-full flex items-center justify-center text-[#18181B] hover:bg-[#F4F4F5] transition-colors`}
      >
        <Plus className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

export function SearchBar({
  value,
  onChange,
  onClear,
  onSubmit,
  placeholder = 'Search headphones, watches, carry...',
  autoFocus = false,
  readOnly = false,
  onClick,
}) {
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && onSubmit) {
      onSubmit(value);
    }
  };

  return (
    <div
      onClick={onClick}
      className={`flex items-center gap-2.5 bg-white border border-[#E6E4DF] rounded-2xl px-3.5 h-11 shadow-[0_1px_2px_rgba(0,0,0,0.03)] focus-within:border-[#18181B] transition-colors ${
        readOnly ? 'cursor-pointer' : ''
      }`}
    >
      <Search className="w-4 h-4 text-[#71717A] shrink-0" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        autoFocus={autoFocus}
        readOnly={readOnly}
        className="w-full bg-transparent text-sm text-[#18181B] placeholder:text-[#A1A1AA] focus:outline-none"
      />
      {value && !readOnly && (
        <button
          type="button"
          onClick={() => (onClear ? onClear() : onChange?.(''))}
          aria-label="Clear search"
          className="w-6 h-6 rounded-full bg-[#F4F4F5] flex items-center justify-center text-[#71717A] hover:text-[#18181B]"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
