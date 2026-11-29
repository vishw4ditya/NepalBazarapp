import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function Header({
  title,
  showBack = true,
  onBack,
  showCart = false,
  rightAction = null,
}) {
  const navigate = useNavigate();
  const { cartCount } = useStore();

  return (
    <header className="sticky top-0 z-30 bg-[#FAF9F6]/92 backdrop-blur-md border-b border-[#ECEAE4]/70 px-4 h-14 flex items-center justify-between shrink-0 pt-safe">
      <div className="flex items-center gap-2.5 min-w-0">
        {showBack && (
          <button
            type="button"
            onClick={() => (onBack ? onBack() : navigate(-1))}
            aria-label="Go back"
            className="w-9 h-9 rounded-full bg-white border border-[#ECEAE4] flex items-center justify-center text-[#18181B] hover:bg-[#F4F2ED] active:scale-95 transition-all shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
        )}
        {title && (
          <h1 className="text-base font-bold text-[#18181B] truncate tracking-tight">
            {title}
          </h1>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {rightAction}
        {showCart && (
          <button
            type="button"
            onClick={() => navigate('/cart')}
            aria-label="Open cart"
            className="relative w-9 h-9 rounded-full bg-white border border-[#ECEAE4] flex items-center justify-center text-[#18181B] hover:bg-[#F4F2ED] active:scale-95 transition-all"
          >
            <ShoppingBag className="w-4 h-4" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#C2593F] text-white text-[10px] font-bold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>
        )}
      </div>
    </header>
  );
}
