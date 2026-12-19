import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Edit,
  Trash2,
  FolderTree,
  Search,
  Laptop,
  Server,
  Network,
  Printer,
  Monitor,
  Cpu,
  Package,
  Shield,
  Layers,
  Wifi,
  HardDrive,
  ArrowUp,
  ArrowDown,
  CheckCircle2,
  EyeOff,
} from 'lucide-react';
import apiClient, { resolveMediaUrl } from '../../utils/api';
import {
  PageHeader,
  AlertBanner,
  LoadingState,
  EmptyState,
  FilterStatusTabs,
} from '../../components/ui/AdminUI';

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

function resolveCategoryIcon(category) {
  const iconKey = String(category.icon || '').toLowerCase().trim();
  if (ICON_COMPONENTS[iconKey]) return ICON_COMPONENTS[iconKey];

  const lower = String(category.name || '').toLowerCase();
  if (lower.includes('laptop') || lower.includes('desktop')) return Laptop;
  if (lower.includes('server') || lower.includes('storage')) return Server;
  if (lower.includes('network') || lower.includes('switch')) return Network;
  if (lower.includes('printer') || lower.includes('device')) return Printer;
  if (lower.includes('display') || lower.includes('monitor')) return Monitor;
  if (lower.includes('accessor') || lower.includes('peripheral')) return Cpu;
  return Package;
}

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deletingId, setDeletingId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchCategories = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await apiClient.get('/categories');
      setCategories(Array.isArray(response.data?.data) ? response.data.data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load categories.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const filteredCategories = useMemo(() => {
    const q = search.trim().toLowerCase();
    return categories.filter((cat) => {
      const active = cat.isActive !== false;
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && active) ||
        (statusFilter === 'inactive' && !active);
      const matchesSearch =
        !q ||
        cat.name?.toLowerCase().includes(q) ||
        cat.description?.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [categories, search, statusFilter]);

  const handleToggleActive = async (category) => {
    setUpdatingId(category._id);
    setError('');
    try {
      const nextActive = category.isActive === false;
      const res = await apiClient.patch(`/categories/${category._id}`, {
        isActive: nextActive,
      });
      const updated = res.data?.data;
      setCategories((prev) =>
        prev.map((c) => (c._id === category._id ? updated || { ...c, isActive: nextActive } : c))
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update category status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleMoveOrder = async (category, delta) => {
    const nextOrder = Math.max(0, (Number(category.order) || 0) + delta);
    setUpdatingId(category._id);
    setError('');
    try {
      await apiClient.patch(`/categories/${category._id}`, { order: nextOrder });
      await fetchCategories();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update display order.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (category) => {
    const productNote =
      category.productCount > 0
        ? `\n\nNote: This category currently has ${category.productCount} product(s). Deleting the category will NOT delete those products.`
        : '';
    if (!window.confirm(`Delete category "${category.name}"?${productNote}`)) return;

    setDeletingId(category._id);
    setError('');
    try {
      await apiClient.delete(`/categories/${category._id}`);
      setCategories((prev) => prev.filter((c) => c._id !== category._id));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete category.');
    } finally {
      setDeletingId(null);
    }
  };

  const activeCount = categories.filter((c) => c.isActive !== false).length;
  const inactiveCount = categories.length - activeCount;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Category Management"
        subtitle="Manage product categories, icons, images, visibility status, and homepage display order"
        actions={
          <Link to="/categories/new" className="admin-btn-primary">
            <Plus className="w-4 h-4" />
            Add Category
          </Link>
        }
      />

      {/* Filter Bar */}
      <div className="admin-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search categories by name or description..."
            className="admin-input pl-10"
          />
        </div>

        <FilterStatusTabs
          value={statusFilter}
          onChange={setStatusFilter}
          tabs={[
            { key: 'all', label: `All (${categories.length})` },
            { key: 'active', label: `Active (${activeCount})` },
            { key: 'inactive', label: `Inactive (${inactiveCount})` },
          ]}
        />
      </div>

      <AlertBanner type="error" message={error} />

      {loading ? (
        <LoadingState message="Loading categories..." />
      ) : filteredCategories.length === 0 ? (
        <EmptyState
          icon={FolderTree}
          title="No Categories Found"
          description={
            categories.length === 0
              ? 'Create your first product category.'
              : 'No categories match the current search or status filter.'
          }
          action={
            <Link to="/categories/new" className="admin-btn-primary">
              <Plus className="w-4 h-4" /> Add Category
            </Link>
          }
        />
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead className="admin-thead">
              <tr>
                <th className="admin-th">Category</th>
                <th className="admin-th">Description</th>
                <th className="admin-th text-center">Products</th>
                <th className="admin-th text-center">Order</th>
                <th className="admin-th text-center">Status</th>
                <th className="admin-th text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCategories.map((cat) => {
                const Icon = resolveCategoryIcon(cat);
                const active = cat.isActive !== false;
                return (
                  <tr key={cat._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="admin-td">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-blue-50 text-primary flex items-center justify-center flex-shrink-0 overflow-hidden border border-slate-200">
                          {cat.image ? (
                            <img
                              src={resolveMediaUrl(cat.image)}
                              alt={cat.name}
                              className="w-full h-full object-contain p-1"
                            />
                          ) : (
                            <Icon className="w-5 h-5 text-accent" />
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">{cat.name}</p>
                          <p className="text-[11px] text-slate-400">/{cat.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="admin-td text-slate-600 max-w-md">
                      <p className="line-clamp-2">{cat.description || '-'}</p>
                    </td>
                    <td className="admin-td text-center font-semibold text-slate-800 tabular-nums">
                      {cat.productCount ?? 0}
                    </td>
                    <td className="admin-td text-center">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleMoveOrder(cat, -1)}
                          disabled={updatingId === cat._id || (cat.order ?? 0) <= 0}
                          title="Move earlier"
                          className="p-1 rounded border border-slate-200 bg-white hover:border-primary text-slate-500 disabled:opacity-30"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-semibold text-slate-700 min-w-[20px] tabular-nums">
                          {cat.order ?? 0}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleMoveOrder(cat, 1)}
                          disabled={updatingId === cat._id}
                          title="Move later"
                          className="p-1 rounded border border-slate-200 bg-white hover:border-primary text-slate-500 disabled:opacity-30"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="admin-td text-center">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(cat)}
                        disabled={updatingId === cat._id}
                        title="Toggle active status"
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors ${
                          active
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                            : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                        }`}
                      >
                        {active ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" /> Active
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3.5 h-3.5" /> Inactive
                          </>
                        )}
                      </button>
                    </td>
                    <td className="admin-td text-center">
                      <div className="inline-flex items-center gap-2">
                        <Link to={`/categories/${cat._id}/edit`} className="admin-btn-soft">
                          <Edit className="w-3.5 h-3.5" /> Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(cat)}
                          disabled={deletingId === cat._id}
                          className="admin-btn-danger"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
