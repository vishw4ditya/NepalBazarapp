import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { SlidersHorizontal, ArrowUpDown, SearchX, ShoppingBag, WifiOff } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { fetchCategories, fetchProducts } from '../services/productService';
import { SearchBar } from '../components/ui/Controls';
import CategoryCard from '../components/CategoryCard';
import ProductCard from '../components/ProductCard';
import { BottomSheet, EmptyState, LoadingSkeleton } from '../components/ui/Feedback';

const SORT_OPTIONS = [
  { id: 'newest', label: 'Newest' },
  { id: 'featured', label: 'Featured' },
  { id: 'price_asc', label: 'Price: Low to High' },
  { id: 'price_desc', label: 'Price: High to Low' },
];

export default function ExplorePage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { cartCount } = useStore();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [debouncedQuery, setDebouncedQuery] = useState(query);
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'all');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'newest');
  const [maxPrice, setMaxPrice] = useState(1000);
  const [inStockOnly, setInStockOnly] = useState(false);

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showFilterSheet, setShowFilterSheet] = useState(false);
  const [showSortSheet, setShowSortSheet] = useState(false);

  // Debounce search input
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQuery(query);
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    fetchCategories().then(setCategories).catch(console.error);
  }, []);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchProducts({
        categoryId: selectedCategory,
        search: debouncedQuery,
        maxPrice: maxPrice < 1000 ? maxPrice : null,
        sortBy,
        page,
        limit: 20,
      });
      const list = inStockOnly ? res.products.filter((p) => p.inStock) : res.products;
      setProducts(list);
      setTotalCount(inStockOnly ? list.length : res.totalCount);
    } catch (err) {
      console.error('Explore fetch error:', err);
      setError(err.message || 'Failed to load products.');
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, debouncedQuery, maxPrice, sortBy, page, inStockOnly]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const resetFilters = () => {
    setSelectedCategory('all');
    setMaxPrice(1000);
    setInStockOnly(false);
    setQuery('');
    setPage(1);
  };

  const activeFilterCount =
    (selectedCategory !== 'all' ? 1 : 0) + (maxPrice < 1000 ? 1 : 0) + (inStockOnly ? 1 : 0);

  return (
    <div className="flex-1 flex flex-col pb-6 animate-fade-in">
      <div className="sticky top-0 z-20 bg-[#FAF9F6]/95 backdrop-blur-md border-b border-[#ECEAE4]/70 px-4 pt-4 pb-3 space-y-3">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-extrabold text-[#18181B]">Explore</h1>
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

        <SearchBar value={query} onChange={setQuery} />

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-4 px-4">
          <CategoryCard
            category={{ id: 'all', name: 'All' }}
            isActive={selectedCategory === 'all'}
            onClick={() => {
              setSelectedCategory('all');
              setPage(1);
            }}
          />
          {categories.map((cat) => (
            <CategoryCard
              key={cat.id}
              category={cat}
              isActive={selectedCategory === cat.id}
              onClick={() => {
                setSelectedCategory(cat.id);
                setPage(1);
              }}
            />
          ))}
        </div>

        {/* Filter & Sort */}
        <div className="flex items-center justify-between pt-0.5">
          <span className="text-xs font-medium text-[#71717A]">
            {totalCount} product{totalCount !== 1 ? 's' : ''}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowFilterSheet(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#ECEAE4] text-xs font-semibold text-[#18181B]"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filter</span>
              {activeFilterCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-[#18181B] text-white text-[10px] flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setShowSortSheet(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#ECEAE4] text-xs font-semibold text-[#18181B]"
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
              <span>Sort</span>
            </button>
          </div>
        </div>
      </div>

      <div className="px-4 pt-4 flex-1">
        {error ? (
          <EmptyState
            icon={WifiOff}
            title="Unable to load products"
            description={error}
            actionLabel="Try Again"
            onAction={loadProducts}
          />
        ) : loading ? (
          <LoadingSkeleton type="grid" />
        ) : products.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No matching products"
            description="Try adjusting your search keywords or clearing active filters."
            actionLabel="Reset Filters"
            onAction={resetFilters}
          />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-2 gap-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>

      {/* Filter Sheet */}
      <BottomSheet
        isOpen={showFilterSheet}
        onClose={() => setShowFilterSheet(false)}
        title="Filter Products"
      >
        <div className="space-y-5 pb-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#71717A]">Max Price</p>
              <span className="text-xs font-bold text-[#18181B]">
                {maxPrice >= 1000 ? 'Any' : `Up to $${maxPrice}`}
              </span>
            </div>
            <input
              type="range"
              min={50}
              max={1000}
              step={25}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-[#18181B]"
            />
          </div>

          <label className="flex items-center justify-between bg-white p-3.5 rounded-2xl border border-[#ECEAE4] cursor-pointer">
            <span className="text-sm font-semibold text-[#18181B]">In stock only</span>
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="w-4 h-4 accent-[#18181B]"
            />
          </label>

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={resetFilters}
              className="flex-1 py-3 rounded-2xl border border-[#E4E4E7] bg-white text-sm font-semibold text-[#18181B]"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={() => setShowFilterSheet(false)}
              className="flex-1 py-3 rounded-2xl bg-[#18181B] text-white text-sm font-semibold"
            >
              Apply
            </button>
          </div>
        </div>
      </BottomSheet>

      {/* Sort Sheet */}
      <BottomSheet
        isOpen={showSortSheet}
        onClose={() => setShowSortSheet(false)}
        title="Sort By"
      >
        <div className="space-y-2 pb-4">
          {SORT_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setSortBy(opt.id);
                setShowSortSheet(false);
              }}
              className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl text-sm font-semibold ${
                sortBy === opt.id
                  ? 'bg-[#18181B] text-white'
                  : 'bg-white border border-[#ECEAE4] text-[#18181B]'
              }`}
            >
              <span>{opt.label}</span>
              {sortBy === opt.id && <span className="w-2 h-2 rounded-full bg-white" />}
            </button>
          ))}
        </div>
      </BottomSheet>
    </div>
  );
}
