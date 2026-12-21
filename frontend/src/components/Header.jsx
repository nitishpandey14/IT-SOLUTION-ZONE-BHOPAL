import { memo, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Phone, Mail, MapPin, ArrowRight, ShieldCheck } from 'lucide-react';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { resolveMediaUrl } from '../utils/api';

const LOCAL_FALLBACK_LOGO = '/images/company-logo.png';

const TOP_BAR_THEME_CLASSES = {
  primary: 'bg-primary text-blue-100',
  secondary: 'bg-secondary text-blue-100',
  navy: 'bg-navy text-blue-100',
  accent: 'bg-accent text-white',
};

const HEADER_BG_CLASSES = {
  'glass-white': 'bg-white/95 backdrop-blur-md border-b border-slate-200',
  'solid-white': 'bg-white border-b border-slate-200',
  'soft-slate': 'bg-slate-50/95 backdrop-blur-md border-b border-slate-200',
};

function isExternalHref(url) {
  const href = String(url || '').trim();
  return (
    href.startsWith('http://') ||
    href.startsWith('https://') ||
    href.startsWith('mailto:') ||
    href.startsWith('tel:')
  );
}

function HeaderNavAction({ to, className, onClick, children }) {
  const href = String(to || '/').trim() || '/';
  if (isExternalHref(href)) {
    const openNewTab = href.startsWith('http://') || href.startsWith('https://');
    return (
      <a
        href={href}
        target={openNewTab ? '_blank' : undefined}
        rel={openNewTab ? 'noopener noreferrer' : undefined}
        onClick={onClick}
        className={className}
      >
        {children}
      </a>
    );
  }
  return (
    <Link to={href} onClick={onClick} className={className}>
      {children}
    </Link>
  );
}

