import { Link } from 'react-router-dom';
import {
  Building2,
  Award,
  Target,
  Eye,
  MapPin,
  Mail,
  Phone,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { useSiteSettings } from '../context/SiteSettingsContext';
import TrustedPartners from '../components/TrustedPartners';

export default function About() {
  const { settings } = useSiteSettings();

  return (
    <div className="min-h-screen bg-slate-50">
      <section className="bg-gradient-to-r from-navy via-primary to-secondary text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-widest text-sky-300">
            About Our Organization
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold mt-2">
            {settings.companyName || 'IT SOLUTION ZONE BHOPAL'}
          </h1>
          <p className="text-blue-100 mt-3 max-w-2xl text-sm sm:text-base">
            {settings.tagline || 'Enterprise IT Products Supplier, Government GeM Supply & Infrastructure Partner in Bhopal, Madhya Pradesh.'}
          </p>
        </div>
      </section>

      {/* Company Overview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent bg-blue-50 border border-blue-100 px-3 py-1.5 rounded-full">
              <Building2 className="w-4 h-4" />
              Serving Bhopal &amp; Madhya Pradesh
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-primary">
              {settings.aboutTitle || 'Trusted IT Hardware & Infrastructure Partner in Bhopal'}
            </h2>
            <p className="text-slate-600 leading-relaxed">
              {settings.aboutDescription ||
                'IT SOLUTION ZONE BHOPAL supplies certified IT products, enterprise servers, networking equipment, printers, and display solutions to Government Departments, Corporate Enterprises, Educational Institutions, and Private Sector businesses.'}
            </p>
            <p className="text-slate-600 leading-relaxed">
              With strong multi-brand relationships across HP, Dell, LG, Syrotech, PeopleLink, and ProDot, we support end-to-end procurement—from technical specification consulting and GeM tender documentation to on-site installation and AMC maintenance.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 bg-primary hover:bg-secondary text-white text-sm font-semibold px-5 py-3 rounded-xl transition-colors"
              >
                Explore Products
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 border border-slate-300 bg-white hover:border-primary text-primary text-sm font-semibold px-5 py-3 rounded-xl transition-colors"
              >
                Contact Our Team
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center shadow-sm">
              <p className="text-3xl font-extrabold text-primary">{settings.statsYears || '14+'}</p>
              <p className="text-xs font-semibold text-slate-500 mt-1 uppercase tracking-wider">
                Years Experience
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center shadow-sm">
              <p className="text-3xl font-extrabold text-accent">{settings.statsClients || '500+'}</p>
              <p className="text-xs font-semibold text-slate-500 mt-1 uppercase tracking-wider">
                Organizations Served
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center shadow-sm">
              <p className="text-3xl font-extrabold text-primary">{settings.statsProjects || '250+'}</p>
              <p className="text-xs font-semibold text-slate-500 mt-1 uppercase tracking-wider">
                Projects Delivered
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center shadow-sm">
              <p className="text-3xl font-extrabold text-accent">{settings.statsPartners || '6+'}</p>
              <p className="text-xs font-semibold text-slate-500 mt-1 uppercase tracking-wider">
                OEM Brand Partners
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="bg-white border-y border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-8">
            <div className="w-11 h-11 rounded-xl bg-primary text-white flex items-center justify-center mb-4">
              <Target className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-bold text-primary mb-3">Our Mission</h3>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {settings.mission ||
                'To empower government bodies, businesses, and institutions across Madhya Pradesh with genuine OEM hardware, transparent procurement, and responsive technical support.'}
            </p>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-8">
            <div className="w-11 h-11 rounded-xl bg-accent text-white flex items-center justify-center mb-4">
              <Eye className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-bold text-primary mb-3">Our Vision</h3>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {settings.vision ||
                'To be Central India’s most reliable end-to-end IT infrastructure supply and lifecycle service partner.'}
            </p>
          </div>
        </div>
      </section>

      <TrustedPartners />

      {/* Office & Compliance Strip */}
      <section className="bg-primary text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-sky-300">
              <Award className="w-4 h-4" />
              Headquarters &amp; Compliance
            </div>
            <h3 className="text-2xl font-bold">{settings.companyName || 'IT SOLUTION ZONE BHOPAL'}</h3>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-blue-100">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-sky-300" />
                {settings.address || 'Bhopal, Madhya Pradesh, India'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail className="w-4 h-4 text-sky-300" />
                {settings.email || 'info@itsolutionzonebpl.org'}
              </span>
              {settings.phone && (
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="w-4 h-4 text-sky-300" />
                  {settings.phone}
                </span>
              )}
              {settings.gstNumber && (
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-300" />
                  GSTIN: {settings.gstNumber}
                </span>
              )}
            </div>
          </div>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 bg-white text-primary font-semibold text-sm px-5 py-3 rounded-xl hover:bg-blue-50 transition-colors flex-shrink-0"
          >
            Connect With Sales
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
