import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function PromotionalBanner({ featuredProduct, storeSettings }) {
  const navigate = useNavigate();

  const title = featuredProduct
    ? featuredProduct.name
    : storeSettings?.store_name
    ? `Welcome to ${storeSettings.store_name}`
    : 'Explore New Arrivals';

  const subtitle = featuredProduct
    ? featuredProduct.shortDescription || 'Featured in our live catalog.'
    : 'Discover curated essentials directly from our store.';

  const cta = featuredProduct ? 'View Product' : 'Shop Now';
  const target = featuredProduct ? `/product/${featuredProduct.id}` : '/explore';
  const image = featuredProduct?.images?.[0];

  return (
    <div className="relative rounded-3xl overflow-hidden bg-[#18181B] text-white p-5 min-h-[164px] flex flex-col justify-between shadow-sm">
      {image && (
        <img
          src={image}
          alt={title}
          className="absolute right-0 top-0 h-full w-1/2 object-cover opacity-40"
          style={{
            WebkitMaskImage: 'linear-gradient(to left, rgba(0,0,0,1) 20%, rgba(0,0,0,0) 100%)',
            maskImage: 'linear-gradient(to left, rgba(0,0,0,1) 20%, rgba(0,0,0,0) 100%)',
          }}
        />
      )}
      <div className="relative z-10 max-w-[72%]">
        <span className="inline-block text-[10px] font-bold tracking-[0.14em] uppercase text-white/75 mb-1.5">
          {featuredProduct ? 'FEATURED' : 'STOREFRONT'}
        </span>
        <h2 className="text-lg font-extrabold leading-tight line-clamp-2 mb-1">{title}</h2>
        <p className="text-xs text-white/75 leading-relaxed line-clamp-2 mb-3.5">{subtitle}</p>
        <button
          type="button"
          onClick={() => navigate(target)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white text-[#18181B] text-xs font-bold hover:bg-white/90 active:scale-95 transition-all"
        >
          <span>{cta}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