function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const [fallbackError, setFallbackError] = useState(false);
  const location = useLocation();
  const { settings, loading } = useSiteSettings();

  const header = settings.headerSection || {};
  const navigation = (Array.isArray(header.navLinks) ? header.navLinks : [])
    .filter((item) => item.isActive !== false && item.label && item.url)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  const topBarBg = TOP_BAR_THEME_CLASSES[header.topBarTheme] || TOP_BAR_THEME_CLASSES.primary;
  const headerBg = HEADER_BG_CLASSES[header.headerBackground] || HEADER_BG_CLASSES['glass-white'];
  const stickyClass = header.stickyHeader !== false ? 'sticky top-0 z-50' : 'relative z-50';

  const locationText = header.locationText ?? settings.address ?? 'Bhopal, Madhya Pradesh, India';
  const contactEmail = header.contactEmail ?? settings.email ?? 'info@itsolutionzonebpl.org';
  const announcementText = header.announcementText ?? 'GeM & Corporate IT Supply Partner';
  const companyName = header.companyName || settings.companyName || 'IT SOLUTION ZONE BHOPAL';
  const resolvedLogoSrc = header.logoUrl?.trim() ? resolveMediaUrl(header.logoUrl, '') : '';
  const logoDisabledByAdmin = !loading && header.showLogo === false;
  const activeLogoSrc = !logoDisabledByAdmin
    ? resolvedLogoSrc && !logoError
      ? resolvedLogoSrc
      : !fallbackError
        ? LOCAL_FALLBACK_LOGO
        : ''
    : '';

  useEffect(() => {
    setLogoError(false);
  }, [resolvedLogoSrc]);

  const showTopLocation = header.showLocation !== false && Boolean(locationText);
  const showTopEmail = header.showEmail !== false && Boolean(contactEmail);
  const showTopAnnouncement = header.showAnnouncement !== false && Boolean(announcementText);
  const showTopPhone = header.showPhone !== false && Boolean(settings.phone);
  const hasVisibleTopBarContent =
    showTopLocation || showTopEmail || showTopAnnouncement || showTopPhone;

  const isAccentTheme = header.topBarTheme === 'accent';
  const topIconClass = isAccentTheme ? 'w-3.5 h-3.5 text-blue-100' : 'w-3.5 h-3.5 text-sky-300';

  const isActive = (href) => {
    if (!href || isExternalHref(href)) return false;
    if (href === '/') return location.pathname === '/';
    return location.pathname.startsWith(href);
  };

  return (
    <header className={`${stickyClass} ${headerBg}`}>
      {/* Top Corporate Utility Bar */}
      {header.showTopBar !== false && hasVisibleTopBarContent && (
        <div className={`${topBarBg} text-xs py-2 hidden sm:block`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap justify-between items-center gap-2">
            <div className="flex items-center gap-5">
              {showTopLocation && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className={topIconClass} />
                  {locationText}
                </span>
              )}
              {showTopEmail && (
                <a
                  href={`mailto:${contactEmail}`}
                  className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
                >
                  <Mail className={topIconClass} />
                  {contactEmail}
                </a>
              )}
            </div>
            <div className="flex items-center gap-4">
              {showTopAnnouncement && (
                <span
                  className={`inline-flex items-center gap-1.5 font-medium ${
                    isAccentTheme ? 'text-white' : 'text-sky-200'
                  }`}
                >
                  <ShieldCheck className={topIconClass} />
                  {announcementText}
                </span>
              )}
              {showTopPhone && (
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-sky-200 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
                  {settings.phone}
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            aria-label={companyName}
            className="inline-flex items-center flex-shrink-0 focus:outline-none"
          >
            {activeLogoSrc ? (
              <img
                src={activeLogoSrc}
                alt={companyName}
                width="180"
                height="48"
                decoding="sync"
                fetchPriority="high"
                onError={() => {
                  if (activeLogoSrc === resolvedLogoSrc && resolvedLogoSrc) {
                    setLogoError(true);
                  } else {
                    setFallbackError(true);
                  }
                }}
                className="h-10 sm:h-11 md:h-12 w-auto max-w-[65vw] sm:max-w-[240px] object-contain block"
              />
            ) : (
              <span className="font-display font-bold text-base sm:text-lg text-primary leading-tight">
                {companyName}
              </span>
            )}
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            {navigation.map((item) => (
              <HeaderNavAction
                key={item.id || item.label}
                to={item.url}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  isActive(item.url)
                    ? 'bg-blue-50 text-primary font-semibold'
                    : 'text-slate-600 hover:text-primary hover:bg-slate-50'
                }`}
              >
                {item.label}
              </HeaderNavAction>
            ))}
          </nav>

          {header.showCta !== false && (
            <div className="hidden lg:flex items-center gap-3">
              <HeaderNavAction
                to={header.ctaLink || '/contact'}
                className="inline-flex items-center gap-2 bg-primary hover:bg-secondary text-white text-sm font-semibold px-5 py-2.5 rounded-lg shadow-sm transition-all"
              >
                {header.ctaText || 'Get Quote'}
                <ArrowRight className="w-4 h-4" />
              </HeaderNavAction>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2 shadow-lg">
          {navigation.map((item) => (
            <HeaderNavAction
              key={item.id || item.label}
              to={item.url}
              onClick={() => setMobileOpen(false)}
              className={`block px-4 py-2.5 rounded-lg text-sm font-medium ${
                isActive(item.url)
                  ? 'bg-blue-50 text-primary font-semibold'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              {item.label}
            </HeaderNavAction>
          ))}
          <div className="pt-3 border-t border-slate-100 space-y-2">
            {showTopPhone && (
              <a
                href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-primary"
              >
                <Phone className="w-4 h-4" />
                {settings.phone}
              </a>
            )}
            {showTopEmail && (
              <a
                href={`mailto:${contactEmail}`}
                className="flex items-center gap-2 px-4 py-2 text-sm text-slate-600"
              >
                <Mail className="w-4 h-4" />
                {contactEmail}
              </a>
            )}
            {header.showCta !== false && (
              <HeaderNavAction
                to={header.ctaLink || '/contact'}
                onClick={() => setMobileOpen(false)}
                className="block w-full text-center bg-primary text-white font-semibold py-2.5 rounded-lg text-sm"
              >
                {header.ctaText || 'Get Quote'}
              </HeaderNavAction>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default memo(Header);
