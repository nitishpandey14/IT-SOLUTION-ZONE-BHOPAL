import { Award, BadgeCheck } from 'lucide-react';
import HomepageCardsSectionManager from './HomepageCardsSectionManager';
import { WHY_CHOOSE_US_ICON_OPTIONS } from '../../utils/sectionIcons';

const DEFAULT_WHY_CHOOSE_US_SECTION = {
  sectionLabel: 'The IT Solution Zone Advantage',
  heading: 'Why Organizations Choose Us',
  description:
    'Built on technical reliability, transparent procurement, and responsive post-sales engineering.',
  cards: [
    {
      id: 'genuine-oem-hardware',
      title: '100% Genuine OEM Hardware',
      description:
        'Direct sourcing from certified HP, Dell, LG, Syrotech, PeopleLink, and ProDot channels with verifiable serial numbers and factory warranty.',
      icon: 'badge-check',
      order: 1,
      isActive: true,
    },
    {
      id: 'gem-tender-ready',
      title: 'GeM & Government Tender Ready',
      description:
        'Experienced with GeM bidding, Manufacturer Authorization Forms (MAF), GST compliance, and institutional procurement workflows.',
      icon: 'file-check',
      order: 2,
      isActive: true,
    },
    {
      id: 'certified-engineering-team',
      title: 'Certified Engineering Team',
      description:
        'Skilled field engineers for rack server deployment, fiber networking, structured cabling, and commercial display installation.',
      icon: 'users',
      order: 3,
      isActive: true,
    },
    {
      id: 'fast-bhopal-mp-dispatch',
      title: 'Fast Bhopal & MP Dispatch',
      description:
        'Local Bhopal presence ensures rapid hardware delivery, pre-dispatch verification, and zero logistical guesswork.',
      icon: 'truck',
      order: 4,
      isActive: true,
    },
    {
      id: 'proactive-amc-sla-support',
      title: 'Proactive AMC & SLA Support',
      description:
        'Scheduled preventive maintenance and fast fault resolution so your critical systems remain online.',
      icon: 'clock',
      order: 5,
      isActive: true,
    },
    {
      id: 'transparent-b2b-pricing',
      title: 'Transparent B2B Pricing',
      description:
        'Competitive volume pricing, clean GST invoices, and honest technical recommendations tailored to your exact workload.',
      icon: 'shield-alert',
      order: 6,
      isActive: true,
    },
  ],
};

const WHY_CHOOSE_US_CONFIG = {
  title: 'Why Choose Us',
  subtitle: 'Manage advantage cards, section header copy, icons, display order, and draft/publish status.',
  icon: Award,
  actionKey: 'whyChooseUsAction',
  sectionField: 'whyChooseUsSection',
  draftField: 'whyChooseUsDraft',
  publishedAtField: 'whyChooseUsPublishedAt',
  defaultSection: DEFAULT_WHY_CHOOSE_US_SECTION,
  iconOptions: WHY_CHOOSE_US_ICON_OPTIONS,
  defaultIcon: 'badge-check',
  fallbackIcon: BadgeCheck,
  hasSubtitle: false,
  hasFeatures: false,
  cardNoun: 'Feature Card',
};

export default function WhyChooseUsManager() {
  return <HomepageCardsSectionManager config={WHY_CHOOSE_US_CONFIG} />;
}
