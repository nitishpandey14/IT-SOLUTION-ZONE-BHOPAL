import { memo } from 'react';
import { BadgeCheck } from 'lucide-react';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { resolveSectionIcon } from '../utils/sectionIcons';

function WhyChooseUs() {
  const { settings } = useSiteSettings();
  const section = settings.whyChooseUsSection || {};
  const reasons = (Array.isArray(section.cards) ? section.cards : [])
    .filter((item) => item.isActive !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  if (reasons.length === 0) {
    return null;
  }

  return (
    <section className="py-16 lg:py-20 bg-slate-50 border-t border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-accent">
            {section.sectionLabel || 'The IT Solution Zone Advantage'}
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-primary mt-2">
            {section.heading || 'Why Organizations Choose Us'}
          </h2>
          <p className="text-slate-600 mt-2">
            {section.description ||
              'Built on technical reliability, transparent procurement, and responsive post-sales engineering.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reasons.map((item) => {
            const Icon = resolveSectionIcon(item.icon, BadgeCheck);
            return (
              <div
                key={item.id || item.title}
                className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm hover:shadow-card transition-all"
              >
                <div className="w-11 h-11 rounded-xl bg-blue-50 text-accent flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-primary mb-2">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default memo(WhyChooseUs);
