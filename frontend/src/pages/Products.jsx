import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  X,
  Tag,
  Eye,
  Send,
  PackageOpen,
  RotateCcw,
} from 'lucide-react';
import apiClient, { resolveMediaUrl } from '../utils/api';
import { formatINR, getCategoryFallbackImage } from '../utils/helpers';
import { readCachedSnapshot, revalidateCachedResource } from '../utils/publicCache';
import { useSiteSettings } from '../context/SiteSettingsContext';

const ProductEnquiryModal = lazy(() => import('../components/ProductEnquiryModal'));

const BRANDS = ['All', 'HP', 'Dell', 'LG', 'Syrotech', 'PeopleLink', 'ProDot'];

export default function Products() {
  const { categorySlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories, refreshCategories } = useSiteSettings();

  const initialCategory =
    searchParams.get('category') ||
    (categorySlug ? decodeURIComponent(categorySlug).replace(/-/g, ' ') : 'All');

  const [products, setProducts] = useState(() => readCachedSnapshot('catalog_products') || []);
  const [loading, setLoading] = useState(() => !readCachedSnapshot('catalog_products'));
  const [error, setError] = useState('');

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedBrand, setSelectedBrand] = useState(searchParams.get('brand') || 'All');
  const [sortBy, setSortBy] = useState('newest');
  const [enquiryProduct, setEnquiryProduct] = useState(null);

  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat) {
      setSelectedCategory(paramCat);
    } else if (categorySlug) {
      setSelectedCategory(decodeURIComponent(categorySlug).replace(/-/g, ' '));
    }
  }, [categorySlug, searchParams]);

  const fetchData = async (force = false) => {
    const hasCache = Boolean(readCachedSnapshot('catalog_products'));
    if (!hasCache) setLoading(true);
    setError('');
    try {
      const [list] = await Promise.all([
        revalidateCachedResource(
          'catalog_products',
          async () => {
            const productsRes = await apiClient.get('/products', {
              params: { activeOnly: true, limit: 200 },
            });
            return Array.isArray(productsRes.data?.data) ? productsRes.data.data : [];
          },
          { force }
        ),
        force ? refreshCategories() : Promise.resolve(),
      ]);
      setProducts(list);
    } catch (err) {
      if (!readCachedSnapshot('catalog_products')) {
        setError('Unable to load products catalog from the server. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(false);
  }, []);

  const categoryOptions = useMemo(() => {
    const set = new Set([
      'All',
      ...categories.map((c) => c.name),
      ...products.map((p) => p.category).filter(Boolean),
    ]);
    return Array.from(set);
  }, [categories, products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const catLower = selectedCategory.toLowerCase();

    const filtered = products.filter((product) => {
      const matchesSearch =
        !q ||
        product.name?.toLowerCase().includes(q) ||
        product.description?.toLowerCase().includes(q) ||
        product.shortDescription?.toLowerCase().includes(q) ||
        product.brand?.toLowerCase().includes(q) ||
        product.sku?.toLowerCase().includes(q) ||
        product.category?.toLowerCase().includes(q);

      const matchesCategory =
        selectedCategory === 'All' ||
        product.category?.toLowerCase() === catLower ||
        product.category?.toLowerCase().includes(catLower);

      const matchesBrand =
        selectedBrand === 'All' ||
        product.brand?.toLowerCase() === selectedBrand.toLowerCase();

      return matchesSearch && matchesCategory && matchesBrand;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'price_asc') return (Number(a.price) || 0) - (Number(b.price) || 0);
      if (sortBy === 'price_desc') return (Number(b.price) || 0) - (Number(a.price) || 0);
      if (sortBy === 'name') return String(a.name).localeCompare(String(b.name));
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });
  }, [products, search, selectedCategory, selectedBrand, sortBy]);

  const clearFilters = () => {
    setSearch('');
    setSelectedCategory('All');
    setSelectedBrand('All');
    setSortBy('newest');
    setSearchParams({});
  };

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    if (cat === 'All') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', cat);
    }
    setSearchParams(searchParams);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header Banner */}
      <section className="bg-gradient-to-r from-navy via-primary to-secondary text-white py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-widest text-sky-300">
            Authorized IT Hardware Catalog
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold mt-2">
            IT Products &amp; Enterprise Hardware
          </h1>
          <p className="text-blue-100 mt-3 max-w-2xl text-sm sm:text-base">
            Explore enterprise laptops, servers, managed networking, commercial displays, printers, and IT peripherals available for Bhopal, corporate, and GeM government supply.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Search & Filters */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm mb-8 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by model, brand, SKU, or specification..."
                aria-label="Search products"
                className="w-full pl-10 pr-9 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="md:col-span-3">
              <select
                value={selectedCategory}
                onChange={(e) => handleCategoryChange(e.target.value)}
                aria-label="Filter by category"
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-accent"
              >
                {categoryOptions.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'All' ? 'All Categories' : cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={selectedBrand}
                onChange={(e) => setSelectedBrand(e.target.value)}
                aria-label="Filter by brand"
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-accent"
              >
                {BRANDS.map((brand) => (
                  <option key={brand} value={brand}>
                    {brand === 'All' ? 'All Brands' : brand}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort products"
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-accent"
              >
                <option value="newest">Newest First</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="name">Name: A to Z</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 mr-1">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Categories:
              </span>
              {categoryOptions.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategoryChange(cat)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                    selectedCategory === cat
                      ? 'bg-primary text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <span className="text-xs font-medium text-slate-500">
              Showing {filteredProducts.length} of {products.length} products
            </span>
          </div>
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-slate-200 p-5 animate-pulse space-y-4"
              >
                <div className="h-48 bg-slate-200 rounded-xl" />
                <div className="h-4 bg-slate-200 rounded w-1/3" />
                <div className="h-5 bg-slate-200 rounded w-3/4" />
                <div className="h-4 bg-slate-200 rounded w-full" />
              </div>
            ))}
          </div>
        ) : error && products.length === 0 ? (
          <div className="bg-white border border-red-200 rounded-2xl p-10 text-center">
            <p className="text-red-700 font-medium mb-4">{error}</p>
            <button
              type="button"
              onClick={() => fetchData(true)}
              className="inline-flex items-center gap-2 bg-primary text-white text-sm font-semibold px-5 py-2.5 rounded-lg hover:bg-secondary transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Retry Loading
            </button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
            <PackageOpen className="w-12 h-12 text-slate-400 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-primary">No Matching Products Found</h3>
            <p className="text-sm text-slate-600 mt-1 mb-5">
              Try adjusting your search keywords, category, or brand filter.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-2 bg-primary text-white text-sm font-semibold px-5 py-2.5 rounded-lg hover:bg-secondary transition-colors"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => {
              const fallbackImg = getCategoryFallbackImage(product.category);
              return (
                <div
                  key={product._id}
                  className="group bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-elevated hover:border-blue-200 transition-all flex flex-col"
                >
                  <Link
                    to={`/products/${product._id}`}
                    className="relative bg-slate-50 h-56 p-6 flex items-center justify-center border-b border-slate-100 overflow-hidden"
                  >
                    <img
                      src={resolveMediaUrl(product.image, fallbackImg)}
                      alt={product.name}
                      width="360"
                      height="224"
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        e.currentTarget.src = fallbackImg;
                      }}
                      className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                    {product.brand && (
                      <span className="absolute top-3 left-3 bg-white border border-slate-200 text-primary text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm">
                        {product.brand}
                      </span>
                    )}
                    <span
                      className={`absolute top-3 right-3 text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                        product.inStock === false || product.stock === 0
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}
                    >
                      {product.inStock === false || product.stock === 0 ? 'On Order' : 'In Stock'}
                    </span>
                  </Link>

                  <div className="p-6 flex-grow flex flex-col justify-between">
                    <div>
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent mb-2">
                        <Tag className="w-3.5 h-3.5" />
                        <span>{product.category}</span>
                      </div>
                      <Link to={`/products/${product._id}`}>
                        <h3 className="text-lg font-bold text-primary group-hover:text-accent transition-colors line-clamp-2">
                          {product.name}
                        </h3>
                      </Link>
                      <p className="text-sm text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                        {product.shortDescription || product.description || 'Genuine OEM IT hardware supplied with official warranty.'}
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                      <div>
                        <span className="block text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                          Price
                        </span>
                        <span className="text-lg font-extrabold text-primary">
                          {formatINR(product.price)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Link
                          to={`/products/${product._id}`}
                          className="inline-flex items-center gap-1.5 border border-slate-200 hover:border-primary text-slate-700 hover:text-primary text-xs font-semibold px-3 py-2 rounded-lg transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          View
                        </Link>
                        <button
                          type="button"
                          onClick={() => setEnquiryProduct(product)}
                          className="inline-flex items-center gap-1.5 bg-primary hover:bg-secondary text-white text-xs font-semibold px-3.5 py-2 rounded-lg transition-colors"
                        >
                          <Send className="w-3.5 h-3.5" />
                          Enquire
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {enquiryProduct && (
        <Suspense fallback={null}>
          <ProductEnquiryModal
            product={enquiryProduct}
            onClose={() => setEnquiryProduct(null)}
          />
        </Suspense>
      )}
    </div>
  );
}
