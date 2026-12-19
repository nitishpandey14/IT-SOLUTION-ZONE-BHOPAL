import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Edit,
  Trash2,
  Wrench,
  Search,
  Server,
  Network,
  ShieldCheck,
  Headphones,
  Layers,
  Cpu,
  Monitor,
  Wifi,
  Globe,
  Settings,
  ArrowUp,
  ArrowDown,
  CheckCircle2,
  EyeOff,
} from 'lucide-react';
import apiClient from '../../utils/api';
import {
  PageHeader,
  AlertBanner,
  LoadingState,
  EmptyState,
  FilterStatusTabs,
} from '../../components/ui/AdminUI';

const ICON_COMPONENTS = {
  layers: Layers,
  server: Server,
  network: Network,
  wrench: Wrench,
  shield: ShieldCheck,
  headphones: Headphones,
  cpu: Cpu,
  monitor: Monitor,
  wifi: Wifi,
  globe: Globe,
  settings: Settings,
};

function resolveServiceIcon(service) {
  const key = String(service.icon || '').toLowerCase().trim();
  if (ICON_COMPONENTS[key]) return ICON_COMPONENTS[key];

  const lower = String(service.title || '').toLowerCase();
  if (lower.includes('server')) return Server;
  if (lower.includes('network')) return Network;
  if (lower.includes('hardware')) return Wrench;
  if (lower.includes('amc') || lower.includes('maint')) return ShieldCheck;
  if (lower.includes('support')) return Headphones;
  return Layers;
}

export default function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deletingId, setDeletingId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchServices = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await apiClient.get('/services');
      setServices(Array.isArray(response.data?.data) ? response.data.data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load services.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const filteredServices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return services.filter((svc) => {
      const active = svc.isActive !== false;
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && active) ||
        (statusFilter === 'inactive' && !active);
      const matchesSearch =
        !q ||
        svc.title?.toLowerCase().includes(q) ||
        svc.shortDescription?.toLowerCase().includes(q) ||
        svc.description?.toLowerCase().includes(q) ||
        svc.featureLabel?.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [services, search, statusFilter]);

  const handleToggleActive = async (service) => {
    setUpdatingId(service._id);
    setError('');
    try {
      const nextActive = service.isActive === false;
      const res = await apiClient.patch(`/services/${service._id}`, {
        isActive: nextActive,
      });
      const updated = res.data?.data;
      setServices((prev) =>
        prev.map((s) => (s._id === service._id ? updated || { ...s, isActive: nextActive } : s))
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update service status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleMoveOrder = async (service, delta) => {
    const nextOrder = Math.max(0, (Number(service.order) || 0) + delta);
    setUpdatingId(service._id);
    setError('');
    try {
      await apiClient.patch(`/services/${service._id}`, { order: nextOrder });
      await fetchServices();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update display order.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete service "${title}"?`)) return;
    setDeletingId(id);
    setError('');
    try {
      await apiClient.delete(`/services/${id}`);
      setServices((prev) => prev.filter((s) => s._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete service.');
    } finally {
      setDeletingId(null);
    }
  };

  const activeCount = services.filter((s) => s.isActive !== false).length;
  const inactiveCount = services.length - activeCount;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Service Management"
        subtitle="Manage IT infrastructure, server, networking, installation, AMC, and technical support services"
        actions={
          <Link to="/services/new" className="admin-btn-primary">
            <Plus className="w-4 h-4" />
            Add Service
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
            placeholder="Search services by title, description, or feature badge..."
            className="admin-input pl-10"
          />
        </div>

        <FilterStatusTabs
          value={statusFilter}
          onChange={setStatusFilter}
          tabs={[
            { key: 'all', label: `All (${services.length})` },
            { key: 'active', label: `Active (${activeCount})` },
            { key: 'inactive', label: `Inactive (${inactiveCount})` },
          ]}
        />
      </div>

      <AlertBanner type="error" message={error} />

      {loading ? (
        <LoadingState message="Loading services..." />
      ) : filteredServices.length === 0 ? (
        <EmptyState
          icon={Wrench}
          title="No Services Found"
          description={
            services.length === 0
              ? 'Add your first IT service offering.'
              : 'No services match the current search or status filter.'
          }
          action={
            <Link to="/services/new" className="admin-btn-primary">
              <Plus className="w-4 h-4" /> Add Service
            </Link>
          }
        />
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead className="admin-thead">
              <tr>
                <th className="admin-th">Service</th>
                <th className="admin-th">Description</th>
                <th className="admin-th">Feature Label</th>
                <th className="admin-th text-center">Order</th>
                <th className="admin-th text-center">Status</th>
                <th className="admin-th text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredServices.map((service) => {
                const Icon = resolveServiceIcon(service);
                const active = service.isActive !== false;
                return (
                  <tr key={service._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="admin-td">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-blue-50 text-accent border border-blue-100 flex items-center justify-center flex-shrink-0">
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">{service.title}</p>
                          <p className="text-[11px] text-slate-400">/{service.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="admin-td text-slate-600 max-w-md">
                      <p className="line-clamp-2">{service.shortDescription || service.description}</p>
                    </td>
                    <td className="admin-td">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-blue-50 text-primary border border-blue-100">
                        {service.featureLabel || 'Certified Engineers'}
                      </span>
                    </td>
                    <td className="admin-td text-center">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleMoveOrder(service, -1)}
                          disabled={updatingId === service._id || (service.order ?? 0) <= 0}
                          title="Move earlier"
                          className="p-1 rounded border border-slate-200 bg-white hover:border-primary text-slate-500 disabled:opacity-30"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-semibold text-slate-700 min-w-[20px] tabular-nums">
                          {service.order ?? 0}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleMoveOrder(service, 1)}
                          disabled={updatingId === service._id}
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
                        onClick={() => handleToggleActive(service)}
                        disabled={updatingId === service._id}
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
                        <Link to={`/services/${service._id}/edit`} className="admin-btn-soft">
                          <Edit className="w-3.5 h-3.5" /> Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(service._id, service.title)}
                          disabled={deletingId === service._id}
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
