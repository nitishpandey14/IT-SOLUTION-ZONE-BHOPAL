import { useEffect, useState } from 'react';
import { X, Upload, Check, Image as ImageIcon, Loader2 } from 'lucide-react';
import apiClient, { resolveMediaUrl } from '../utils/api';

const FILTER_CATEGORIES = ['all', 'partner', 'product', 'category', 'banner', 'general'];

export default function ImagePickerModal({ onSelect, onClose, category = 'product' }) {
  const [images, setImages] = useState([]);
  const [activeCategory, setActiveCategory] = useState(category || 'all');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const loadImages = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiClient.get('/images');
      setImages(Array.isArray(res.data?.data) ? res.data.data : []);
    } catch (err) {
      setError('Failed to load image library.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadImages();
  }, []);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError('');
    try {
      const form = new FormData();
      form.append('image', file);
      form.append('category', category || 'general');
      form.append('title', file.name.replace(/\.[^/.]+$/, ''));

      const res = await apiClient.post('/images/upload', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const created = res.data?.data;
      const nextUrl = res.data?.url || created?.url;
      if (created && nextUrl) {
        setImages((prev) => [created, ...prev]);
        onSelect(nextUrl);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload image.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const visibleImages =
    activeCategory === 'all'
      ? images
      : images.filter((img) => img.category === activeCategory);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white border border-slate-200 rounded-xl max-w-3xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="px-6 py-4 bg-primary text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-sky-300" />
            <h3 className="font-bold text-base text-white">Image Manager — Select or Upload</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 border-b border-slate-200 bg-slate-50 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-slate-600">
              Uploads save to the <strong className="capitalize text-primary">{category}</strong> category (JPG, PNG, WebP, SVG up to 5MB).
            </p>
            <label className="admin-btn-primary text-xs px-3.5 py-2 cursor-pointer">
              {uploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  Upload New Image
                </>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleUpload}
                disabled={uploading}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {FILTER_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1 rounded-md text-xs font-semibold capitalize transition-colors ${
                  activeCategory === cat
                    ? 'bg-primary text-white shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="mx-5 mt-4 bg-red-50 border border-red-200 text-red-700 text-xs px-4 py-2.5 rounded-lg">
            {error}
          </div>
        )}

        <div className="p-5 overflow-y-auto flex-1">
          {loading ? (
            <div className="py-12 text-center text-sm text-slate-500 flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-accent" /> Loading media library...
            </div>
          ) : visibleImages.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              No images found in this category. Use &ldquo;Upload New Image&rdquo; above or switch to &ldquo;All&rdquo;.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {visibleImages.map((img) => (
                <button
                  key={img._id}
                  type="button"
                  onClick={() => onSelect(img.url)}
                  className="group border border-slate-200 hover:border-accent rounded-lg p-2.5 bg-white text-left transition-all hover:shadow-md"
                >
                  <div className="h-28 bg-slate-50 rounded-md overflow-hidden flex items-center justify-center mb-2">
                    <img
                      src={resolveMediaUrl(img.url)}
                      alt={img.title || img.filename}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-medium text-slate-700 truncate">
                      {img.title || img.filename}
                    </span>
                    <Check className="w-3.5 h-3.5 text-accent opacity-0 group-hover:opacity-100 flex-shrink-0" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
