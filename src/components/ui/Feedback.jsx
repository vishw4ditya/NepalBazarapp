import React, { useEffect } from 'react';
import { X, CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export function EmptyState({ icon: Icon, title, description, actionLabel, onAction }) {
  return (
    <div className="flex flex-col items-center justify-center text-center px-6 py-14 animate-fade-in">
      <div className="w-16 h-16 rounded-2xl bg-[#F4F2ED] border border-[#E6E4DF] flex items-center justify-center mb-4 text-[#18181B]">
        {Icon && <Icon className="w-7 h-7 stroke-[1.75]" />}
      </div>
      <h3 className="text-base font-bold text-[#18181B] mb-1.5">{title}</h3>
      <p className="text-sm text-[#71717A] max-w-[260px] leading-relaxed mb-5">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="px-5 py-2.5 rounded-full bg-[#18181B] text-white text-sm font-semibold hover:bg-[#27272A] active:scale-[0.98] transition-all"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function LoadingSkeleton({ type = 'grid' }) {
  if (type === 'list') {
    return (
      <div className="space-y-3 animate-pulse">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-white rounded-2xl p-3.5 border border-[#ECEAE4] flex gap-3">
            <div className="w-20 h-20 rounded-xl bg-[#EAE8E3] shrink-0" />
            <div className="flex-1 space-y-2 py-1">
              <div className="h-3.5 bg-[#EAE8E3] rounded w-3/4" />
              <div className="h-3 bg-[#EAE8E3] rounded w-1/2" />
              <div className="h-4 bg-[#EAE8E3] rounded w-1/4 mt-2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-2 gap-3 animate-pulse">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="bg-white rounded-2xl p-2.5 border border-[#ECEAE4]">
          <div className="aspect-square rounded-xl bg-[#EAE8E3] mb-2.5" />
          <div className="h-3 bg-[#EAE8E3] rounded w-1/3 mb-1.5" />
          <div className="h-3.5 bg-[#EAE8E3] rounded w-5/6 mb-2" />
          <div className="h-4 bg-[#EAE8E3] rounded w-1/2" />
        </div>
      ))}
    </div>
  );
}

export function BottomSheet({ isOpen, onClose, title, children }) {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="absolute inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-[1px]">
      <div className="absolute inset-0" onClick={onClose} />
      <div className="relative w-full bg-[#FAF9F6] rounded-t-3xl max-h-[85%] flex flex-col shadow-2xl animate-slide-up">
        <div className="flex justify-center pt-2.5 pb-1">
          <div className="w-10 h-1 rounded-full bg-[#D4D4D8]" />
        </div>
        <div className="flex items-center justify-between px-5 py-3 border-b border-[#ECEAE4]">
          <h3 className="text-base font-bold text-[#18181B]">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#F4F2ED] flex items-center justify-center text-[#18181B]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-4 no-scrollbar">{children}</div>
      </div>
    </div>
  );
}

export function Modal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null;

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center p-5 bg-black/45 backdrop-blur-[1px]">
      <div className="absolute inset-0" onClick={onClose} />
      <div className="relative w-full max-w-[340px] bg-white rounded-3xl p-5 shadow-2xl animate-fade-in">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-bold text-[#18181B]">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-[#F4F2ED] flex items-center justify-center text-[#71717A]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Toast() {
  const { toast } = useStore();
  if (!toast) return null;

  const icons = {
    success: <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />,
    error: <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />,
    default: <Info className="w-4 h-4 text-zinc-300 shrink-0" />,
  };

  return (
    <div className="absolute bottom-20 left-4 right-4 z-50 flex justify-center pointer-events-none">
      <div className="flex items-center gap-2 bg-[#18181B] text-white text-xs font-medium px-4 py-2.5 rounded-full shadow-lg animate-fade-in max-w-full">
        {icons[toast.type] || icons.default}
        <span className="truncate">{toast.message}</span>
      </div>
    </div>
  );
}
