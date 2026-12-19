import { useEffect, useState } from 'react';
import {
  Upload,
  Copy,
  Check,
  Trash2,
  Image as ImageIcon,
  Plus,
  Loader2,
} from 'lucide-react';
import apiClient, { resolveMediaUrl } from '../../utils/api';
import {
  PageHeader,
  AlertBanner,
  LoadingState,
  EmptyState,
  FilterStatusTabs,
} from '../../components/ui/AdminUI';

export default function Images() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [uploadCategory, setUploadCategory] = useState('product');
  const [copiedId, setCopiedId] = useState(null);
  const [externalForm, setExternalForm] = useState({ title: '', url: '', category: 'product' });
  const [addingUrl, setAddingUrl] = useState(false);

  const fetchImages = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiClient.get('/images');
      setImages(Array.isArray(res.data?.data) ? res.data.data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load media library.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchImages();
  }, []);

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    setUploading(true);
    setError('');
    try {
      for (const file of files) {
        const form = new FormData();
        form.append('image', file);
        form.append('category', uploadCategory);
        form.append('title', file.name.replace(/\.[^/.]+$/, ''));

        const res = await apiClient.post('/images/upload', form, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        if (res.data?.data) {
          setImages((prev) => [res.data.data, ...prev]);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Image upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleRegisterExternal = async (e) => {
    e.preventDefault();
    if (!externalForm.url.trim()) return;
    setAddingUrl(true);
    setError('');
    try {
      const res = await apiClient.post('/images', externalForm);
      if (res.data?.data) {
        setImages((prev) => [res.data.data, ...prev]);
        setExternalForm({ title: '', url: '', category: 'product' });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add external image.');
    } finally {
      setAddingUrl(false);
    }
  };

  const handleCopy = (id, url) => {
    navigator.clipboard?.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this image from the media library?')) return;
    try {
      await apiClient.delete(`/images/${id}`);
      setImages((prev) => prev.filter((img) => img._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete image.');
    }
  };

  const visibleImages =
    categoryFilter === 'all' ? images : images.filter((i) => i.category === categoryFilter);

  const filterTabs = ['all', 'product', 'category', 'partner', 'banner', 'general'].map((cat) => ({
    key: cat,
    label:
      cat === 'all'
        ? `All (${images.length})`
        : `${cat.charAt(0).toUpperCase() + cat.slice(1)} (${images.filter((i) => i.category === cat).length})`,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Image Management"
        subtitle="Upload hardware photos, OEM logos, company branding, and website banners"
      />

      <AlertBanner type="error" message={error} />

      {/* Upload & External URL Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="admin-card p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h4 className="font-bold text-slate-900 text-base">Upload Files</h4>
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-slate-600">Tag Category:</label>
              <select
                value={uploadCategory}
                onChange={(e) => setUploadCategory(e.target.value)}
                className="admin-select w-auto py-1.5 text-xs font-semibold"
              >
                <option value="product">Product</option>
                <option value="category">Category</option>
                <option value="partner">Partner</option>
                <option value="banner">Banner</option>
                <option value="general">General</option>
              </select>
            </div>
          </div>

          <label className="border-2 border-dashed border-slate-300 hover:border-accent rounded-xl p-8 flex flex-col items-center justify-center text-center cursor-pointer bg-slate-50/70 hover:bg-blue-50/40 transition-colors">
            {uploading ? (
              <>
                <Loader2 className="w-8 h-8 text-accent animate-spin mb-2" />
                <span className="text-sm font-semibold text-slate-900">Uploading images...</span>
              </>
            ) : (
              <>
                <div className="w-10 h-10 rounded-lg bg-blue-50 text-accent flex items-center justify-center mb-2.5">
                  <Upload className="w-5 h-5" />
                </div>
                <span className="text-sm font-semibold text-slate-900">
                  Click to select image files
                </span>
                <span className="text-xs text-slate-500 mt-1">
                  JPG, PNG, WebP, GIF, or SVG (max 5MB per file)
                </span>
              </>
            )}
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>
        </div>

        <form onSubmit={handleRegisterExternal} className="admin-card p-6 space-y-4">
          <h4 className="font-bold text-slate-900 text-base">Register External Image URL</h4>
          <div>
            <label className="admin-label text-xs">Title</label>
            <input
              type="text"
              value={externalForm.title}
              onChange={(e) => setExternalForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g., Dell PowerEdge Front View"
              className="admin-input"
            />
          </div>
          <div>
            <label className="admin-label text-xs">Image URL *</label>
            <input
              type="url"
              required
              value={externalForm.url}
              onChange={(e) => setExternalForm((p) => ({ ...p, url: e.target.value }))}
              placeholder="https://..."
              className="admin-input"
            />
          </div>
          <div className="flex items-center justify-between gap-3 pt-1">
            <select
              value={externalForm.category}
              onChange={(e) => setExternalForm((p) => ({ ...p, category: e.target.value }))}
              className="admin-select w-36"
            >
              <option value="product">Product</option>
              <option value="category">Category</option>
              <option value="partner">Partner</option>
              <option value="banner">Banner</option>
              <option value="general">General</option>
            </select>
            <button type="submit" disabled={addingUrl} className="admin-btn-primary">
              <Plus className="w-4 h-4" />
              {addingUrl ? 'Adding...' : 'Add to Library'}
            </button>
          </div>
        </form>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex justify-start">
        <FilterStatusTabs tabs={filterTabs} value={categoryFilter} onChange={setCategoryFilter} />
      </div>

      {/* Gallery Grid */}
      {loading ? (
        <LoadingState message="Loading media library..." />
      ) : visibleImages.length === 0 ? (
        <EmptyState
          icon={ImageIcon}
          title="No Images in Library"
          description="Upload files above to manage and reuse image URLs across products, categories, partners, and branding."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {visibleImages.map((img) => (
            <div
              key={img._id}
              className="admin-card overflow-hidden flex flex-col hover:border-slate-300 transition-colors"
            >
              <div className="h-44 bg-slate-50 p-3 flex items-center justify-center border-b border-slate-100">
                <img
                  src={resolveMediaUrl(img.url)}
                  alt={img.title || img.filename}
                  className="max-h-full max-w-full object-contain"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <span className="inline-block text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-accent border border-blue-100 px-2 py-0.5 rounded-md">
                    {img.category}
                  </span>
                  <p className="text-sm font-semibold text-slate-900 truncate mt-1.5">
                    {img.title || img.filename}
                  </p>
                  <p className="text-xs text-slate-400 truncate">{img.url}</p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => handleCopy(img._id, img.url)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-accent transition-colors"
                  >
                    {copiedId === img._id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Copy URL
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(img._id)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700 hover:underline"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
