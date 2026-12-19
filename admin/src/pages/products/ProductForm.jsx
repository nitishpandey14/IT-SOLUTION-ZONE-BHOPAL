import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Save,
  Plus,
  Trash2,
  Image as ImageIcon,
  Loader2,
} from 'lucide-react';
import apiClient, { resolveMediaUrl } from '../../utils/api';
import ImagePickerModal from '../../components/ImagePickerModal';
import { PageHeader, AlertBanner, LoadingState } from '../../components/ui/AdminUI';

const BRAND_SUGGESTIONS = ['HP', 'Dell', 'LG', 'Syrotech', 'PeopleLink', 'ProDot', 'Cisco', 'Lenovo'];

export default function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [formData, setFormData] = useState({
    name: '',
    price: '',
    category: '',
    brand: '',
    sku: '',
    stock: '10',
    inStock: true,
    featured: false,
    isActive: true,
    gstIncluded: false,
    image: '',
    shortDescription: '',
    description: '',
  });
  const [features, setFeatures] = useState(['']);
  const [specifications, setSpecifications] = useState([{ label: '', value: '' }]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [showImagePicker, setShowImagePicker] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError('');
      try {
        const [catRes, prodRes] = await Promise.all([
          apiClient.get('/categories'),
          isEditing ? apiClient.get(`/products/${id}`) : Promise.resolve(null),
        ]);

        setCategories(Array.isArray(catRes.data?.data) ? catRes.data.data : []);

        if (isEditing && prodRes?.data?.data) {
          const p = prodRes.data.data;
          setFormData({
            name: p.name || '',
            price: p.price !== undefined ? String(p.price) : '',
            category: p.category || '',
            brand: p.brand || '',
            sku: p.sku || '',
            stock: p.stock !== undefined ? String(p.stock) : '0',
            inStock: p.inStock !== false,
            featured: Boolean(p.featured),
            isActive: p.isActive !== false,
            gstIncluded: Boolean(p.gstIncluded),
            image: p.image || '',
            shortDescription: p.shortDescription || '',
            description: p.description || '',
          });
          setFeatures(
            Array.isArray(p.features) && p.features.length > 0 ? p.features : ['']
          );
          setSpecifications(
            Array.isArray(p.specifications) && p.specifications.length > 0
              ? p.specifications
              : [{ label: '', value: '' }]
          );
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load product details.');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id, isEditing]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const payload = {
        ...formData,
        price: Number(formData.price) || 0,
        stock: Number(formData.stock) || 0,
        features: features.map((f) => f.trim()).filter(Boolean),
        specifications: specifications
          .filter((s) => s.label.trim() && s.value.trim())
          .map((s) => ({ label: s.label.trim(), value: s.value.trim() })),
      };

      if (isEditing) {
        await apiClient.patch(`/products/${id}`, payload);
      } else {
        await apiClient.post('/products', payload);
      }

      navigate('/products');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save product.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingState message="Loading product editor..." />;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <PageHeader
        title={isEditing ? 'Edit Product' : 'Add New Product'}
        subtitle="Configure hardware catalog specifications, pricing, media, and availability"
        backTo="/products"
        backLabel="Back to Products"
      />

      <AlertBanner type="error" message={error} />

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="admin-card p-6 space-y-5">
          <h4 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
            Basic Information
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="admin-label">Product Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="e.g., HP ProBook 450 G10"
                className="admin-input"
              />
            </div>

            <div>
              <label className="admin-label">Category *</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                className="admin-select"
              >
                <option value="">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
            <div>
              <label className="admin-label">Brand / OEM</label>
              <input
                type="text"
                name="brand"
                list="brand-suggestions"
                value={formData.brand}
                onChange={handleChange}
                placeholder="HP, Dell, LG..."
                className="admin-input"
              />
              <datalist id="brand-suggestions">
                {BRAND_SUGGESTIONS.map((b) => (
                  <option key={b} value={b} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="admin-label">SKU / Model Code</label>
              <input
                type="text"
                name="sku"
                value={formData.sku}
                onChange={handleChange}
                placeholder="Part Number"
                className="admin-input"
              />
            </div>

            <div>
              <label className="admin-label">Price (INR) *</label>
              <input
                type="number"
                name="price"
                min="0"
                step="1"
                value={formData.price}
                onChange={handleChange}
                required
                placeholder="65000"
                className="admin-input"
              />
            </div>

            <div>
              <label className="admin-label">Stock Units</label>
              <input
                type="number"
                name="stock"
                min="0"
                value={formData.stock}
                onChange={handleChange}
                className="admin-input"
              />
            </div>
          </div>

          {/* Image URL & Media Library Picker */}
          <div>
            <label className="admin-label">Product Image</label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                name="image"
                value={formData.image}
                onChange={handleChange}
                placeholder="/uploads/... or https://..."
                className="admin-input flex-1"
              />
              <button
                type="button"
                onClick={() => setShowImagePicker(true)}
                className="admin-btn-secondary flex-shrink-0"
              >
                <ImageIcon className="w-4 h-4 text-accent" />
                Choose / Upload Image
              </button>
            </div>
            {formData.image && (
              <div className="mt-3 w-36 h-24 rounded-lg border border-slate-200 bg-slate-50 p-2 flex items-center justify-center">
                <img
                  src={resolveMediaUrl(formData.image)}
                  alt="Preview"
                  className="max-h-full max-w-full object-contain"
                />
              </div>
            )}
          </div>

          <div>
            <label className="admin-label">Short Summary</label>
            <input
              type="text"
              name="shortDescription"
              value={formData.shortDescription}
              onChange={handleChange}
              placeholder="One-line highlight shown on catalog cards"
              className="admin-input"
            />
          </div>

          <div>
            <label className="admin-label">Full Description</label>
            <textarea
              name="description"
              rows={4}
              value={formData.description}
              onChange={handleChange}
              placeholder="Detailed product overview, warranty, and deployment suitability..."
              className="admin-textarea"
            />
          </div>

          <div className="flex flex-wrap gap-6 pt-2 border-t border-slate-100">
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer font-medium">
              <input
                type="checkbox"
                name="inStock"
                checked={formData.inStock}
                onChange={handleChange}
                className="w-4 h-4 rounded accent-primary"
              />
              In Stock
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer font-medium">
              <input
                type="checkbox"
                name="featured"
                checked={formData.featured}
                onChange={handleChange}
                className="w-4 h-4 rounded accent-primary"
              />
              Featured on Homepage
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer font-medium">
              <input
                type="checkbox"
                name="isActive"
                checked={formData.isActive}
                onChange={handleChange}
                className="w-4 h-4 rounded accent-primary"
              />
              Visible on Storefront
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer font-medium">
              <input
                type="checkbox"
                name="gstIncluded"
                checked={formData.gstIncluded}
                onChange={handleChange}
                className="w-4 h-4 rounded accent-primary"
              />
              Price Includes GST
            </label>
          </div>
        </div>

        {/* Highlights & Specifications */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="admin-card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="text-base font-bold text-slate-900">Key Features</h4>
              <button
                type="button"
                onClick={() => setFeatures((prev) => [...prev, ''])}
                className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:text-primary"
              >
                <Plus className="w-3.5 h-3.5" /> Add Feature
              </button>
            </div>
            <div className="space-y-2.5">
              {features.map((feat, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    type="text"
                    value={feat}
                    onChange={(e) =>
                      setFeatures((prev) => prev.map((f, i) => (i === idx ? e.target.value : f)))
                    }
                    placeholder="e.g., 3-Year Onsite OEM Warranty"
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
          </div>

          <div className="admin-card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="text-base font-bold text-slate-900">Technical Specifications</h4>
              <button
                type="button"
                onClick={() => setSpecifications((prev) => [...prev, { label: '', value: '' }])}
                className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:text-primary"
              >
                <Plus className="w-3.5 h-3.5" /> Add Spec
              </button>
            </div>
            <div className="space-y-2.5">
              {specifications.map((spec, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    type="text"
                    value={spec.label}
                    onChange={(e) =>
                      setSpecifications((prev) =>
                        prev.map((s, i) => (i === idx ? { ...s, label: e.target.value } : s))
                      )
                    }
                    placeholder="Spec (e.g., RAM)"
                    className="admin-input w-2/5"
                  />
                  <input
                    type="text"
                    value={spec.value}
                    onChange={(e) =>
                      setSpecifications((prev) =>
                        prev.map((s, i) => (i === idx ? { ...s, value: e.target.value } : s))
                      )
                    }
                    placeholder="Value (e.g., 16 GB DDR5)"
                    className="admin-input flex-1"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setSpecifications((prev) =>
                        prev.length > 1 ? prev.filter((_, i) => i !== idx) : [{ label: '', value: '' }]
                      )
                    }
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg border border-transparent hover:border-red-200"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={submitting} className="admin-btn-primary px-6 py-2.5">
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                {isEditing ? 'Update Product' : 'Create Product'}
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => navigate('/products')}
            className="admin-btn-secondary px-6 py-2.5"
          >
            Cancel
          </button>
        </div>
      </form>

      {showImagePicker && (
        <ImagePickerModal
          category="product"
          onSelect={(url) => {
            setFormData((prev) => ({ ...prev, image: url }));
            setShowImagePicker(false);
          }}
          onClose={() => setShowImagePicker(false)}
        />
      )}
    </div>
  );
}
