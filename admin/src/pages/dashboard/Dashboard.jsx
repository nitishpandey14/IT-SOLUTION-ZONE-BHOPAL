import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  FolderTree,
  Mail,
  Wrench,
  Image as ImageIcon,
  Plus,
  ArrowRight,
  AlertCircle,
  RotateCcw,
  ArrowUpRight,
  PieChart,
} from 'lucide-react';
import apiClient from '../../utils/api';
import { PageHeader } from '../../components/ui/AdminUI';

const STATUS_BADGES = {
  new: 'bg-blue-50 text-blue-700 border-blue-200',
  contacted: 'bg-amber-50 text-amber-700 border-amber-200',
  resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await apiClient.get('/admin/stats');
      setStats(response.data?.data || null);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load dashboard analytics from backend.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-12 bg-slate-200/70 rounded-xl w-64 animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="admin-card p-5 animate-pulse">
              <div className="h-3.5 bg-slate-200 rounded w-1/2 mb-3" />
              <div className="h-7 bg-slate-200 rounded w-1/3 mb-2" />
              <div className="h-3 bg-slate-100 rounded w-2/3" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 admin-card h-72 animate-pulse" />
          <div className="lg:col-span-5 admin-card h-72 animate-pulse" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-card border-red-200 p-8 text-center max-w-lg mx-auto my-8">
        <div className="w-11 h-11 rounded-lg bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-3">
          <AlertCircle className="w-5 h-5" />
        </div>
        <h3 className="text-lg font-bold text-slate-900 mb-1">
          Dashboard Analytics Unavailable
        </h3>
        <p className="text-sm text-slate-600 mb-5">{error}</p>
        <button type="button" onClick={fetchStats} className="admin-btn-primary">
          <RotateCcw className="w-4 h-4" />
          Retry
        </button>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Products',
      value: stats?.totalProducts ?? 0,
      sub: `${stats?.featuredProducts ?? 0} featured on home`,
      icon: Package,
      iconClass: 'bg-blue-50 text-accent border-blue-100',
      to: '/products',
    },
    {
      title: 'Categories',
      value: stats?.totalCategories ?? 0,
      sub: 'Catalog groups',
      icon: FolderTree,
      iconClass: 'bg-emerald-50 text-emerald-700 border-emerald-100',
      to: '/categories',
    },
    {
      title: 'IT Services',
      value: stats?.totalServices ?? 0,
      sub: 'Managed offerings',
      icon: Wrench,
      iconClass: 'bg-indigo-50 text-indigo-700 border-indigo-100',
      to: '/services',
    },
    {
      title: 'Enquiries',
      value: stats?.totalEnquiries ?? 0,
      sub: `${stats?.newEnquiries ?? 0} new pending`,
      icon: Mail,
      iconClass: 'bg-amber-50 text-amber-700 border-amber-100',
      to: '/enquiries',
    },
    {
      title: 'Media Assets',
      value: stats?.totalImages ?? 0,
      sub: 'Library files',
      icon: ImageIcon,
      iconClass: 'bg-purple-50 text-purple-700 border-purple-100',
      to: '/images',
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Business Overview"
        subtitle="Real-time catalog inventory, services, and enquiry analytics"
        actions={
          <>
            <Link to="/images" className="admin-btn-secondary">
              <ImageIcon className="w-4 h-4" />
              Upload Images
            </Link>
            <Link to="/products/new" className="admin-btn-primary">
              <Plus className="w-4 h-4" />
              Add Product
            </Link>
          </>
        }
      />

      {/* KPI Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.title}
              to={card.to}
              className="admin-card p-5 hover:border-accent/40 hover:shadow-md transition-all group flex flex-col justify-between"
            >
              <div className="flex items-start justify-between gap-2 mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {card.title}
                </span>
                <div
                  className={`w-8 h-8 rounded-lg border flex items-center justify-center flex-shrink-0 ${card.iconClass}`}
                >
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
                  {card.value}
                </p>
                <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-accent transition-colors" />
              </div>
              <p className="text-xs text-slate-500 mt-1.5 truncate">{card.sub}</p>
            </Link>
          );
        })}
      </div>

      {/* Main Analytics Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 admin-card overflow-hidden">
          <div className="admin-card-header">
            <div>
              <h4 className="text-base font-bold text-slate-900">Recent Customer Enquiries</h4>
              <p className="text-xs text-slate-500">Latest incoming B2B and government leads</p>
            </div>
            <Link
              to="/enquiries"
              className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:text-primary transition-colors"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {!stats?.recentEnquiries?.length ? (
            <p className="text-sm text-slate-500 py-12 text-center">
              No enquiries received yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {stats.recentEnquiries.map((item) => {
                const initials = String(item.name || 'C')
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((p) => p[0]?.toUpperCase() || '')
                  .join('');
                return (
                  <div
                    key={item._id}
                    className="px-5 py-3.5 flex items-start justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                        {initials || 'C'}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {item.name}
                          {item.company ? (
                            <span className="font-normal text-slate-500"> &middot; {item.company}</span>
                          ) : null}
                        </p>
                        <p className="text-xs text-slate-600 truncate mt-0.5">
                          {item.subject || item.message}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-1 truncate">
                          {item.email} &middot; {item.phone}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border capitalize flex-shrink-0 ${
                        STATUS_BADGES[item.status] || STATUS_BADGES.new
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 admin-card">
          <div className="admin-card-header">
            <div>
              <h4 className="text-base font-bold text-slate-900">Catalog Distribution</h4>
              <p className="text-xs text-slate-500">Products grouped by category</p>
            </div>
            <PieChart className="w-4 h-4 text-accent" />
          </div>

          <div className="p-5">
            {!stats?.productsByCategory?.length ? (
              <p className="text-sm text-slate-500 py-8 text-center">
                Add products to see category breakdown.
              </p>
            ) : (
              <div className="space-y-4">
                {stats.productsByCategory.map((row) => {
                  const pct = stats.totalProducts
                    ? Math.round((row.count / stats.totalProducts) * 100)
                    : 0;
                  return (
                    <div key={row._id || 'Uncategorized'}>
                      <div className="flex justify-between items-center text-xs mb-1.5">
                        <span className="font-medium text-slate-700 truncate pr-2">
                          {row._id || 'Uncategorized'}
                        </span>
                        <span className="font-semibold text-slate-900 tabular-nums flex-shrink-0">
                          {row.count}{' '}
                          <span className="text-slate-400 font-normal">({pct}%)</span>
                        </span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-accent rounded-full transition-all"
                          style={{ width: `${Math.max(pct, 6)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
