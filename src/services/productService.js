import { supabase } from '../lib/supabase';

const PUBLIC_PRODUCT_SELECT = `
  id,
  name,
  slug,
  sku,
  description,
  short_description,
  price,
  compare_at_price,
  brand,
  category_id,
  status,
  is_featured,
  created_at,
  categories ( id, name, slug ),
  product_images ( id, image_url, alt_text, is_primary, sort_order ),
  product_variants ( id, sku, price, compare_at_price, stock_quantity, attributes ),
  inventory ( id, variant_id, quantity_available, low_stock_threshold ),
  product_reviews ( id, rating, status )
`;

function normalizeProduct(row) {
  const images = (row.product_images || [])
    .slice()
    .sort((a, b) => {
      if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
      return (a.sort_order ?? 0) - (b.sort_order ?? 0);
    })
    .map((img) => img.image_url)
    .filter(Boolean);

  const variants = row.product_variants || [];
  const inventoryRows = row.inventory || [];
  const totalVariantStock = variants.reduce(
    (sum, v) => sum + (Number(v.stock_quantity) || 0),
    0
  );
  const totalInventoryStock = inventoryRows.reduce(
    (sum, inv) => sum + (Number(inv.quantity_available) || 0),
    0
  );
  const stockQuantity =
    variants.length > 0
      ? totalVariantStock
      : inventoryRows.length > 0
      ? totalInventoryStock
      : 99;
  const inStock =
    variants.length > 0
      ? totalVariantStock > 0
      : inventoryRows.length > 0
      ? totalInventoryStock > 0
      : true;

  const approvedReviews = (row.product_reviews || []).filter(
    (r) => !r.status || r.status.toLowerCase() === 'approved'
  );
  const reviewCount = approvedReviews.length;
  const avgRating =
    reviewCount > 0
      ? Number(
          (
            approvedReviews.reduce((s, r) => s + Number(r.rating || 0), 0) / reviewCount
          ).toFixed(1)
        )
      : 0;

  const price = Number(row.price ?? 0);
  const compareAt = row.compare_at_price ? Number(row.compare_at_price) : price;

  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    sku: row.sku,
    description: row.description || row.short_description || '',
    shortDescription: row.short_description || '',
    price,
    originalPrice: compareAt > price ? compareAt : price,
    brand: row.brand || 'KOVA',
    categoryId: row.category_id,
    categoryName: row.categories?.name || 'General',
    categorySlug: row.categories?.slug || '',
    isFeatured: Boolean(row.is_featured),
    inStock,
    stockQuantity,
    images,
    variants,
    rating: avgRating,
    reviewCount,
    createdAt: row.created_at,
  };
}

export async function fetchCategories() {
  const { data, error } = await supabase
    .from('categories')
    .select('id, name, slug, description, image_url, parent_id, sort_order, status')
    .or('status.eq.active,status.is.null')
    .order('sort_order', { ascending: true });

  if (error) throw error;
  return data || [];
}

export async function fetchStoreSettings() {
  const { data, error } = await supabase.from('store_settings').select('*').limit(1).maybeSingle();
  if (error) return null;
  return data;
}

export async function fetchHomeCatalog() {
  const [categories, featuredRes, offersRes, newestRes] = await Promise.all([
    fetchCategories(),
    supabase
      .from('products')
      .select(PUBLIC_PRODUCT_SELECT)
      .eq('status', 'active')
      .eq('is_featured', true)
      .order('created_at', { ascending: false })
      .limit(6),
    supabase
      .from('products')
      .select(PUBLIC_PRODUCT_SELECT)
      .eq('status', 'active')
      .not('compare_at_price', 'is', null)
      .order('created_at', { ascending: false })
      .limit(6),
    supabase
      .from('products')
      .select(PUBLIC_PRODUCT_SELECT)
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .limit(8),
  ]);

  if (featuredRes.error) throw featuredRes.error;
  if (offersRes.error) throw offersRes.error;
  if (newestRes.error) throw newestRes.error;

  return {
    categories,
    featured: (featuredRes.data || []).map(normalizeProduct),
    offers: (offersRes.data || [])
      .map(normalizeProduct)
      .filter((p) => p.originalPrice > p.price),
    newest: (newestRes.data || []).map(normalizeProduct),
  };
}

export async function fetchProducts({
  categoryId = 'all',
  search = '',
  maxPrice = null,
  brands = [],
  sortBy = 'newest',
  page = 1,
  limit = 20,
} = {}) {
  let query = supabase
    .from('products')
    .select(PUBLIC_PRODUCT_SELECT, { count: 'exact' })
    .eq('status', 'active');

  if (categoryId && categoryId !== 'all') {
    query = query.eq('category_id', categoryId);
  }
  if (search.trim()) {
    const term = search.trim();
    query = query.or(`name.ilike.%${term}%,brand.ilike.%${term}%,description.ilike.%${term}%`);
  }
  if (maxPrice !== null) {
    query = query.lte('price', maxPrice);
  }
  if (brands.length > 0) {
    query = query.in('brand', brands);
  }

  switch (sortBy) {
    case 'price_asc':
      query = query.order('price', { ascending: true });
      break;
    case 'price_desc':
      query = query.order('price', { ascending: false });
      break;
    case 'featured':
      query = query.order('is_featured', { ascending: false }).order('created_at', { ascending: false });
      break;
    case 'newest':
    default:
      query = query.order('created_at', { ascending: false });
      break;
  }

  const from = (page - 1) * limit;
  const to = from + limit - 1;
  query = query.range(from, to);

  const { data, error, count } = await query;
  if (error) throw error;

  return {
    products: (data || []).map(normalizeProduct),
    totalCount: count || 0,
  };
}

export async function fetchProductById(idOrSlug, customerId = null) {
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrSlug);
  const query = supabase
    .from('products')
    .select(PUBLIC_PRODUCT_SELECT)
    .eq('status', 'active');

  const { data, error } = isUuid
    ? await query.eq('id', idOrSlug).maybeSingle()
    : await query.eq('slug', idOrSlug).maybeSingle();

  if (error) throw error;
  if (!data) return null;

  const product = normalizeProduct(data);

  // Fetch approved reviews (plus current customer's own pending reviews)
  let reviewQuery = supabase
    .from('product_reviews')
    .select(
      'id, reviewer_name, rating, review_title, review_text, status, is_verified_purchase, created_at, customer_id'
    )
    .eq('product_id', product.id)
    .order('created_at', { ascending: false });

  if (customerId) {
    reviewQuery = reviewQuery.or(`status.eq.approved,customer_id.eq.${customerId}`);
  } else {
    reviewQuery = reviewQuery.eq('status', 'approved');
  }

  const { data: reviewsData } = await reviewQuery;

  // Fetch related products in same category
  let related = [];
  if (product.categoryId) {
    const { data: relData } = await supabase
      .from('products')
      .select(PUBLIC_PRODUCT_SELECT)
      .eq('status', 'active')
      .eq('category_id', product.categoryId)
      .neq('id', product.id)
      .limit(4);
    related = (relData || []).map(normalizeProduct);
  }

  return {
    product,
    reviews: reviewsData || [],
    related,
  };
}
