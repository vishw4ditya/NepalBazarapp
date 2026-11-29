import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Trash2, ShoppingBag, ImageOff } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { fetchProducts } from '../services/productService';
import { PriceDisplay, Rating } from '../components/ui/Primitives';
import { EmptyState, LoadingSkeleton } from '../components/ui/Feedback';

export default function WishlistPage() {
  const navigate = useNavigate();
  const { wishlist, toggleWishlist, addToCart, cartCount } = useStore();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (wishlist.length === 0) {
      setItems([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    fetchProducts({ limit: 50 })
      .then((res) => {
        setItems(res.products.filter((p) => wishlist.includes(p.id)));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [wishlist]);

  return (
    <div className="flex-1 flex flex-col bg-[#FAF9F6] pb-6 animate-fade-in">
      <div className="sticky top-0 z-20 bg-[#FAF9F6]/95 backdrop-blur-md border-b border-[#ECEAE4]/70 px-4 pt-4 pb-3 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-extrabold text-[#18181B]">Wishlist</h1>
          <p className="text-[11px] text-[#71717A]">{items.length} saved items</p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/cart')}
          aria-label="Open cart"
          className="relative w-9 h-9 rounded-full bg-white border border-[#ECEAE4] flex items-center justify-center text-[#18181B]"
        >
          <ShoppingBag className="w-4 h-4" />
          {cartCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#C2593F] text-white text-[10px] font-bold flex items-center justify-center">
              {cartCount}
            </span>
          )}
        </button>
      </div>

      <div className="px-4 pt-4 flex-1">
        {loading ? (
          <LoadingSkeleton type="list" />
        ) : items.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="Your wishlist is empty"
            description="Tap the heart icon on any product to save your favorites here."
            actionLabel="Discover Products"
            onAction={() => navigate('/explore')}
          />
        ) : (
          <div className="space-y-3">
            {items.map((product) => (
              <div
                key={product.id}
                onClick={() => navigate(`/product/${product.id}`)}
                className="bg-white rounded-2xl border border-[#ECEAE4] p-3 flex gap-3 cursor-pointer hover:border-[#D4D0C7] transition-all"
              >
                <div className="w-22 h-22 rounded-xl bg-[#F4F2ED] overflow-hidden shrink-0 flex items-center justify-center">
                  {product.images?.[0] ? (
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImageOff className="w-5 h-5 text-[#A1A1AA]" />
                  )}
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-[13px] font-bold text-[#18181B] line-clamp-2 leading-snug">
                        {product.name}
                      </h3>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleWishlist(product.id);
                        }}
                        aria-label="Remove from wishlist"
                        className="text-[#A1A1AA] hover:text-[#C2593F] p-0.5 shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    {product.rating > 0 && (
                      <div className="mt-1">
                        <Rating rating={product.rating} count={product.reviewCount} />
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between mt-2.5">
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
                      className="px-3.5 py-1.5 rounded-full bg-[#18181B] text-white text-[11px] font-bold hover:bg-[#27272A] disabled:bg-[#E4E4E7] disabled:text-[#A1A1AA]"
                    >
                      {product.inStock ? 'Add to Cart' : 'Out of Stock'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
