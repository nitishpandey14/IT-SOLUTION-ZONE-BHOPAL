import { useEffect, useState } from 'react';
import { Send, CheckCircle2, AlertCircle, Loader2, Mail, MapPin, ShieldCheck } from 'lucide-react';
import apiClient from '../utils/api';
import { useSiteSettings } from '../context/SiteSettingsContext';

export default function EnquiryForm({
  embedded = false,
  initialSubject = '',
  productId = '',
  productName = '',
  enquiryType = 'general',
  heading = 'Send Us an Enquiry',
  subheading = 'Share your IT product, tender, or infrastructure requirements and our team in Bhopal will respond within 24 hours.',
}) {
  const { settings } = useSiteSettings();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    subject: initialSubject,
    enquiryType,
    message: '',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialSubject) {
      setFormData((prev) => ({ ...prev, subject: initialSubject }));
    }
  }, [initialSubject]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const payload = {
        ...formData,
        productId: productId || undefined,
        productName: productName || undefined,
      };
      await apiClient.post('/enquiries', payload);
      setSuccess(
        'Thank you! Your enquiry has been submitted successfully. Our Bhopal team will contact you shortly.'
      );
      setFormData({
        name: '',
        email: '',
        phone: '',
        company: '',
        subject: initialSubject || '',
        enquiryType,
        message: '',
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to submit your enquiry right now. Please verify your details and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const formCard = (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-card p-6 sm:p-8">
      {success && (
        <div className="mb-6 flex items-start gap-3 bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3.5 rounded-xl text-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="mb-6 flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 px-4 py-3.5 rounded-xl text-sm">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="enquiry-name" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Full Name *
            </label>
            <input
              id="enquiry-name"
              name="name"
              type="text"
              required
              value={formData.name}
              onChange={handleChange}
              placeholder="Your full name"
              className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
            />
          </div>
          <div>
            <label htmlFor="enquiry-email" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Email Address *
            </label>
            <input
              id="enquiry-email"
              name="email"
              type="email"
              required
              value={formData.email}
              onChange={handleChange}
              placeholder="name@organization.com"
              className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="enquiry-phone" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Phone Number *
            </label>
            <input
              id="enquiry-phone"
              name="phone"
              type="tel"
              required
              value={formData.phone}
              onChange={handleChange}
              placeholder="+91 98XXXXXXXX"
              className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
            />
          </div>
          <div>
            <label htmlFor="enquiry-company" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Organization / Department
            </label>
            <input
              id="enquiry-company"
              name="company"
              type="text"
              value={formData.company}
              onChange={handleChange}
              placeholder="Company or Gov Department"
              className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="enquiry-type" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Enquiry Category
            </label>
            <select
              id="enquiry-type"
              name="enquiryType"
              value={formData.enquiryType}
              onChange={handleChange}
              className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
            >
              <option value="general">General Enquiry</option>
              <option value="product">Product Quotation</option>
              <option value="service">IT Infrastructure / AMC Service</option>
              <option value="government">Government / GeM Supply</option>
              <option value="corporate">Corporate Bulk Procurement</option>
            </select>
          </div>
          <div>
            <label htmlFor="enquiry-subject" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Subject
            </label>
            <input
              id="enquiry-subject"
              name="subject"
              type="text"
              value={formData.subject}
              onChange={handleChange}
              placeholder="Product / Service / Tender Ref"
              className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
            />
          </div>
        </div>

        <div>
          <label htmlFor="enquiry-message" className="block text-sm font-semibold text-slate-700 mb-1.5">
            Requirement Details *
          </label>
          <textarea
            id="enquiry-message"
            name="message"
            rows={4}
            required
            value={formData.message}
            onChange={handleChange}
            placeholder="Specify hardware model, quantity, delivery location, or service scope..."
            className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 bg-primary hover:bg-secondary text-white font-semibold py-3.5 px-6 rounded-xl transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Submitting Enquiry...
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              Submit Enquiry
            </>
          )}
        </button>
      </form>
    </div>
  );

  if (embedded) {
    return formCard;
  }

  return (
    <section id="enquiry" className="py-16 lg:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-accent">
                Direct Procurement Desk
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-primary mt-2">{heading}</h2>
              <p className="text-slate-600 mt-3 leading-relaxed">{subheading}</p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-primary">Headquarters</p>
                  <p className="text-sm text-slate-600">
                    {settings.address || 'Bhopal, Madhya Pradesh, India'}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-primary">Official Sales Email</p>
                  <a
                    href={`mailto:${settings.email || 'info@itsolutionzonebpl.org'}`}
                    className="text-sm text-accent hover:underline break-all"
                  >
                    {settings.email || 'info@itsolutionzonebpl.org'}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-primary">Business Coverage</p>
                  <p className="text-sm text-slate-600">
                    Government GeM Supply, Corporate Bulk Orders &amp; AMC Contracts across Madhya Pradesh.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">{formCard}</div>
        </div>
      </div>
    </section>
  );
}
