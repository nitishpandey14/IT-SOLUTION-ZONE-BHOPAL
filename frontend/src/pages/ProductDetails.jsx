import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
  Tag,
  Package,
  MessageCircle,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import apiClient, { resolveMediaUrl } from '../utils/api';
import { formatINR, getCategoryFallbackImage } from '../utils/helpers';
import { useSiteSettings } from '../context/SiteSettingsContext';
import EnquiryForm from '../components/EnquiryForm';

export default function ProductDetails() {
  const { id } = useParams();
  const { settings } = useSiteSettings();
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [activeImage, setActiveImage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProduct = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiClient.get(`/products/${id}`);
      const item = res.data?.data;
      if (!item) {
        setError('Product not found.');
        return;
      }
      setProduct(item);
      const fallbackImg = getCategoryFallbackImage(item.category);
      const allImages = [item.image, ...(Array.isArray(item.images) ? item.images : [])].filter(Boolean);
      setActiveImage(allImages[0] || fallbackImg);

      if (item.category) {
        const relRes = await apiClient.get('/products', {
          params: { category: item.category, activeOnly: true, limit: 4 },
        });
        const relList = Array.isArray(relRes.data?.data)
          ? relRes.data.data.filter((p) => p._id !== item._id).slice(0, 3)
          : [];
        setRelatedProducts(relList);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load product details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center py-24">
        <div className="flex flex-col items-center gap-3 text-primary">
          <Loader2 className="w-8 h-8 animate-spin" />
          <p className="text-sm font-medium">Loading product specifications...</p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-slate-50 py-20 px-4">
        <div className="max-w-xl mx-auto bg-white border border-slate-200 rounded-2xl p-10 text-center shadow-sm">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <h1 className="text-2xl font-bold text-primary mb-2">Product Unavailable</h1>
          <p className="text-sm text-slate-600 mb-6">
            {error || 'The requested product could not be located.'}
          </p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 bg-primary text-white text-sm font-semibold px-5 py-2.5 rounded-lg hover:bg-secondary transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Catalog
          </Link>
        </div>
      </div>
    );
  }

  const fallbackImg = getCategoryFallbackImage(product.category);
  const gallery = Array.from(
    new Set([product.image, ...(Array.isArray(product.images) ? product.images : [])].filter(Boolean))
  );
  const displayImages = gallery.length > 0 ? gallery : [fallbackImg];
  const whatsappClean = settings.whatsappNumber ? settings.whatsappNumber.replace(/[^0-9]/g, '') : '';

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-500 mb-6">
          <Link to="/" className="hover:text-primary">
            Home
          </Link>
          <span>/</span>
          <Link to="/products" className="hover:text-primary">
            Products
          </Link>
          {product.category && (
            <>
              <span>/</span>
              <Link
                to={`/products?category=${encodeURIComponent(product.category)}`}
                className="hover:text-primary"
              >
                {product.category}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="text-primary font-semibold truncate max-w-xs">{product.name}</span>
        </nav>

        {/* Product Overview */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-card p-6 sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Image Gallery */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-slate-50 border border-slate-200 rounded-2xl h-80 sm:h-96 p-6 flex items-center justify-center overflow-hidden">
                <img
                  src={resolveMediaUrl(activeImage, fallbackImg)}
                  alt={product.name}
                  decoding="async"
                  fetchPriority="high"
                  onError={(e) => {
                    e.currentTarget.src = fallbackImg;
                  }}
                  className="max-h-full max-w-full object-contain"
                />
              </div>

              {displayImages.length > 1 && (
                <div className="flex flex-wrap gap-3">
                  {displayImages.map((imgUrl, idx) => (
                    <button
                      key={`${imgUrl}-${idx}`}
                      type="button"
                      onClick={() => setActiveImage(imgUrl)}
                      className={`w-16 h-16 rounded-xl border p-1.5 bg-slate-50 overflow-hidden transition-all ${
                        activeImage === imgUrl
                          ? 'border-primary ring-2 ring-primary/20'
                          : 'border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      <img
                        src={resolveMediaUrl(imgUrl, fallbackImg)}
                        alt={`${product.name} view ${idx + 1}`}
                        loading="lazy"
                        decoding="async"
                        onError={(e) => {
                          e.currentTarget.src = fallbackImg;
                        }}
                        className="w-full h-full object-contain"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Information */}
            <div className="lg:col-span-7 space-y-6">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 bg-blue-50 text-accent text-xs font-bold px-3 py-1 rounded-full">
                  <Tag className="w-3.5 h-3.5" />
                  {product.category}
                </span>
                {product.brand && (
                  <span className="inline-flex items-center gap-1.5 bg-slate-100 text-primary text-xs font-bold px-3 py-1 rounded-full">
                    OEM: {product.brand}
                  </span>
                )}
                <span
                  className={`text-xs font-semibold px-3 py-1 rounded-full ${
                    product.inStock === false || product.stock === 0
                      ? 'bg-amber-50 text-amber-700 border border-amber-200'
                      : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  }`}
                >
                  {product.inStock === false || product.stock === 0
                    ? 'Available on Order'
                    : `In Stock${product.stock > 0 ? ` (${product.stock} Units)` : ''}`}
                </span>
              </div>

              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-primary leading-tight">
                  {product.name}
                </h1>
                {product.sku && (
                  <p className="text-xs text-slate-500 mt-1.5 font-medium">
                    Model / Part Code: <span className="text-slate-700">{product.sku}</span>
                  </p>
                )}
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Indicative Enterprise Price
                  </span>
                  <span className="text-2xl sm:text-3xl font-extrabold text-primary">
                    {formatINR(product.price)}
                  </span>
                  <span className="block text-xs text-slate-500 mt-0.5">
                    {product.gstIncluded ? 'Inclusive of GST' : 'GST extra as applicable • Bulk & GeM pricing available'}
                  </span>
                </div>

                {settings.whatsappEnabled && whatsappClean && (
                  <a
                    href={`https://wa.me/${whatsappClean}?text=${encodeURIComponent(
                      `Hello IT SOLUTION ZONE BHOPAL, I am interested in ${product.name} (${product.category}). Please share your quotation.`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    WhatsApp Quote
                  </a>
                )}
              </div>

              <div className="space-y-3">
                <h2 className="text-base font-bold text-primary">Overview</h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed whitespace-pre-line">
                  {product.description || product.shortDescription || 'Genuine OEM IT hardware supplied with official warranty and deployment support in Bhopal and across Madhya Pradesh.'}
                </p>
              </div>

              {Array.isArray(product.features) && product.features.length > 0 && (
                <div>
                  <h2 className="text-base font-bold text-primary mb-3">Key Highlights</h2>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {product.features.map((feat, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex flex-wrap gap-4 pt-2 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-accent" />
                  100% Genuine OEM Warranty
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Package className="w-4 h-4 text-accent" />
                  GeM &amp; Corporate GST Invoice
                </span>
              </div>
            </div>
          </div>

          {/* Technical Specifications Table */}
          {Array.isArray(product.specifications) && product.specifications.length > 0 && (
            <div className="mt-10 pt-8 border-t border-slate-200">
              <h2 className="text-xl font-bold text-primary mb-4">Technical Specifications</h2>
              <div className="overflow-hidden border border-slate-200 rounded-xl">
                <table className="w-full text-sm">
                  <tbody>
                    {product.specifications.map((spec, idx) => (
                      <tr key={idx} className={idx % 2 === 0 ? 'bg-slate-50' : 'bg-white'}>
                        <th className="text-left font-semibold text-primary px-4 py-3 w-1/3 border-b border-slate-200">
                          {spec.label}
                        </th>
                        <td className="text-slate-700 px-4 py-3 border-b border-slate-200">
                          {spec.value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Direct Product Enquiry Section */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 bg-primary text-white rounded-2xl p-7 shadow-card space-y-4">
            <span className="text-xs font-bold uppercase tracking-widest text-sky-300">
              Instant Quotation
            </span>
            <h2 className="text-2xl font-bold">Request Pricing for {product.name}</h2>
            <p className="text-sm text-blue-100 leading-relaxed">
              Need single-unit pricing, corporate volume discounts, or GeM tender documentation (MAF/compliance)? Submit your details and our Bhopal procurement team will respond within 24 hours.
            </p>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 text-sm font-semibold text-sky-300 hover:text-white pt-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Browse More Products
            </Link>
          </div>
          <div className="lg:col-span-7">
            <EnquiryForm
              embedded
              productId={product._id}
              productName={product.name}
              enquiryType="product"
              initialSubject={`Quotation Enquiry: ${product.name}`}
            />
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-14">
            <h2 className="text-2xl font-bold text-primary mb-6">Related Products</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedProducts.map((rel) => {
                const relFallback = getCategoryFallbackImage(rel.category);
                return (
                  <Link
                    key={rel._id}
                    to={`/products/${rel._id}`}
                    className="bg-white border border-slate-200 rounded-2xl p-5 hover:shadow-card hover:border-blue-200 transition-all flex flex-col"
                  >
                    <div className="h-40 bg-slate-50 rounded-xl p-4 flex items-center justify-center mb-4">
                      <img
                        src={resolveMediaUrl(rel.image, relFallback)}
                        alt={rel.name}
                        loading="lazy"
                        decoding="async"
                        onError={(e) => {
                          e.currentTarget.src = relFallback;
                        }}
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                    <span className="text-xs font-semibold text-accent">{rel.category}</span>
                    <h3 className="text-base font-bold text-primary mt-1 line-clamp-1">
                      {rel.name}
                    </h3>
                    <span className="text-sm font-extrabold text-primary mt-2">
                      {formatINR(rel.price)}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
