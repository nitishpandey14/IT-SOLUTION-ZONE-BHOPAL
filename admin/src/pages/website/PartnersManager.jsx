import { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Edit,
  Trash2,
  Image as ImageIcon,
  Upload,
  ArrowUp,
  ArrowDown,
  CheckCircle2,
  EyeOff,
  Loader2,
  Search,
  Save,
  X,
  Handshake,
} from 'lucide-react';
import apiClient, { resolveMediaUrl } from '../../utils/api';
import ImagePickerModal from '../../components/ImagePickerModal';
import {
  AlertBanner,
  LoadingState,
  EmptyState,
  FilterStatusTabs,
} from '../../components/ui/AdminUI';

const EMPTY_FORM = {
  name: '',
  logo: '',
  description: '',
  website: '',
  order: '0',
  isActive: true,
};

export default function PartnersManager() {
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [showPicker, setShowPicker] = useState(false);

  const loadPartners = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiClient.get('/partners', { params: { activeOnly: 'false' } });
      setPartners(Array.isArray(res.data?.data) ? res.data.data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load technology partners.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPartners();
  }, []);

  const filteredPartners = useMemo(() => {
    const q = search.trim().toLowerCase();
    return partners.filter((p) => {
      const active = p.isActive !== false;
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && active) ||
        (statusFilter === 'inactive' && !active);
      const desc = p.description || p.category || '';
      const matchesSearch =
        !q || p.name?.toLowerCase().includes(q) || desc.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [partners, search, statusFilter]);

  const openAddModal = () => {
    const nextOrder =
      partners.length > 0 ? Math.max(...partners.map((p) => Number(p.order) || 0)) + 1 : 1;
    setEditingId(null);
    setFormData({ ...EMPTY_FORM, order: String(nextOrder) });
    setError('');
    setSuccess('');
    setModalOpen(true);
  };

  const openEditModal = (partner) => {
    setEditingId(partner._id);
    setFormData({
      name: partner.name || '',
      logo: partner.logo || '',
      description: partner.description || partner.category || '',
      website: partner.website || '',
      order: String(partner.order ?? 0),
      isActive: partner.isActive !== false,
    });
    setError('');
    setSuccess('');
    setModalOpen(true);
  };

  const handleDirectUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    setError('');
    try {
      const uploadForm = new FormData();
      uploadForm.append('image', file);
      uploadForm.append('category', 'partner');
      uploadForm.append(
        'title',
        formData.name ? `${formData.name} Logo` : file.name.replace(/\.[^/.]+$/, '')
      );

      const res = await apiClient.post('/images/upload', uploadForm, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const uploadedUrl = res.data?.url || res.data?.data?.url;
      if (uploadedUrl) {
        setFormData((prev) => ({ ...prev, logo: uploadedUrl }));
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload partner logo.');
    } finally {
      setUploadingLogo(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.name.trim() || !formData.logo.trim()) {
      setError('Partner name and logo are required.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: formData.name.trim(),
        logo: formData.logo.trim(),
        description: formData.description.trim(),
        category: formData.description.trim(),
        website: formData.website.trim(),
        order: Number(formData.order) || 0,
        isActive: Boolean(formData.isActive),
      };

      if (editingId) {
        await apiClient.patch(`/partners/${editingId}`, payload);
        setSuccess(`Partner "${payload.name}" updated successfully!`);
      } else {
        await apiClient.post('/partners', payload);
        setSuccess(`Partner "${payload.name}" added successfully!`);
      }

      setModalOpen(false);
      await loadPartners();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save partner.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (partner) => {
    setUpdatingId(partner._id);
    setError('');
    setSuccess('');
    try {
      const nextActive = partner.isActive === false;
      const res = await apiClient.patch(`/partners/${partner._id}`, { isActive: nextActive });
      const updated = res.data?.data;
      setPartners((prev) =>
        prev.map((item) =>
          item._id === partner._id ? updated || { ...item, isActive: nextActive } : item
        )
      );
      setSuccess(`"${partner.name}" is now ${nextActive ? 'Active' : 'Inactive'}.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update partner status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleMoveOrder = async (partner, delta) => {
    const nextOrder = Math.max(0, (Number(partner.order) || 0) + delta);
    setUpdatingId(partner._id);
    setError('');
    try {
      await apiClient.patch(`/partners/${partner._id}`, { order: nextOrder });
      await loadPartners();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update partner order.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (partner) => {
    if (!window.confirm(`Remove partner "${partner.name}"?`)) return;
    setDeletingId(partner._id);
    setError('');
    setSuccess('');
    try {
      await apiClient.delete(`/partners/${partner._id}`);
      setPartners((prev) => prev.filter((p) => p._id !== partner._id));
      setSuccess(`Partner "${partner.name}" removed.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete partner.');
    } finally {
      setDeletingId(null);
    }
  };

  const activeCount = partners.filter((p) => p.isActive !== false).length;
  const inactiveCount = partners.length - activeCount;

  return (
    <div className="space-y-6">
      <div className="admin-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Handshake className="w-5 h-5 text-accent" />
            <h4 className="text-lg font-bold text-slate-900">Technology Partners</h4>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Manage OEM brands displayed in the &ldquo;Trusted Technology Partners&rdquo; section on the homepage
          </p>
        </div>

        <button type="button" onClick={openAddModal} className="admin-btn-primary">
          <Plus className="w-4 h-4" />
          Add Partner
        </button>
      </div>

      {/* Filter Bar */}
      <div className="admin-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search partners by name or short description..."
            className="admin-input pl-10"
          />
        </div>

        <FilterStatusTabs
          value={statusFilter}
          onChange={setStatusFilter}
          tabs={[
            { key: 'all', label: `All (${partners.length})` },
            { key: 'active', label: `Active (${activeCount})` },
            { key: 'inactive', label: `Inactive (${inactiveCount})` },
          ]}
        />
      </div>

      <AlertBanner type="success" message={success} />
      <AlertBanner type="error" message={error} />

      {loading ? (
        <LoadingState message="Loading technology partners..." />
      ) : filteredPartners.length === 0 ? (
        <EmptyState
          icon={Handshake}
          title="No Technology Partners Found"
          description={
            partners.length === 0
              ? 'Add your first official technology partner.'
              : 'No partners match the current search or status filter.'
          }
          action={
            <button type="button" onClick={openAddModal} className="admin-btn-primary">
              <Plus className="w-4 h-4" /> Add Partner
            </button>
          }
        />
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead className="admin-thead">
              <tr>
                <th className="admin-th">Logo</th>
                <th className="admin-th">Partner Name</th>
                <th className="admin-th">Short Description</th>
                <th className="admin-th text-center">Order</th>
                <th className="admin-th text-center">Status</th>
                <th className="admin-th text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPartners.map((partner) => {
                const active = partner.isActive !== false;
                return (
                  <tr key={partner._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="admin-td">
                      <div className="w-20 h-12 rounded-lg border border-slate-200 bg-white p-1.5 flex items-center justify-center">
                        <img
                          src={resolveMediaUrl(partner.logo)}
                          alt={partner.name}
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                    </td>
                    <td className="admin-td">
                      <p className="font-bold text-slate-900">{partner.name}</p>
                      {partner.website && (
                        <p className="text-[11px] text-slate-400 truncate max-w-[180px]">
                          {partner.website}
                        </p>
                      )}
                    </td>
                    <td className="admin-td text-slate-600">
                      {partner.description || partner.category || '-'}
                    </td>
                    <td className="admin-td text-center">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleMoveOrder(partner, -1)}
                          disabled={updatingId === partner._id || (partner.order ?? 0) <= 0}
                          title="Move earlier"
                          className="p-1 rounded border border-slate-200 bg-white hover:border-primary text-slate-500 disabled:opacity-30"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-semibold text-slate-700 min-w-[20px] tabular-nums">
                          {partner.order ?? 0}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleMoveOrder(partner, 1)}
                          disabled={updatingId === partner._id}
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
                        onClick={() => handleToggleActive(partner)}
                        disabled={updatingId === partner._id}
                        title="Toggle active/inactive status"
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
                        <button
                          type="button"
                          onClick={() => openEditModal(partner)}
                          className="admin-btn-soft"
                        >
                          <Edit className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(partner)}
                          disabled={deletingId === partner._id}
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

      {/* Add / Edit Partner Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full shadow-2xl overflow-hidden my-8">
            <div className="px-6 py-4 bg-primary text-white flex items-center justify-between">
              <h4 className="font-bold text-base text-white">
                {editingId ? 'Edit Technology Partner' : 'Add Technology Partner'}
              </h4>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="partner-name" className="admin-label text-xs">
                    Partner Name *
                  </label>
                  <input
                    id="partner-name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                    placeholder="e.g., HP"
                    className="admin-input"
                  />
                </div>
                <div>
                  <label htmlFor="partner-order" className="admin-label text-xs">
                    Display Order
                  </label>
                  <input
                    id="partner-order"
                    type="number"
                    min="0"
                    value={formData.order}
                    onChange={(e) => setFormData((p) => ({ ...p, order: e.target.value }))}
                    className="admin-input"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="partner-desc" className="admin-label text-xs">
                  Short Description
                </label>
                <input
                  id="partner-desc"
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
                  placeholder="e.g., Computing & Printing"
                  className="admin-input"
                />
              </div>

              <div>
                <label htmlFor="partner-website" className="admin-label text-xs">
                  Official Website (Optional)
                </label>
                <input
                  id="partner-website"
                  type="url"
                  value={formData.website}
                  onChange={(e) => setFormData((p) => ({ ...p, website: e.target.value }))}
                  placeholder="https://..."
                  className="admin-input"
                />
              </div>

              {/* Logo Upload & Image Manager Selection */}
              <div className="space-y-2.5 pt-1">
                <label className="admin-label text-xs mb-0">
                  Partner Logo * (Image Manager &mdash; Partner Category)
                </label>

                <div className="flex items-center gap-4">
                  <div className="w-28 h-16 rounded-lg border border-slate-200 bg-slate-50 p-2 flex items-center justify-center flex-shrink-0">
                    {formData.logo ? (
                      <img
                        src={resolveMediaUrl(formData.logo)}
                        alt="Logo preview"
                        className="max-h-full max-w-full object-contain"
                      />
                    ) : (
                      <ImageIcon className="w-6 h-6 text-slate-300" />
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <label className="admin-btn-primary text-xs px-3 py-2 cursor-pointer">
                      {uploadingLogo ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" /> Uploading...
                        </>
                      ) : (
                        <>
                          <Upload className="w-3.5 h-3.5" /> Upload Logo
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleDirectUpload}
                        disabled={uploadingLogo}
                        className="hidden"
                      />
                    </label>

                    <button
                      type="button"
                      onClick={() => setShowPicker(true)}
                      className="admin-btn-secondary text-xs px-3 py-2"
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      Select from Image Manager
                    </button>
                  </div>
                </div>

                <input
                  type="text"
                  required
                  value={formData.logo}
                  onChange={(e) => setFormData((p) => ({ ...p, logo: e.target.value }))}
                  placeholder="/uploads/... or /images/partners/hp.svg"
                  className="admin-input text-xs"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => setFormData((p) => ({ ...p, isActive: e.target.checked }))}
                  className="h-4 w-4 rounded accent-primary"
                />
                Active on Public Homepage
              </label>

              <div className="flex gap-3 pt-3 border-t border-slate-100">
                <button
                  type="submit"
                  disabled={saving || uploadingLogo}
                  className="admin-btn-primary flex-1 py-2.5"
                >
                  <Save className="w-4 h-4" />
                  {saving ? 'Saving...' : editingId ? 'Update Partner' : 'Add Partner'}
                </button>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="admin-btn-secondary px-5 py-2.5"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showPicker && (
        <ImagePickerModal
          category="partner"
          onSelect={(url) => {
            setFormData((p) => ({ ...p, logo: url }));
            setShowPicker(false);
          }}
          onClose={() => setShowPicker(false)}
        />
      )}
    </div>
  );
}
