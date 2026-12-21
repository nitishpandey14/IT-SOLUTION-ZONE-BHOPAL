import { memo } from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, Clock, ArrowUpRight, Shield } from 'lucide-react';
import { useSiteSettings } from '../context/SiteSettingsContext';

function Footer() {
  const { settings, categories } = useSiteSettings();
  const socialLinks = settings.socialLinks || {};
  const visibleCategories = Array.isArray(categories) ? categories.slice(0, 6) : [];

  return (
    <footer className="bg-navy text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Summary */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-accent text-white flex items-center justify-center font-display font-bold text-lg">
                IT
              </div>
              <div>
                <h3 className="text-white font-bold text-base leading-tight">
                  {settings.companyName || 'IT SOLUTION ZONE BHOPAL'}
                </h3>
                <span className="text-xs text-sky-300">Enterprise &amp; Gov IT Supply</span>
              </div>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed mb-5">
              {settings.footerDescription ||
                'Trusted IT products supplier, Government GeM procurement partner, and enterprise infrastructure service provider in Bhopal, Madhya Pradesh.'}
            </p>
            <div className="inline-flex items-center gap-2 text-xs text-sky-300 bg-white/5 border border-white/10 rounded-full px-3 py-1.5">
              <Shield className="w-3.5 h-3.5" />
              Authorized Multi-Brand OEM Partner
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
              Company
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/products" className="hover:text-white transition-colors">
                  Products Catalog
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-white transition-colors">
                  IT Services
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Contact &amp; Enquiry
                </Link>
              </li>
            </ul>
          </div>

          {/* Product Categories */}
          <div>
            <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
              Product Categories
            </h4>
            <ul className="space-y-2.5 text-sm">
              {visibleCategories.length > 0 ? (
                visibleCategories.map((category) => (
                  <li key={category._id || category.name}>
                    <Link
                      to={`/products?category=${encodeURIComponent(category.name)}`}
                      className="hover:text-white transition-colors"
                    >
                      {category.name}
                    </Link>
                  </li>
                ))
              ) : (
                <li>
                  <Link to="/products" className="hover:text-white transition-colors">
                    All IT Hardware
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {/* Contact Information */}
          <div>
            <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
              Contact Details
            </h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-sky-400 flex-shrink-0 mt-0.5" />
                <span>{settings.address || 'Bhopal, Madhya Pradesh, India'}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-sky-400 flex-shrink-0" />
                <a
                  href={`mailto:${settings.email || 'info@itsolutionzonebpl.org'}`}
                  className="hover:text-white transition-colors break-all"
                >
                  {settings.email || 'info@itsolutionzonebpl.org'}
                </a>
              </li>
              {settings.phone && (
                <li className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-sky-400 flex-shrink-0" />
                  <a
                    href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                    className="hover:text-white transition-colors"
                  >
                    {settings.phone}
                  </a>
                </li>
              )}
              {settings.workingHours && (
                <li className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-sky-400 flex-shrink-0" />
                  <span>{settings.workingHours}</span>
                </li>
              )}
            </ul>

            {(socialLinks.linkedin || socialLinks.facebook || socialLinks.twitter || socialLinks.instagram) && (
              <div className="flex flex-wrap gap-3 mt-5">
                {socialLinks.linkedin && (
                  <a
                    href={socialLinks.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded-md transition-colors"
                  >
                    LinkedIn <ArrowUpRight className="w-3 h-3" />
                  </a>
                )}
                {socialLinks.facebook && (
                  <a
                    href={socialLinks.facebook}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded-md transition-colors"
                  >
                    Facebook <ArrowUpRight className="w-3 h-3" />
                  </a>
                )}
                {socialLinks.instagram && (
                  <a
                    href={socialLinks.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded-md transition-colors"
                  >
                    Instagram <ArrowUpRight className="w-3 h-3" />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-slate-800 mt-12 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-400">
          <p>
            &copy; {new Date().getFullYear()} {settings.companyName || 'IT SOLUTION ZONE BHOPAL'}. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link to="/privacy-policy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms-and-conditions" className="hover:text-white transition-colors">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default memo(Footer);
