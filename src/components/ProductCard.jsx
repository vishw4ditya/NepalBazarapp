import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Plus, ImageOff } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PriceDisplay, Rating } from './ui/Primitives';

export default function ProductCard({ product, compact = false }) {
  const navigate = useNavigate();
  const { isWishlisted, toggleWishlist, addToCart } = useStore();
  const wishlisted = isWishlisted(product.id);
  const hasDiscount = product.originalPrice > product.price;
  const discountPct = hasDiscount
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <div
      onClick={() => navigate(`/product/${product.id}`)}
      className={`group bg-white rounded-2xl border border-[#ECEAE4] p-2.5 flex flex-col cursor-pointer hover:border-[#D4D0C7] transition-all active:scale-[0.99] ${
        compact ? 'w-[164px] shrink-0' : 'w-full'
      }`}
    >
      <div className="relative aspect-square rounded-xl overflow-hidden bg-[#F4F2ED] mb-2.5 flex items-center justify-center">
        {product.images?.[0] ? (
          <img
            src={product.images[0]}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <ImageOff className="w-6 h-6 text-[#A1A1AA]" />
        )}
        {hasDiscount && (
          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#18181B]/90 text-white text-[10px] font-semibold backdrop-blur-sm">
            -{discountPct}%
          </span>
        )}
        {!product.inStock && (
          <span className="absolute inset-x-0 bottom-0 py-1 bg-black/60 text-white text-[10px] font-semibold text-center backdrop-blur-sm">
            Out of Stock
          </span>
        )}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-sm hover:scale-105 transition-transform"
        >
          <Heart
            className={`w-3.5 h-3.5 transition-colors ${
              wishlisted ? 'fill-[#C2593F] text-[#C2593F]' : 'text-[#52525B]'
            }`}
          />
        </button>
      </div>

      <div className="flex items-center justify-between gap-1 mb-0.5">
        <span className="text-[10px] font-medium uppercase tracking-wider text-[#71717A] truncate">
          {product.brand}
        </span>
        {product.rating > 0 && <Rating rating={product.rating} />}
      </div>

      <h3 className="text-[13px] font-semibold text-[#18181B] leading-snug line-clamp-2 mb-2 min-h-[36px]">
        {product.name}
      </h3>

      <div className="mt-auto flex items-end justify-between gap-1">
        <PriceDisplay
          price={product.price}
          originalPrice={product.originalPrice}
          size="sm"
          showBadge={false}
        />
        <button
          type="button"
          disabled={!product.inStock}
          onClick={(e) => {
            e.stopPropagation();
            addToCart(product);
          }}
          aria-label={`Add ${product.name} to cart`}
          className="w-7 h-7 rounded-full bg-[#18181B] text-white flex items-center justify-center shrink-0 hover:bg-[#27272A] disabled:bg-[#E4E4E7] disabled:text-[#A1A1AA] active:scale-95 transition-all"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
