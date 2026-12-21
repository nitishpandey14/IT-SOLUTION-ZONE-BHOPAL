import { memo } from 'react';
import { Check, Building2 } from 'lucide-react';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { resolveSectionIcon } from '../utils/sectionIcons';

function IndustriesWeServe() {
  const { settings } = useSiteSettings();
  const section = settings.industriesSection || {};
  const sectors = (Array.isArray(section.cards) ? section.cards : [])
    .filter((item) => item.isActive !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  if (sectors.length === 0) {
    return null;
  }

  return (
    <section className="py-16 lg:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-accent">
            {section.sectionLabel || 'Sector Expertise'}
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-primary mt-2">
            {section.heading || 'Industries We Serve'}
          </h2>
          <p className="text-slate-600 mt-2">
            {section.description ||
              'Dedicated IT procurement and infrastructure execution across government, corporate, private, and institutional sectors in Bhopal & Madhya Pradesh.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {sectors.map((sector) => {
            const Icon = resolveSectionIcon(sector.icon, Building2);
            const highlights = Array.isArray(sector.features) ? sector.features : [];
            return (
              <div
                key={sector.id || sector.title}
                className="bg-slate-50/70 hover:bg-white border border-slate-200 hover:border-blue-300 rounded-2xl p-7 transition-all shadow-sm hover:shadow-card"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary text-white flex items-center justify-center flex-shrink-0 shadow-sm">
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-primary">{sector.title}</h3>
                    {sector.subtitle && (
                      <p className="text-xs font-semibold text-accent mt-0.5">{sector.subtitle}</p>
                    )}
                    <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                      {sector.description}
                    </p>
                    {highlights.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-4">
                        {highlights.map((item, idx) => (
                          <span
                            key={`${item}-${idx}`}
                            className="inline-flex items-center gap-1 text-xs font-medium bg-blue-50 text-primary border border-blue-100 px-2.5 py-1 rounded-full"
                          >
                            <Check className="w-3 h-3 text-accent" />
                            {item}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default memo(IndustriesWeServe);
