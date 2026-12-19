import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Star,
  PackageOpen,
} from 'lucide-react';
import apiClient, { resolveMediaUrl } from '../../utils/api';
import { PageHeader, AlertBanner, LoadingState, EmptyState } from '../../components/ui/AdminUI';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [deletingId, setDeletingId] = useState(null);
  const [togglingId, setTogglingId] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const [prodRes, catRes] = await Promise.all([
        apiClient.get('/products', { params: { limit: 500 } }),
        apiClient.get('/categories'),
      ]);
      setProducts(Array.isArray(prodRes.data?.data) ? prodRes.data.data : []);
      setCategories(Array.isArray(catRes.data?.data) ? catRes.data.data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load products.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchesQ =
        !q ||
        p.name?.toLowerCase().includes(q) ||
        p.brand?.toLowerCase().includes(q) ||
        p.sku?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q);
      const matchesCat = categoryFilter === 'All' || p.category === categoryFilter;
      return matchesQ && matchesCat;
    });
  }, [products, search, categoryFilter]);

  const handleToggleFeatured = async (product) => {
    setTogglingId(product._id);
    try {
      const res = await apiClient.patch(`/products/${product._id}`, {
        featured: !product.featured,
      });
      const updated = res.data?.data;
      setProducts((prev) =>
        prev.map((item) =>
          item._id === product._id ? updated || { ...item, featured: !item.featured } : item
        )
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update product featured status.');
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete product "${name}"? This action cannot be undone.`)) return;
    setDeletingId(id);
    try {
      await apiClient.delete(`/products/${id}`);
      setProducts((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete product.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Product Management"
        subtitle={`Manage ${products.length} catalog items, pricing, inventory stock, and featured flags`}
        actions={
          <Link to="/products/new" className="admin-btn-primary">
            <Plus className="w-4 h-4" />
            Add Product
          </Link>
        }
      />

      {/* Search & Category Filter */}
      <div className="admin-card p-4 flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products by name, brand, or SKU..."
            className="admin-input pl-10"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="admin-select sm:w-56"
        >
          <option value="All">All Categories</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat.name}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      <AlertBanner type="error" message={error} />

      {loading ? (
        <LoadingState message="Loading products..." />
      ) : filteredProducts.length === 0 ? (
        <EmptyState
          icon={PackageOpen}
          title="No Products Found"
          description={
            products.length === 0
              ? 'Get started by adding your first product to the catalog.'
              : 'No products match the current search or category filter.'
          }
          action={
            <Link to="/products/new" className="admin-btn-primary">
              <Plus className="w-4 h-4" />
              Add New Product
            </Link>
          }
        />
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead className="admin-thead">
              <tr>
                <th className="admin-th">Product</th>
                <th className="admin-th">Category</th>
                <th className="admin-th">Brand</th>
                <th className="admin-th text-right">Price</th>
                <th className="admin-th text-center">Stock</th>
                <th className="admin-th text-center">Featured</th>
                <th className="admin-th text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.map((product) => (
                <tr key={product._id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="admin-td">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center overflow-hidden flex-shrink-0">
                        {product.image ? (
                          <img
                            src={resolveMediaUrl(product.image)}
                            alt={product.name}
                            className="w-full h-full object-contain p-1"
                          />
                        ) : (
                          <PackageOpen className="w-5 h-5 text-slate-400" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900">{product.name}</p>
                        {product.sku && <p className="text-xs text-slate-400">SKU: {product.sku}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="admin-td text-slate-600">{product.category}</td>
                  <td className="admin-td text-slate-600">{product.brand || '-'}</td>
                  <td className="admin-td text-right font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                    {Number(product.price) > 0
                      ? `₹${Number(product.price).toLocaleString('en-IN')}`
                      : 'Quote'}
                  </td>
                  <td className="admin-td text-center">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-md text-xs font-semibold border ${
                        product.inStock === false || product.stock === 0
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      }`}
                    >
                      {product.inStock === false || product.stock === 0
                        ? 'On Order'
                        : `${product.stock ?? 0}`}
                    </span>
                  </td>
                  <td className="admin-td text-center">
                    <button
                      type="button"
                      onClick={() => handleToggleFeatured(product)}
                      disabled={togglingId === product._id}
                      title={product.featured ? 'Remove from featured' : 'Mark as featured'}
                      className={`p-1.5 rounded-lg transition-colors ${
                        product.featured
                          ? 'bg-amber-50 text-amber-500 border border-amber-200/70 hover:bg-amber-100'
                          : 'text-slate-300 hover:text-amber-500 hover:bg-slate-100'
                      }`}
                    >
                      <Star className={`w-4 h-4 ${product.featured ? 'fill-amber-400' : ''}`} />
                    </button>
                  </td>
                  <td className="admin-td text-center">
                    <div className="inline-flex items-center gap-2">
                      <Link to={`/products/${product._id}/edit`} className="admin-btn-soft">
                        <Edit className="w-3.5 h-3.5" />
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(product._id, product.name)}
                        disabled={deletingId === product._id}
                        className="admin-btn-danger"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        {deletingId === product._id ? '...' : 'Delete'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
