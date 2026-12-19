import { useEffect, useState } from 'react';
import { Save, MessageCircle, Building2, Loader2 } from 'lucide-react';
import apiClient from '../../utils/api';
import { PageHeader, AlertBanner, LoadingState } from '../../components/ui/AdminUI';

export default function Settings() {
  const [settings, setSettings] = useState({
    companyName: 'IT SOLUTION ZONE BHOPAL',
    tagline: '',
    email: 'info@itsolutionzonebpl.org',
    supportEmail: 'info@itsolutionzonebpl.org',
    phone: '',
    alternatePhone: '',
    address: 'Bhopal, Madhya Pradesh, India',
    city: 'Bhopal',
    state: 'Madhya Pradesh',
    pincode: '',
    workingHours: 'Mon - Sat: 10:00 AM - 7:00 PM',
    gstNumber: '',
    gemSellerId: '',
    whatsappNumber: '',
    whatsappEnabled: false,
    whatsappMessage: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    apiClient
      .get('/settings')
      .then((res) => {
        const data = res.data?.data;
        if (data) {
          setSettings((prev) => ({
            ...prev,
            companyName: data.companyName ?? prev.companyName,
            tagline: data.tagline ?? '',
            email: data.email ?? prev.email,
            supportEmail: data.supportEmail ?? '',
            phone: data.phone ?? '',
            alternatePhone: data.alternatePhone ?? '',
            address: data.address ?? prev.address,
            city: data.city ?? 'Bhopal',
            state: data.state ?? 'Madhya Pradesh',
            pincode: data.pincode ?? '',
            workingHours: data.workingHours ?? prev.workingHours,
            gstNumber: data.gstNumber ?? '',
            gemSellerId: data.gemSellerId ?? '',
            whatsappNumber: data.whatsappNumber ?? '',
            whatsappEnabled: Boolean(data.whatsappEnabled),
            whatsappMessage: data.whatsappMessage ?? '',
          }));
        }
      })
      .catch((err) => setError(err.response?.data?.message || 'Failed to load settings.'))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSettings((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccess('');
    setError('');
    try {
      await apiClient.put('/settings', settings);
      setSuccess('Company & WhatsApp settings saved successfully!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update settings.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingState message="Loading settings..." />;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <PageHeader
        title="Company Information & WhatsApp Settings"
        subtitle="Update business contact details, registration IDs, and WhatsApp lead integration"
      />

      <AlertBanner type="success" message={success} />
      <AlertBanner type="error" message={error} />

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="admin-card p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Building2 className="w-5 h-5 text-accent" />
            <h4 className="font-bold text-slate-900">Company Information</h4>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="admin-label">Company Name</label>
              <input
                type="text"
                name="companyName"
                value={settings.companyName}
                onChange={handleChange}
                className="admin-input"
              />
            </div>
            <div>
              <label className="admin-label">Business Tagline</label>
              <input
                type="text"
                name="tagline"
                value={settings.tagline}
                onChange={handleChange}
                className="admin-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="admin-label">Primary Email</label>
              <input
                type="email"
                name="email"
                value={settings.email}
                onChange={handleChange}
                className="admin-input"
              />
            </div>
            <div>
              <label className="admin-label">Support Email</label>
              <input
                type="email"
                name="supportEmail"
                value={settings.supportEmail}
                onChange={handleChange}
                className="admin-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="admin-label">Phone Number</label>
              <input
                type="text"
                name="phone"
                value={settings.phone}
                onChange={handleChange}
                placeholder="+91 ..."
                className="admin-input"
              />
            </div>
            <div>
              <label className="admin-label">Working Hours</label>
              <input
                type="text"
                name="workingHours"
                value={settings.workingHours}
                onChange={handleChange}
                className="admin-input"
              />
            </div>
          </div>

          <div>
            <label className="admin-label">Office Address</label>
            <textarea
              name="address"
              rows={2}
              value={settings.address}
              onChange={handleChange}
              className="admin-textarea"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="admin-label">GSTIN (Optional)</label>
              <input
                type="text"
                name="gstNumber"
                value={settings.gstNumber}
                onChange={handleChange}
                className="admin-input"
              />
            </div>
            <div>
              <label className="admin-label">GeM Seller ID (Optional)</label>
              <input
                type="text"
                name="gemSellerId"
                value={settings.gemSellerId}
                onChange={handleChange}
                className="admin-input"
              />
            </div>
          </div>
        </div>

        {/* WhatsApp Configuration */}
        <div className="admin-card p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <MessageCircle className="w-5 h-5 text-emerald-600" />
            <h4 className="font-bold text-slate-900">WhatsApp Settings</h4>
          </div>

          <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              name="whatsappEnabled"
              checked={settings.whatsappEnabled}
              onChange={handleChange}
              className="h-4 w-4 rounded accent-emerald-600"
            />
            Enable Floating WhatsApp Chat Button on Public Website
          </label>

          <div>
            <label className="admin-label">WhatsApp Number (with country code)</label>
            <input
              type="text"
              name="whatsappNumber"
              value={settings.whatsappNumber}
              onChange={handleChange}
              placeholder="9198XXXXXXXX"
              className="admin-input"
            />
          </div>

          <div>
            <label className="admin-label">Pre-filled Welcome Message</label>
            <textarea
              name="whatsappMessage"
              rows={2}
              value={settings.whatsappMessage}
              onChange={handleChange}
              placeholder="Hello IT SOLUTION ZONE BHOPAL, I would like to enquire about..."
              className="admin-textarea"
            />
          </div>
        </div>

        <button type="submit" disabled={saving} className="admin-btn-primary px-6 py-2.5">
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Saving Settings...
            </>
          ) : (
            <>
              <Save className="w-4 h-4" /> Save Settings
            </>
          )}
        </button>
      </form>
    </div>
  );
}
