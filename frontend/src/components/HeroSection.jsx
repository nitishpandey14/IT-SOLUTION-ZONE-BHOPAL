import { memo, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Building2, ShieldCheck, Headphones } from 'lucide-react';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { resolveMediaUrl } from '../utils/api';

const FEATURE_ICONS = [Building2, CheckCircle2, Headphones, ShieldCheck];
const LOCAL_FALLBACK_HERO = '/images/hero-infrastructure.jpg';

function HeroAction({ to, className, children }) {
  const href = String(to || '/').trim();
  const isExternal =
    href.startsWith('http://') ||
    href.startsWith('https://') ||
    href.startsWith('mailto:') ||
    href.startsWith('tel:');

  if (isExternal) {
    const openNewTab = href.startsWith('http://') || href.startsWith('https://');
    return (
      <a
        href={href}
        target={openNewTab ? '_blank' : undefined}
        rel={openNewTab ? 'noopener noreferrer' : undefined}
        className={className}
      >
        {children}
      </a>
    );
  }

  return (
    <Link to={href} className={className}>
      {children}
    </Link>
  );
}

function HeroSection() {
  const { settings } = useSiteSettings();
  const [heroImgError, setHeroImgError] = useState(false);

  const stats =
    Array.isArray(settings.heroStats) && settings.heroStats.length === 3
      ? settings.heroStats
      : [
          { value: settings.statsYears || '14+', label: 'Years Experience' },
          { value: settings.statsClients || '500+', label: 'Active Clients' },
          { value: settings.statsProjects || '250+', label: 'Deployments' },
        ];

  const features =
    Array.isArray(settings.heroFeatures) && settings.heroFeatures.length === 4
      ? settings.heroFeatures
      : [
          'Gov & GeM Tenders',
          '100% Genuine OEM',
          'Dedicated AMC Support',
          'Bhopal & Pan-MP Delivery',
        ];

  const hasHeroImage = Boolean(settings.heroImage && settings.heroImage.trim());
  const rawResolvedHeroImage = hasHeroImage ? resolveMediaUrl(settings.heroImage, '') : '';
  const resolvedHeroImage = hasHeroImage
    ? !heroImgError && rawResolvedHeroImage
      ? rawResolvedHeroImage
      : LOCAL_FALLBACK_HERO
    : '';

  useEffect(() => {
    setHeroImgError(false);
  }, [rawResolvedHeroImage]);

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-navy via-primary to-secondary text-white">
      <div
        className="absolute inset-0 opacity-15 pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.35) 1px, transparent 0)',
          backgroundSize: '28px 28px',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6 animate-fade-up">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 backdrop-blur-sm text-sky-200 text-xs sm:text-sm font-medium px-4 py-1.5 rounded-full">
              <ShieldCheck className="w-4 h-4 text-sky-300 flex-shrink-0" />
              <span>
                {settings.heroBadge || 'GeM Registered • Authorized Enterprise IT Supplier in Bhopal'}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-[1.12] text-white">
              {settings.heroTitle || 'Enterprise IT Hardware, Networking & Infrastructure Solutions'}
            </h1>

            <p className="text-base sm:text-lg text-blue-100/90 leading-relaxed max-w-2xl">
              {settings.heroSubtitle ||
                'Trusted supplier for Government Departments, Corporate Enterprises, Educational Institutions, and Private Sector organizations across Bhopal and Madhya Pradesh.'}
            </p>

            <div className="flex flex-col sm:flex-row gap-4 pt-2">
              <HeroAction
                to={settings.heroCtaPrimaryLink || '/products'}
                className="inline-flex items-center justify-center gap-2 bg-white text-primary font-semibold px-6 py-3.5 rounded-xl hover:bg-blue-50 transition-all shadow-lg"
              >
                {settings.heroCtaPrimary || 'Explore Products'}
                <ArrowRight className="w-4 h-4" />
              </HeroAction>
              <HeroAction
                to={settings.heroCtaSecondaryLink || '/contact'}
                className="inline-flex items-center justify-center gap-2 border border-white/30 bg-white/10 hover:bg-white hover:text-primary text-white font-semibold px-6 py-3.5 rounded-xl backdrop-blur-sm transition-all"
              >
                {settings.heroCtaSecondary || 'Request a Quote'}
              </HeroAction>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-white/15 max-w-xl">
              {stats.map((stat, idx) => (
                <div key={idx}>
                  <p className="text-2xl sm:text-3xl font-bold text-white">{stat.value}</p>
                  <p className="text-xs sm:text-sm text-blue-200">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative rounded-2xl overflow-hidden border border-white/15 bg-white/5 shadow-2xl">
              {resolvedHeroImage ? (
                <img
                  src={resolvedHeroImage}
                  alt={settings.heroTitle || 'Enterprise IT Infrastructure Solutions by IT SOLUTION ZONE BHOPAL'}
                  width="960"
                  height="540"
                  decoding="async"
                  fetchPriority="high"
                  onError={() => {
                    if (resolvedHeroImage !== LOCAL_FALLBACK_HERO) {
                      setHeroImgError(true);
                    }
                  }}
                  className="w-full h-72 sm:h-96 object-cover"
                />
              ) : (
                <div className="p-8 bg-gradient-to-br from-secondary/80 to-navy/80 text-center space-y-2">
                  <ShieldCheck className="w-10 h-10 text-sky-300 mx-auto" />
                  <p className="text-sm font-bold text-white">
                    {settings.companyName || 'IT SOLUTION ZONE BHOPAL'}
                  </p>
                  <p className="text-xs text-blue-200">
                    Enterprise Hardware • Government Supply • AMC Support
                  </p>
                </div>
              )}

              <div className="p-5 bg-navy/85 backdrop-blur-md border-t border-white/10 grid grid-cols-2 gap-3 text-xs">
                {features.map((label, idx) => {
                  const Icon = FEATURE_ICONS[idx] || ShieldCheck;
                  const iconColor = idx % 2 === 0 ? 'text-sky-400' : 'text-emerald-400';
                  return (
                    <div key={idx} className="flex items-center gap-2 text-blue-100">
                      <Icon className={`w-4 h-4 ${iconColor} flex-shrink-0`} />
                      <span>{label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default memo(HeroSection);
