import { useSiteSettings } from '../context/SiteSettingsContext';

export default function TermsAndConditions() {
  const { settings } = useSiteSettings();
  const company = settings.companyName || 'IT SOLUTION ZONE BHOPAL';
  const email = settings.email || 'info@itsolutionzonebpl.org';

  return (
    <div className="min-h-screen bg-slate-50 py-14">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-8 sm:p-10 space-y-6">
          <div className="border-b border-slate-200 pb-6">
            <span className="text-xs font-bold uppercase tracking-widest text-accent">
              Commercial Terms
            </span>
            <h1 className="text-3xl font-extrabold text-primary mt-2">Terms &amp; Conditions</h1>
            <p className="text-sm text-slate-500 mt-1">
              {company} • Bhopal, Madhya Pradesh, India
            </p>
          </div>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-primary">1. Quotations &amp; Indicative Pricing</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Prices displayed on the website are indicative enterprise references and are subject to OEM availability, hardware configuration, quantity, GST rates, and delivery scope. Formal binding pricing is provided via an official proforma invoice, quotation, or GeM bid document from {company}.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-primary">2. Genuine Products &amp; OEM Warranty</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              All products supplied by {company} are genuine OEM units covered under the respective manufacturer&apos;s warranty terms (HP, Dell, LG, Syrotech, PeopleLink, ProDot, and other authorized brands). Warranty claims are governed by official OEM service policies.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-primary">3. Delivery, Installation &amp; AMC Services</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Hardware delivery timelines, on-site installation scope, and Annual Maintenance Contract (AMC) SLA commitments are defined per individual purchase order, work order, or government tender agreement.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-primary">4. Intellectual Property</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              All third-party brand names, trademarks, and OEM logos displayed on this website belong to their respective owners and are used strictly to identify genuine products we supply and support.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-primary">5. Governing Law &amp; Jurisdiction</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              These terms are governed by the laws of India, with disputes subject to the jurisdiction of the courts in Bhopal, Madhya Pradesh. For commercial clarifications, email{' '}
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
