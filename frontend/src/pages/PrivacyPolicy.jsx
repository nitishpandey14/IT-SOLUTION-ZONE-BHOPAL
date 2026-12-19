import { useSiteSettings } from '../context/SiteSettingsContext';

export default function PrivacyPolicy() {
  const { settings } = useSiteSettings();
  const company = settings.companyName || 'IT SOLUTION ZONE BHOPAL';
  const email = settings.email || 'info@itsolutionzonebpl.org';

  return (
    <div className="min-h-screen bg-slate-50 py-14">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-8 sm:p-10 space-y-6">
          <div className="border-b border-slate-200 pb-6">
            <span className="text-xs font-bold uppercase tracking-widest text-accent">
              Legal &amp; Compliance
            </span>
            <h1 className="text-3xl font-extrabold text-primary mt-2">Privacy Policy</h1>
            <p className="text-sm text-slate-500 mt-1">
              Effective for {company} • Bhopal, Madhya Pradesh, India
            </p>
          </div>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-primary">1. Information We Collect</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              When you submit an enquiry, quotation request, or service query through our website, {company} collects the contact details you voluntarily provide, including your name, organization name, email address, phone number, and project requirements.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-primary">2. How We Use Information</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Submitted information is used solely to prepare product quotations, coordinate Government GeM or corporate procurement requests, schedule IT infrastructure or AMC support visits, and communicate directly with you regarding your enquiry.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-primary">3. Data Sharing &amp; Confidentiality</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              We do not sell, rent, or trade your business or personal contact details to third parties. Information may only be shared with authorized OEM manufacturers or logistics partners strictly as required for warranty registration, Manufacturer Authorization Forms (MAF), or hardware delivery.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-primary">4. Security &amp; Retention</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              We implement administrative and technical safeguards—including encrypted HTTPS transport and role-restricted admin access—to protect submitted enquiry records against unauthorized access.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-primary">5. Contact for Privacy Requests</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              To request correction or deletion of your enquiry records, please write to{' '}
              <a href={`mailto:${email}`} className="text-accent font-medium hover:underline">
                {email}
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
