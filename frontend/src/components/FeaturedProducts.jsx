import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Tag, Eye, Send, PackageOpen } from 'lucide-react';
import apiClient, { resolveMediaUrl } from '../utils/api';
import { formatINR, getCategoryFallbackImage } from '../utils/helpers';
import ProductEnquiryModal from './ProductEnquiryModal';

export default function FeaturedProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [enquiryProduct, setEnquiryProduct] = useState(null);

  const loadFeatured = async () => {
    setLoading(true);
    setError('');
    try {
      const featuredRes = await apiClient.get('/products', {
        params: { featured: true, activeOnly: true, limit: 6 },
      });
      let items = Array.isArray(featuredRes.data?.data) ? featuredRes.data.data : [];
      if (items.length === 0) {
        const latestRes = await apiClient.get('/products', {
          params: { activeOnly: true, limit: 6 },
        });
        items = Array.isArray(latestRes.data?.data) ? latestRes.data.data : [];
      }
      setProducts(items);
    } catch (err) {
      setError('Unable to load featured products right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFeatured();
  }, []);

  return (
    <section className="py-16 lg:py-20 bg-slate-50 border-y border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-accent">
              Enterprise Catalog Highlights
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-primary mt-2">
              Featured Products
            </h2>
            <p className="text-slate-600 mt-2 max-w-2xl">
              High-demand enterprise computing, server, networking, printer, and display hardware from certified OEM partners.
            </p>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-accent transition-colors"
          >
            View All Products
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((idx) => (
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
        ) : error ? (
          <div className="bg-white border border-red-200 rounded-2xl p-8 text-center">
            <p className="text-red-700 font-medium mb-3">{error}</p>
            <button
              type="button"
              onClick={loadFeatured}
              className="px-4 py-2 bg-primary text-white text-sm font-semibold rounded-lg hover:bg-secondary transition-colors"
            >
              Retry
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
            <PackageOpen className="w-10 h-10 text-slate-400 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-primary">Catalog Updating</h3>
            <p className="text-sm text-slate-600 mt-1 mb-5">
              Our featured hardware catalog is being updated. Contact our team for immediate B2B or GeM quotes.
            </p>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 bg-primary text-white text-sm font-semibold px-5 py-2.5 rounded-lg hover:bg-secondary transition-colors"
            >
              Request Custom Quote
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => {
              const fallbackImg = getCategoryFallbackImage(product.category);
              return (
                <div
                  key={product._id}
                  className="group bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-elevated hover:border-blue-200 transition-all flex flex-col"
                >
                  <Link
                    to={`/products/${product._id}`}
                    className="relative bg-slate-50 h-56 p-6 flex items-center justify-center overflow-hidden border-b border-slate-100"
                  >
                    <img
                      src={resolveMediaUrl(product.image, fallbackImg)}
                      alt={product.name}
                      onError={(e) => {
                        e.currentTarget.src = fallbackImg;
                      }}
                      className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                    {product.brand && (
                      <span className="absolute top-3 left-3 bg-white/95 border border-slate-200 text-primary text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm">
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
                        {product.shortDescription || product.description || 'Enterprise IT hardware with official OEM warranty.'}
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                      <div>
                        <span className="block text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                          Indicative Price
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
                          Details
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
      </div>

      {enquiryProduct && (
        <ProductEnquiryModal
          product={enquiryProduct}
          onClose={() => setEnquiryProduct(null)}
        />
      )}
    </section>
  );
}
