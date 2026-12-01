import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Heart,
  Truck,
  RotateCcw,
  ShieldCheck,
  Star,
  ChevronRight,
  ShoppingBag,
  ImageOff,
  WifiOff,
} from 'lucide-react';
import { fetchProductById } from '../services/productService';
import { useStore } from '../context/StoreContext';
import Header from '../components/Header';
import { PriceDisplay, Rating, StatusBadge } from '../components/ui/Primitives';
import { QuantitySelector } from '../components/ui/Controls';
import ProductCard from '../components/ProductCard';
import { EmptyState, LoadingSkeleton } from '../components/ui/Feedback';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { customer, isWishlisted, toggleWishlist, addToCart } = useStore();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [activeImage, setActiveImage] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState(null);
  const [quantity, setQuantity] = useState(1);

  const loadProduct = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchProductById(id, customer?.id || null);
      setData(res);
      if (res?.product?.variants?.length > 0) {
        const firstAvailable =
          res.product.variants.find((v) => Number(v.stock_quantity) > 0) ||
          res.product.variants[0];
        setSelectedVariantId(firstAvailable.id);
      } else {
        setSelectedVariantId(null);
      }
      setActiveImage(0);
      setQuantity(1);
    } catch (err) {
      console.error('Product detail fetch error:', err);
      setError(err.message || 'Failed to load product.');
    } finally {
      setLoading(false);
    }
  }, [id, customer?.id]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  if (loading) {
    return (
      <div className="flex-1 flex flex-col bg-[#FAF9F6]">
        <Header title="" showCart />
        <div className="p-4 space-y-4">
          <div className="aspect-[4/3.6] rounded-2xl bg-[#EAE8E3] animate-pulse" />
          <LoadingSkeleton type="list" />
        </div>
      </div>
    );
  }

  if (error || !data?.product) {
    return (
      <div className="flex-1 flex flex-col bg-[#FAF9F6]">
        <Header title="Product" showCart />
        <EmptyState
          icon={WifiOff}
          title={error ? 'Unable to load product' : 'Product not found'}
          description={error || 'This product may have been removed or is no longer available.'}
          actionLabel={error ? 'Retry' : 'Browse Store'}
          onAction={() => (error ? loadProduct() : navigate('/explore'))}
        />
      </div>
    );
  }

  const { product, reviews, related } = data;
  const selectedVariant = product.variants.find((v) => v.id === selectedVariantId);
  const displayPrice = selectedVariant?.price ? Number(selectedVariant.price) : product.price;
  const displayCompareAt = selectedVariant?.compare_at_price
    ? Number(selectedVariant.compare_at_price)
    : product.originalPrice;
  const availableStock = selectedVariant
    ? Number(selectedVariant.stock_quantity || 0)
    : product.stockQuantity;
  const isAvailable = product.variants.length > 0 ? availableStock > 0 : product.inStock;

  const variantLabel = selectedVariant?.attributes
    ? Object.values(selectedVariant.attributes).join(' • ')
    : selectedVariant?.sku || 'Standard';

  const wishlisted = isWishlisted(product.id);

  const handleAddToCart = () => {
    addToCart(product, {
      variantId: selectedVariantId,
      variantLabel,
      quantity,
    });
  };

  const handleBuyNow = () => {
    const added = addToCart(product, {
      variantId: selectedVariantId,
      variantLabel,
      quantity,
    });
    if (added) navigate('/checkout');
  };

  return (
    <div className="flex-1 flex flex-col bg-[#FAF9F6] relative animate-fade-in">
      <Header
        title=""
        showCart
        rightAction={
          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label="Toggle wishlist"
            className="w-9 h-9 rounded-full bg-white border border-[#ECEAE4] flex items-center justify-center"
          >
            <Heart
              className={`w-4 h-4 ${
                wishlisted ? 'fill-[#C2593F] text-[#C2593F]' : 'text-[#18181B]'
              }`}
            />
          </button>
        }
      />

      <div className="flex-1 pb-24">
        {/* Image Carousel */}
        <div className="relative bg-[#F4F2ED] aspect-[4/3.6] overflow-hidden flex items-center justify-center">
          {product.images?.[activeImage] ? (
            <img
              src={product.images[activeImage]}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <ImageOff className="w-10 h-10 text-[#A1A1AA]" />
          )}
          {product.images.length > 1 && (
            <div className="absolute bottom-3 inset-x-0 flex items-center justify-center gap-1.5">
              {product.images.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImage(idx)}
                  aria-label={`View image ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === activeImage ? 'w-5 bg-[#18181B]' : 'w-1.5 bg-white/80'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        <div className="px-4 pt-4 space-y-5">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold uppercase tracking-wider text-[#71717A]">
                {product.brand}
              </span>
              <StatusBadge status={isAvailable ? 'In Stock' : 'Out of Stock'} />
            </div>
            <h1 className="text-xl font-extrabold text-[#18181B] leading-snug mb-2">
              {product.name}
            </h1>
            <div className="flex items-center justify-between">
              <PriceDisplay price={displayPrice} originalPrice={displayCompareAt} size="lg" />
              {product.rating > 0 && (
                <Rating rating={product.rating} count={reviews.length} size="md" />
              )}
            </div>
          </div>

          {/* Variants */}
          {product.variants.length > 0 && (
            <div>
              <p className="text-xs font-bold text-[#18181B] mb-2">
                Select Option ({availableStock} available)
              </p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => {
                  const label = v.attributes
                    ? Object.values(v.attributes).join(' / ')
                    : v.sku || 'Variant';
                  const active = v.id === selectedVariantId;
                  const out = Number(v.stock_quantity || 0) <= 0;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      disabled={out}
                      onClick={() => {
                        setSelectedVariantId(v.id);
                        setQuantity(1);
                      }}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                        active
                          ? 'bg-[#18181B] text-white border-[#18181B]'
                          : 'bg-white text-[#18181B] border-[#ECEAE4]'
                      } ${out ? 'opacity-40 line-through' : ''}`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity */}
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#18181B]">Quantity</span>
            <QuantitySelector
              value={quantity}
              onDecrease={() => setQuantity((q) => Math.max(1, q - 1))}
              onIncrease={() =>
                setQuantity((q) => Math.min(availableStock || 99, q + 1))
              }
            />
          </div>

          {/* Delivery & Policy */}
          <div className="bg-white rounded-2xl border border-[#ECEAE4] p-3.5 space-y-2.5">
            <div className="flex items-center gap-2.5 text-xs text-[#18181B]">
              <Truck className="w-4 h-4 text-[#71717A] shrink-0" />
              <span className="font-medium">Standard & Express shipping available</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-[#18181B]">
              <RotateCcw className="w-4 h-4 text-[#71717A] shrink-0" />
              <span className="font-medium">Eligible for returns within 30 days</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-[#18181B]">
              <ShieldCheck className="w-4 h-4 text-[#71717A] shrink-0" />
              <span className="font-medium">Verified SKU: {selectedVariant?.sku || product.sku}</span>
            </div>
          </div>

          {/* Description */}
          {product.description && (
            <div>
              <h2 className="text-sm font-bold text-[#18181B] mb-1.5">Description</h2>
              <p className="text-xs text-[#52525B] leading-relaxed">{product.description}</p>
            </div>
          )}

          {/* Reviews */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <h2 className="text-sm font-bold text-[#18181B]">
                Customer Reviews ({reviews.length})
              </h2>
              <button
                type="button"
                onClick={() => navigate(`/product/${product.id}/review`)}
                className="text-xs font-semibold text-[#C2593F] flex items-center gap-0.5"
              >
                <span>Write review</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {reviews.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#ECEAE4] p-4 text-center">
                <p className="text-xs text-[#71717A]">
                  No approved reviews yet. Be the first to review!
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="bg-white rounded-2xl border border-[#ECEAE4] p-3.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#18181B]">
                          {rev.reviewer_name || 'Customer'}
                        </span>
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`w-3 h-3 ${
                                i < rev.rating
                                  ? 'fill-[#EAB308] text-[#EAB308]'
                                  : 'text-[#E4E4E7]'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {rev.status === 'pending' && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700">
                            Pending
                          </span>
                        )}
                        <span className="text-[10px] text-[#A1A1AA]">
                          {new Date(rev.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    {rev.review_title && (
                      <p className="text-xs font-semibold text-[#18181B]">{rev.review_title}</p>
                    )}
                    <p className="text-xs text-[#52525B] leading-relaxed">{rev.review_text}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Related Products */}
          {related.length > 0 && (
            <div>
              <h2 className="text-sm font-bold text-[#18181B] mb-2.5">Related Products</h2>
              <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
                {related.map((item) => (
                  <ProductCard key={item.id} product={item} compact />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Sticky Purchase Bar */}
      <div className="sticky bottom-0 z-20 bg-white/95 backdrop-blur-md border-t border-[#ECEAE4] px-4 py-3 pb-safe flex items-center gap-2.5">
        <button
          type="button"
          disabled={!isAvailable}
          onClick={handleAddToCart}
          className="flex-1 h-11 rounded-2xl border border-[#18181B] bg-white text-[#18181B] text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-[#F4F2ED] disabled:opacity-40"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Add to Cart</span>
        </button>
        <button
          type="button"
          disabled={!isAvailable}
          onClick={handleBuyNow}
          className="flex-1 h-11 rounded-2xl bg-[#18181B] text-white text-xs font-bold hover:bg-[#27272A] disabled:opacity-40"
        >
          {isAvailable ? 'Buy Now' : 'Out of Stock'}
        </button>
      </div>
    </div>
  );
}
