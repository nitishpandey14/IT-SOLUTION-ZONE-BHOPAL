import { memo } from 'react';
import { Link } from 'react-router-dom';
import {
  Laptop,
  Server,
  Network,
  Printer,
  Monitor,
  Cpu,
  ArrowRight,
  Package,
  Shield,
  Layers,
  Wifi,
  HardDrive,
  RotateCcw,
} from 'lucide-react';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { resolveMediaUrl } from '../utils/api';

const ICON_COMPONENTS = {
  laptop: Laptop,
  server: Server,
  network: Network,
  printer: Printer,
  display: Monitor,
  monitor: Monitor,
  accessories: Cpu,
  cpu: Cpu,
  package: Package,
  shield: Shield,
  layers: Layers,
  wifi: Wifi,
  'hard-drive': HardDrive,
};

function getCategoryIcon(category) {
  const iconKey = String(category?.icon || '').toLowerCase().trim();
  if (ICON_COMPONENTS[iconKey]) return ICON_COMPONENTS[iconKey];

  const lower = String(category?.name || '').toLowerCase();
  if (lower.includes('laptop') || lower.includes('desktop')) return Laptop;
  if (lower.includes('server') || lower.includes('storage')) return Server;
  if (lower.includes('network') || lower.includes('switch')) return Network;
  if (lower.includes('printer') || lower.includes('device')) return Printer;
  if (lower.includes('display') || lower.includes('monitor')) return Monitor;
  if (lower.includes('accessor') || lower.includes('peripheral')) return Cpu;
  return Package;
}

function ProductCategories() {
  const { categories, categoriesLoading, categoriesError, refreshCategories } = useSiteSettings();
  const showSkeleton = categoriesLoading && categories.length === 0;
  const showError = !categoriesLoading && Boolean(categoriesError) && categories.length === 0;

  return (
    <section className="py-16 lg:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-accent">
              Hardware Portfolio
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-primary mt-2">
              Product Categories
            </h2>
            <p className="text-slate-600 mt-2 max-w-2xl">
              Complete enterprise procurement portfolio ready for corporate offices, institutions, and government tenders.
            </p>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-accent transition-colors"
          >
            Explore Full Catalog
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {showSkeleton ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className="bg-slate-50 border border-slate-200 rounded-2xl p-6 animate-pulse space-y-4"
              >
                <div className="w-12 h-12 rounded-xl bg-slate-200" />
                <div className="h-5 bg-slate-200 rounded w-1/2" />
                <div className="h-4 bg-slate-200 rounded w-full" />
              </div>
            ))}
          </div>
        ) : showError ? (
          <div className="bg-slate-50 border border-red-200 rounded-2xl p-8 text-center">
            <p className="text-sm text-red-700 font-medium mb-3">{categoriesError}</p>
            <button
              type="button"
              onClick={refreshCategories}
              className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white text-sm font-semibold rounded-lg hover:bg-secondary transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Retry
            </button>
          </div>
        ) : categories.length === 0 ? (
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-10 text-center">
            <Package className="w-10 h-10 text-slate-400 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-primary">Categories Updating</h3>
            <p className="text-sm text-slate-600 mt-1 mb-4">
              Browse our full catalog or request a custom enterprise quote.
            </p>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 bg-primary text-white text-sm font-semibold px-5 py-2.5 rounded-lg hover:bg-secondary transition-colors"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((category) => {
              const Icon = getCategoryIcon(category);
              const hasImage = Boolean(category.image && category.image.trim());
              return (
                <Link
                  key={category._id || category.name}
                  to={`/products?category=${encodeURIComponent(category.name)}`}
                  className="group bg-slate-50/70 hover:bg-white border border-slate-200 hover:border-blue-300 rounded-2xl p-6 transition-all shadow-sm hover:shadow-card flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-5">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white flex items-center justify-center transition-colors">
                        <Icon className="w-6 h-6" />
                      </div>
                      {hasImage && (
                        <div className="w-14 h-12 rounded-xl border border-slate-200 bg-white p-1 flex items-center justify-center overflow-hidden">
                          <img
                            src={resolveMediaUrl(category.image, '')}
                            alt={category.name}
                            width="56"
                            height="48"
                            loading="lazy"
                            decoding="async"
                            className="max-h-full max-w-full object-contain"
                          />
                        </div>
                      )}
                    </div>
                    <h3 className="text-lg font-bold text-primary group-hover:text-accent transition-colors">
                      {category.name}
                    </h3>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                      {category.description || `Browse genuine ${category.name} solutions.`}
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-slate-200/70 flex items-center justify-between text-xs font-semibold text-primary">
                    <span>
                      {typeof category.productCount === 'number' && category.productCount > 0
                        ? `${category.productCount} Products`
                        : 'View Products'}
                    </span>
                    <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default memo(ProductCategories);
