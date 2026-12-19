import { useSearchParams } from 'react-router-dom';
import { MapPin, Mail, Phone, Clock, MessageCircle, ShieldCheck } from 'lucide-react';
import { useSiteSettings } from '../context/SiteSettingsContext';
import EnquiryForm from '../components/EnquiryForm';

export default function Contact() {
  const { settings } = useSiteSettings();
  const [searchParams] = useSearchParams();
  const initialSubject = searchParams.get('subject') || '';
  const whatsappClean = settings.whatsappNumber ? settings.whatsappNumber.replace(/[^0-9]/g, '') : '';

  return (
    <div className="min-h-screen bg-slate-50">
      <section className="bg-gradient-to-r from-navy via-primary to-secondary text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-widest text-sky-300">
            Sales, Tenders &amp; Support
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold mt-2">Contact Us</h1>
          <p className="text-blue-100 mt-3 max-w-2xl text-sm sm:text-base">
            Reach out to {settings.companyName || 'IT SOLUTION ZONE BHOPAL'} for product quotations, GeM/corporate enquiries, infrastructure consultation, or AMC support.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Contact Information Cards */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
              <h2 className="text-xl font-bold text-primary">Business Contact Details</h2>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-accent flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-primary">Office Location</p>
                  <p className="text-sm text-slate-600 mt-0.5">
                    {settings.address || 'Bhopal, Madhya Pradesh, India'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-accent flex items-center justify-center flex-shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-primary">Official Email</p>
                  <a
                    href={`mailto:${settings.email || 'info@itsolutionzonebpl.org'}`}
                    className="text-sm text-accent hover:underline break-all"
                  >
                    {settings.email || 'info@itsolutionzonebpl.org'}
                  </a>
                  <p className="text-xs text-slate-500 mt-0.5">Response within 1 business day</p>
                </div>
              </div>

              {settings.phone && (
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-accent flex items-center justify-center flex-shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-primary">Phone</p>
                    <a
                      href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                      className="text-sm text-slate-700 font-medium hover:text-accent"
                    >
                      {settings.phone}
                    </a>
                    {settings.alternatePhone && (
                      <p className="text-xs text-slate-500 mt-0.5">{settings.alternatePhone}</p>
                    )}
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-accent flex items-center justify-center flex-shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-primary">Business Hours</p>
                  <p className="text-sm text-slate-600 mt-0.5">
                    {settings.workingHours || 'Mon - Sat: 10:00 AM - 7:00 PM'}
                  </p>
                </div>
              </div>
            </div>

            {settings.whatsappEnabled && whatsappClean && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6">
                <h3 className="text-base font-bold text-emerald-900 mb-1.5">
                  Quick WhatsApp Assistance
                </h3>
                <p className="text-sm text-emerald-800 mb-4">
                  Need urgent hardware availability or pricing? Chat directly with our sales desk.
                </p>
                <a
                  href={`https://wa.me/${whatsappClean}?text=${encodeURIComponent(
                    settings.whatsappMessage ||
                      'Hello IT SOLUTION ZONE BHOPAL, I have an enquiry.'
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Chat on WhatsApp
                </a>
              </div>
            )}

            <div className="bg-primary text-white rounded-2xl p-6 space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-300">
                <ShieldCheck className="w-4 h-4" />
                Institutional Procurement
              </div>
              <p className="text-sm text-blue-100 leading-relaxed">
                Serving Government Departments, PSUs, Colleges, Hospitals, and Corporate Offices in Bhopal and across Madhya Pradesh.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <EnquiryForm embedded initialSubject={initialSubject} />
          </div>
        </div>
      </section>
    </div>
  );
}
