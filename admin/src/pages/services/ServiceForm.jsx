import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Save,
  Plus,
  Trash2,
  Layers,
  Server,
  Network,
  Wrench,
  ShieldCheck,
  Headphones,
  Cpu,
  Monitor,
  Wifi,
  Globe,
  Settings,
} from 'lucide-react';
import apiClient from '../../utils/api';
import { PageHeader, AlertBanner, LoadingState } from '../../components/ui/AdminUI';

const SERVICE_ICON_OPTIONS = [
  { key: 'layers', label: 'IT Infrastructure', Icon: Layers },
  { key: 'server', label: 'Server Setup', Icon: Server },
  { key: 'network', label: 'Networking', Icon: Network },
  { key: 'wrench', label: 'Hardware Install', Icon: Wrench },
  { key: 'shield', label: 'AMC & Security', Icon: ShieldCheck },
  { key: 'headphones', label: 'Tech Support', Icon: Headphones },
  { key: 'cpu', label: 'Systems & Compute', Icon: Cpu },
  { key: 'monitor', label: 'Display & AV', Icon: Monitor },
  { key: 'wifi', label: 'Wireless & Fiber', Icon: Wifi },
  { key: 'globe', label: 'Cloud & Remote', Icon: Globe },
  { key: 'settings', label: 'Maintenance', Icon: Settings },
];

export default function ServiceForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [formData, setFormData] = useState({
    title: '',
    shortDescription: '',
    description: '',
    icon: 'layers',
    featureLabel: 'Certified Engineers',
    order: '0',
    isActive: true,
  });
  const [features, setFeatures] = useState(['']);
  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEditing) return;
    apiClient
      .get(`/services/${id}`)
      .then((res) => {
        const s = res.data?.data;
        if (s) {
          setFormData({
            title: s.title || '',
            shortDescription: s.shortDescription || '',
            description: s.description || '',
            icon: s.icon || 'layers',
            featureLabel: s.featureLabel || 'Certified Engineers',
            order: String(s.order ?? 0),
            isActive: s.isActive !== false,
          });
          setFeatures(
            Array.isArray(s.features) && s.features.length > 0 ? s.features : ['']
          );
        }
      })
      .catch((err) => setError(err.response?.data?.message || 'Failed to load service.'))
      .finally(() => setLoading(false));
  }, [id, isEditing]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!formData.title.trim() || !formData.description.trim()) {
      setError('Service title and description are required.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        title: formData.title.trim(),
        shortDescription: formData.shortDescription.trim(),
        description: formData.description.trim(),
        featureLabel: formData.featureLabel.trim() || 'Certified Engineers',
        order: Number(formData.order) || 0,
        features: features.map((f) => f.trim()).filter(Boolean),
      };
      if (isEditing) {
        await apiClient.patch(`/services/${id}`, payload);
      } else {
        await apiClient.post('/services', payload);
      }
      navigate('/services');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save service.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingState message="Loading service..." />;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <PageHeader
        title={isEditing ? 'Edit Service' : 'Add New Service'}
        subtitle="Configure IT service details, icon, feature badge, and capability list"
        backTo="/services"
        backLabel="Back to Services"
      />

      <AlertBanner type="error" message={error} />

      <form onSubmit={handleSubmit} className="admin-card p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="svc-title" className="admin-label">
              Service Title *
            </label>
            <input
              id="svc-title"
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              placeholder="e.g., IT Infrastructure Solutions"
              className="admin-input"
            />
          </div>

          <div>
            <label htmlFor="svc-order" className="admin-label">
              Display Order
            </label>
            <input
              id="svc-order"
              type="number"
              min="0"
              name="order"
              value={formData.order}
              onChange={handleChange}
              className="admin-input"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="svc-short" className="admin-label">
              Homepage Short Summary
            </label>
            <input
              id="svc-short"
              type="text"
              name="shortDescription"
              value={formData.shortDescription}
              onChange={handleChange}
              placeholder="Shown on homepage Our Services cards"
              className="admin-input"
            />
          </div>

          <div>
            <label htmlFor="svc-feature-label" className="admin-label">
              Short Feature Label
            </label>
            <input
              id="svc-feature-label"
              type="text"
              name="featureLabel"
              value={formData.featureLabel}
              onChange={handleChange}
              placeholder="Certified Engineers"
              className="admin-input"
            />
          </div>
        </div>

        <div>
          <label htmlFor="svc-desc" className="admin-label">
            Detailed Description *
          </label>
          <textarea
            id="svc-desc"
            name="description"
            rows={4}
            value={formData.description}
            onChange={handleChange}
            required
            placeholder="Full service scope, SLA, and coverage..."
            className="admin-textarea"
          />
        </div>

        {/* Icon Selection */}
        <div>
          <label className="admin-label">Service Icon</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {SERVICE_ICON_OPTIONS.map(({ key, label, Icon }) => {
              const selected = formData.icon === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFormData((p) => ({ ...p, icon: key }))}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border text-left text-xs font-semibold transition-all ${
                    selected
                      ? 'bg-primary text-white border-primary shadow-sm'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between">
            <label className="admin-label mb-0">Included Capabilities</label>
            <button
              type="button"
              onClick={() => setFeatures((prev) => [...prev, ''])}
              className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:text-primary"
            >
              <Plus className="w-3.5 h-3.5" /> Add Item
            </button>
          </div>
          {features.map((feat, idx) => (
            <div key={idx} className="flex gap-2">
              <input
                type="text"
                value={feat}
                onChange={(e) =>
                  setFeatures((prev) => prev.map((f, i) => (i === idx ? e.target.value : f)))
                }
                placeholder="e.g., Preventive quarterly maintenance"
                className="admin-input flex-1"
              />
              <button
                type="button"
                onClick={() =>
                  setFeatures((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : ['']))
                }
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg border border-transparent hover:border-red-200"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <label className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-700 cursor-pointer pt-2 border-t border-slate-100 w-full">
          <input
            type="checkbox"
            name="isActive"
            checked={formData.isActive}
            onChange={handleChange}
            className="w-4 h-4 rounded accent-primary"
          />
          Active on Public Website
        </label>

        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={submitting} className="admin-btn-primary px-6 py-2.5">
            <Save className="w-4 h-4" />
            {submitting ? 'Saving...' : isEditing ? 'Update Service' : 'Create Service'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/services')}
            className="admin-btn-secondary px-6 py-2.5"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
