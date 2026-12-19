import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Mail,
  Trash2,
  Eye,
  X,
  Save,
} from 'lucide-react';
import apiClient from '../../utils/api';
import {
  PageHeader,
  AlertBanner,
  LoadingState,
  EmptyState,
  FilterStatusTabs,
} from '../../components/ui/AdminUI';

const STATUS_BADGES = {
  new: 'bg-blue-50 text-blue-700 border-blue-200',
  contacted: 'bg-amber-50 text-amber-700 border-amber-200',
  resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export default function Enquiries() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);

  const fetchEnquiries = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await apiClient.get('/enquiries');
      setEnquiries(Array.isArray(response.data?.data) ? response.data.data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load enquiries.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnquiries();
  }, []);

  const filteredEnquiries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enquiries.filter((item) => {
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      const matchesQ =
        !q ||
        item.name?.toLowerCase().includes(q) ||
        item.email?.toLowerCase().includes(q) ||
        item.phone?.toLowerCase().includes(q) ||
        item.company?.toLowerCase().includes(q) ||
        item.subject?.toLowerCase().includes(q) ||
        item.message?.toLowerCase().includes(q);
      return matchesStatus && matchesQ;
    });
  }, [enquiries, search, statusFilter]);

  const counts = useMemo(() => {
    return {
      all: enquiries.length,
      new: enquiries.filter((e) => e.status === 'new').length,
      contacted: enquiries.filter((e) => e.status === 'contacted').length,
      resolved: enquiries.filter((e) => e.status === 'resolved').length,
    };
  }, [enquiries]);

  const updateStatus = async (id, status) => {
    setUpdatingId(id);
    setError('');
    try {
      const res = await apiClient.patch(`/enquiries/${id}/status`, { status });
      const updated = res.data?.data;
      setEnquiries((prev) =>
        prev.map((e) => (e._id === id ? updated || { ...e, status } : e))
      );
      if (selectedEnquiry?._id === id) {
        setSelectedEnquiry((prev) => ({ ...prev, status }));
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update enquiry status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSaveNotes = async () => {
    if (!selectedEnquiry) return;
    setSavingNotes(true);
    try {
      const res = await apiClient.patch(`/enquiries/${selectedEnquiry._id}/status`, {
        status: selectedEnquiry.status,
        adminNotes: notesDraft,
      });
      const updated = res.data?.data;
      setEnquiries((prev) =>
        prev.map((e) =>
          e._id === selectedEnquiry._id ? updated || { ...e, adminNotes: notesDraft } : e
        )
      );
      setSelectedEnquiry((prev) => ({ ...prev, adminNotes: notesDraft }));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save admin notes.');
    } finally {
      setSavingNotes(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this customer enquiry permanently?')) return;
    setDeletingId(id);
    try {
      await apiClient.delete(`/enquiries/${id}`);
      setEnquiries((prev) => prev.filter((e) => e._id !== id));
      if (selectedEnquiry?._id === id) {
        setSelectedEnquiry(null);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete enquiry.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customer Enquiries"
        subtitle="Track quotations, service inquiries, and government/corporate leads"
      />

      {/* Filter Bar */}
      <div className="admin-card p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer name, phone, email, company, or subject..."
            className="admin-input pl-10"
          />
        </div>

        <FilterStatusTabs
          value={statusFilter}
          onChange={setStatusFilter}
          tabs={[
            { key: 'all', label: `All (${counts.all})` },
            { key: 'new', label: `New (${counts.new})` },
            { key: 'contacted', label: `Contacted (${counts.contacted})` },
            { key: 'resolved', label: `Resolved (${counts.resolved})` },
          ]}
        />
      </div>

      <AlertBanner type="error" message={error} />

      {loading ? (
        <LoadingState message="Loading enquiries..." />
      ) : filteredEnquiries.length === 0 ? (
        <EmptyState
          icon={Mail}
          title="No Enquiries Found"
          description="Customer enquiries submitted from the public website will appear here."
        />
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead className="admin-thead">
              <tr>
                <th className="admin-th">Contact</th>
                <th className="admin-th">Subject / Product</th>
                <th className="admin-th">Date</th>
                <th className="admin-th text-center">Status</th>
                <th className="admin-th text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredEnquiries.map((enquiry) => (
                <tr key={enquiry._id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="admin-td">
                    <p className="font-semibold text-slate-900">{enquiry.name}</p>
                    <p className="text-xs text-slate-500">{enquiry.email}</p>
                    <p className="text-xs text-slate-500">{enquiry.phone}</p>
                  </td>
                  <td className="admin-td">
                    <p className="font-medium text-slate-800">
                      {enquiry.subject || enquiry.productName || 'General Enquiry'}
                    </p>
                    <p className="text-xs text-slate-500 max-w-xs truncate">{enquiry.message}</p>
                  </td>
                  <td className="admin-td text-xs text-slate-500 whitespace-nowrap tabular-nums">
                    {new Date(enquiry.createdAt).toLocaleDateString('en-IN')}
                  </td>
                  <td className="admin-td text-center">
                    <select
                      value={enquiry.status}
                      onChange={(e) => updateStatus(enquiry._id, e.target.value)}
                      disabled={updatingId === enquiry._id}
                      className={`border rounded-md px-2.5 py-1 text-xs font-semibold capitalize cursor-pointer focus:outline-none ${
                        STATUS_BADGES[enquiry.status] || STATUS_BADGES.new
                      }`}
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="resolved">Resolved</option>
                    </select>
                  </td>
                  <td className="admin-td text-center">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedEnquiry(enquiry);
                          setNotesDraft(enquiry.adminNotes || '');
                        }}
                        className="admin-btn-soft"
                      >
                        <Eye className="w-3.5 h-3.5" /> View
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(enquiry._id)}
                        disabled={deletingId === enquiry._id}
                        className="admin-btn-danger"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Enquiry Detail Modal */}
      {selectedEnquiry && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-xl w-full shadow-2xl overflow-hidden">
            <div className="px-6 py-4 bg-primary text-white flex items-center justify-between">
              <div>
                <span className="text-[11px] text-sky-300 font-semibold uppercase tracking-wider">
                  Enquiry Details
                </span>
                <h4 className="font-bold text-lg text-white">{selectedEnquiry.name}</h4>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEnquiry(null)}
                className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 border border-slate-200 rounded-lg p-4">
                <div>
                  <span className="text-xs text-slate-400 font-semibold block">Email</span>
                  <span className="font-medium text-slate-800">{selectedEnquiry.email}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 font-semibold block">Phone</span>
                  <span className="font-medium text-slate-800">{selectedEnquiry.phone}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 font-semibold block">Organization</span>
                  <span className="font-medium text-slate-800">
                    {selectedEnquiry.company || 'Not specified'}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 font-semibold block">Type</span>
                  <span className="font-medium text-slate-800 capitalize">
                    {selectedEnquiry.enquiryType || 'general'}
                  </span>
                </div>
              </div>

              {selectedEnquiry.productName && (
                <div>
                  <span className="text-xs font-semibold text-slate-500">Product Referenced</span>
                  <p className="font-semibold text-slate-900">{selectedEnquiry.productName}</p>
                </div>
              )}

              <div>
                <span className="text-xs font-semibold text-slate-500">Subject</span>
                <p className="font-semibold text-slate-900">
                  {selectedEnquiry.subject || 'No subject'}
                </p>
              </div>

              <div>
                <span className="text-xs font-semibold text-slate-500">Message</span>
                <p className="text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-3.5 mt-1 whitespace-pre-line">
                  {selectedEnquiry.message}
                </p>
              </div>

              <div>
                <label className="admin-label text-slate-500">Internal Follow-up Notes</label>
                <textarea
                  rows={3}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  placeholder="Record quotation reference, call summary, or follow-up date..."
                  className="admin-textarea"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                <select
                  value={selectedEnquiry.status}
                  onChange={(e) => updateStatus(selectedEnquiry._id, e.target.value)}
                  className="admin-select w-40 capitalize font-semibold"
                >
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="resolved">Resolved</option>
                </select>
                <button
                  type="button"
                  onClick={handleSaveNotes}
                  disabled={savingNotes}
                  className="admin-btn-primary"
                >
                  <Save className="w-4 h-4" />
                  {savingNotes ? 'Saving...' : 'Save Notes'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
