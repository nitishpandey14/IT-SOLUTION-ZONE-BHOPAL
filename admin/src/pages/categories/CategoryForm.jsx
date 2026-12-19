import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Save,
  Image as ImageIcon,
  Upload,
  Trash2,
  Loader2,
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
} from 'lucide-react';
import apiClient, { resolveMediaUrl } from '../../utils/api';
import ImagePickerModal from '../../components/ImagePickerModal';
import { PageHeader, AlertBanner, LoadingState } from '../../components/ui/AdminUI';

const ICON_OPTIONS = [
  { key: 'laptop', label: 'Laptops & Desktops', Icon: Laptop },
  { key: 'server', label: 'Servers & Storage', Icon: Server },
  { key: 'network', label: 'Networking', Icon: Network },
  { key: 'printer', label: 'Printers & Devices', Icon: Printer },
  { key: 'display', label: 'Display Solutions', Icon: Monitor },
  { key: 'accessories', label: 'IT Accessories', Icon: Cpu },
  { key: 'hard-drive', label: 'Storage & Backup', Icon: HardDrive },
  { key: 'wifi', label: 'Wireless & Telecom', Icon: Wifi },
  { key: 'shield', label: 'Security & Surveillance', Icon: Shield },
  { key: 'layers', label: 'Infrastructure', Icon: Layers },
  { key: 'package', label: 'General Hardware', Icon: Package },
];

export default function CategoryForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    icon: 'package',
    image: '',
    order: '0',
    isActive: true,
  });
  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [showPicker, setShowPicker] = useState(false);

  useEffect(() => {
    if (!isEditing) return;
    apiClient
      .get(`/categories/${id}`)
      .then((res) => {
        const c = res.data?.data;
        if (c) {
          setFormData({
            name: c.name || '',
            description: c.description || '',
            icon: c.icon || 'package',
            image: c.image || '',
            order: String(c.order ?? 0),
            isActive: c.isActive !== false,
          });
        }
      })
      .catch((err) => setError(err.response?.data?.message || 'Failed to load category.'))
      .finally(() => setLoading(false));
  }, [id, isEditing]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleDirectUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const form = new FormData();
      form.append('image', file);
      form.append('category', 'category');
      form.append('title', formData.name || file.name.replace(/\.[^/.]+$/, ''));

      const res = await apiClient.post('/images/upload', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const uploadedUrl = res.data?.url || res.data?.data?.url;
      if (uploadedUrl) {
        setFormData((prev) => ({ ...prev, image: uploadedUrl }));
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload category image.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!formData.name.trim()) {
      setError('Category name is required.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        name: formData.name.trim(),
        description: formData.description.trim(),
        order: Number(formData.order) || 0,
      };
      if (isEditing) {
        await apiClient.patch(`/categories/${id}`, payload);
      } else {
        await apiClient.post('/categories', payload);
      }
      navigate('/categories');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save category.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingState message="Loading category..." />;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <PageHeader
        title={isEditing ? 'Edit Category' : 'Add New Category'}
        subtitle="Configure product category name, display order, icon, image, and visibility"
        backTo="/categories"
        backLabel="Back to Categories"
      />

      <AlertBanner type="error" message={error} />

      <form onSubmit={handleSubmit} className="admin-card p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="cat-name" className="admin-label">
              Category Name *
            </label>
            <input
              id="cat-name"
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="e.g., Laptops & Desktops"
              className="admin-input"
            />
          </div>

          <div>
            <label htmlFor="cat-order" className="admin-label">
              Display Order
            </label>
            <input
              id="cat-order"
              type="number"
              min="0"
              name="order"
              value={formData.order}
              onChange={handleChange}
              className="admin-input"
            />
          </div>
        </div>

        <div>
          <label htmlFor="cat-desc" className="admin-label">
            Description
          </label>
          <textarea
            id="cat-desc"
            name="description"
            rows={3}
            value={formData.description}
            onChange={handleChange}
            placeholder="Brief description shown on homepage category cards"
            className="admin-textarea"
          />
        </div>

        {/* Icon Selector */}
        <div>
          <label className="admin-label">Category Icon</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {ICON_OPTIONS.map(({ key, label, Icon }) => {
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

        {/* Image Upload / Picker */}
        <div className="space-y-3 pt-4 border-t border-slate-100">
          <label className="admin-label mb-0">Category Image (Optional)</label>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-24 h-20 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden flex-shrink-0">
              {formData.image ? (
                <img
                  src={resolveMediaUrl(formData.image)}
                  alt="Category preview"
                  className="max-w-full max-h-full object-contain p-1.5"
                />
              ) : (
                <ImageIcon className="w-6 h-6 text-slate-300" />
              )}
            </div>

            <div className="flex-1 w-full space-y-2.5">
              <div className="flex flex-wrap gap-2">
                <label className="admin-btn-primary text-xs px-3.5 py-2 cursor-pointer">
                  {uploading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" /> Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-3.5 h-3.5" /> Upload Image
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleDirectUpload}
                    disabled={uploading}
                    className="hidden"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => setShowPicker(true)}
                  className="admin-btn-secondary text-xs px-3.5 py-2"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  {formData.image ? 'Replace from Library' : 'Choose from Library'}
                </button>

                {formData.image && (
                  <button
                    type="button"
                    onClick={() => setFormData((p) => ({ ...p, image: '' }))}
                    className="admin-btn-danger px-3.5 py-2"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                )}
              </div>

              <input
                type="text"
                name="image"
                value={formData.image}
                onChange={handleChange}
                placeholder="Or paste image URL (/uploads/... or https://...)"
                className="admin-input text-xs"
              />
            </div>
          </div>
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
          <button
            type="submit"
            disabled={submitting || uploading}
            className="admin-btn-primary px-6 py-2.5"
          >
            <Save className="w-4 h-4" />
            {submitting ? 'Saving...' : isEditing ? 'Update Category' : 'Create Category'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/categories')}
            className="admin-btn-secondary px-6 py-2.5"
          >
            Cancel
          </button>
        </div>
      </form>

      {showPicker && (
        <ImagePickerModal
          category="category"
          onSelect={(url) => {
            setFormData((prev) => ({ ...prev, image: url }));
            setShowPicker(false);
          }}
          onClose={() => setShowPicker(false)}
        />
      )}
    </div>
  );
}
