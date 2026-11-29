import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, ShoppingBag, ChevronRight, User, WifiOff, Package } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { fetchHomeCatalog } from '../services/productService';
import { SearchBar } from '../components/ui/Controls';
import PromotionalBanner from '../components/PromotionalBanner';
import CategoryCard from '../components/CategoryCard';
import ProductCard from '../components/ProductCard';
import { EmptyState, LoadingSkeleton } from '../components/ui/Feedback';

export default function HomePage() {
  const navigate = useNavigate();
  const { profile, storeSettings, unreadNotificationsCount, cartCount } = useStore();
  const [searchQuery, setSearchQuery] = useState('');

  const [catalog, setCatalog] = useState({
    categories: [],
    featured: [],
    offers: [],
    newest: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadHome = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchHomeCatalog();
      setCatalog(data);
    } catch (err) {
      console.error('Home catalog fetch error:', err);
      setError(err.message || 'Failed to load store catalog.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHome();
  }, [loadHome]);

  const handleSearchSubmit = (q) => {
    navigate(`/explore${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`);
  };

  return (
    <div className="pb-6 animate-fade-in flex-1 flex flex-col">
      {/* Sticky Header */}
      <header className="sticky top-0 z-30 bg-[#FAF9F6]/95 backdrop-blur-md border-b border-[#ECEAE4]/60 px-4 pt-4 pb-3 mb-3 flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigate(profile ? '/profile' : '/auth')}
            className="w-10 h-10 rounded-full overflow-hidden border border-[#E6E4DF] bg-white flex items-center justify-center shrink-0 active:scale-95 transition-transform"
          >
            {profile?.avatar ? (
              <img src={profile.avatar} alt={profile.name} className="w-full h-full object-cover" />
            ) : (
              <User className="w-5 h-5 text-[#18181B]" />
            )}
          </button>
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-[#71717A] tracking-wide uppercase">
              {storeSettings?.store_name || 'KOVA'}
            </p>
            <h1 className="text-base font-extrabold text-[#18181B] truncate">
              {profile ? `Hello, ${profile.firstName}` : 'Welcome to KOVA'}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => navigate('/notifications')}
            aria-label="Notifications"
            className="relative w-10 h-10 rounded-full bg-white border border-[#ECEAE4] flex items-center justify-center text-[#18181B] hover:bg-[#F4F2ED] active:scale-95 transition-all"
          >
            <Bell className="w-[18px] h-[18px]" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#C2593F] text-white text-[9px] font-bold flex items-center justify-center">
                {unreadNotificationsCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => navigate('/cart')}
            aria-label="Cart"
            className="relative w-10 h-10 rounded-full bg-white border border-[#ECEAE4] flex items-center justify-center text-[#18181B] hover:bg-[#F4F2ED] active:scale-95 transition-all"
          >
            <ShoppingBag className="w-[18px] h-[18px]" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#18181B] text-white text-[10px] font-bold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Search Bar */}
      <div className="px-4 mb-4">
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          onSubmit={handleSearchSubmit}
        />
      </div>

      {error ? (
        <EmptyState
          icon={WifiOff}
          title="Unable to connect to store"
          description={error}
          actionLabel="Retry"
          onAction={loadHome}
        />
      ) : loading ? (
        <div className="px-4 space-y-5">
          <div className="h-[164px] rounded-3xl bg-[#EAE8E3] animate-pulse" />
          <LoadingSkeleton type="grid" />
        </div>
      ) : (
        <>
          {/* Promotional Banner */}
          <section className="px-4 mb-6">
            <PromotionalBanner
              featuredProduct={catalog.featured[0] || catalog.newest[0]}
              storeSettings={storeSettings}
            />
          </section>

          {/* Categories */}
          {catalog.categories.length > 0 && (
            <section className="mb-6">
              <div className="px-4 flex items-center justify-between mb-3">
                <h2 className="text-[15px] font-bold text-[#18181B]">Categories</h2>
                <button
                  type="button"
                  onClick={() => navigate('/explore')}
                  className="text-xs font-semibold text-[#71717A] hover:text-[#18181B] flex items-center gap-0.5"
                >
                  <span>See all</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex items-center gap-3.5 overflow-x-auto no-scrollbar px-4">
                {catalog.categories.map((cat) => (
                  <CategoryCard
                    key={cat.id}
                    category={cat}
                    variant="tile"
                    onClick={() => navigate(`/explore?category=${cat.id}`)}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Empty store state if no products published yet */}
          {catalog.newest.length === 0 && catalog.featured.length === 0 ? (
            <EmptyState
              icon={Package}
              title="No products published yet"
              description="Products added and published in the Admin Dashboard will appear here automatically."
              actionLabel="Refresh"
              onAction={loadHome}
            />
          ) : (
            <>
              {/* Featured Products */}
              {catalog.featured.length > 0 && (
                <section className="px-4 mb-6">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-[15px] font-bold text-[#18181B]">Featured</h2>
                    <button
                      type="button"
                      onClick={() => navigate('/explore?sort=featured')}
                      className="text-xs font-semibold text-[#71717A] hover:text-[#18181B] flex items-center gap-0.5"
                    >
                      <span>View all</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-2 gap-3">
                    {catalog.featured.slice(0, 4).map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>
                </section>
              )}

              {/* Special Offers */}
              {catalog.offers.length > 0 && (
                <section className="px-4 mb-6">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <h2 className="text-[15px] font-bold text-[#18181B]">Special Offers</h2>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FEF2F2] text-[#C2593F]">
                        SALE
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('/explore')}
                      className="text-xs font-semibold text-[#71717A] hover:text-[#18181B] flex items-center gap-0.5"
                    >
                      <span>View all</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
                    {catalog.offers.map((product) => (
                      <ProductCard key={product.id} product={product} compact />
                    ))}
                  </div>
                </section>
              )}

              {/* New Arrivals */}
              {catalog.newest.length > 0 && (
                <section className="px-4">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-[15px] font-bold text-[#18181B]">New Arrivals</h2>
                    <button
                      type="button"
                      onClick={() => navigate('/explore?sort=newest')}
                      className="text-xs font-semibold text-[#71717A] hover:text-[#18181B] flex items-center gap-0.5"
                    >
                      <span>View all</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-2 gap-3">
                    {catalog.newest.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
