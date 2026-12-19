import { Building2 } from 'lucide-react';
import HomepageCardsSectionManager from './HomepageCardsSectionManager';
import { INDUSTRY_ICON_OPTIONS } from '../../utils/sectionIcons';

const DEFAULT_INDUSTRIES_SECTION = {
  sectionLabel: 'Sector Expertise',
  heading: 'Industries We Serve',
  description:
    'Dedicated IT procurement and infrastructure execution across government, corporate, private, and institutional sectors in Bhopal & Madhya Pradesh.',
  cards: [
    {
      id: 'gov-gem-procurement',
      title: 'Government Supply & GeM Procurement',
      subtitle: 'State & Central Departments, PSUs, Smart City & Municipal Bodies',
      description:
        'Compliant tender participation, OEM authorization letters (MAF), GeM direct/bid fulfillment, and transparent billing across Madhya Pradesh.',
      features: ['GeM Portal Compliance', 'OEM MAF Documentation', 'Bulk Tender Execution'],
      icon: 'landmark',
      order: 1,
      isActive: true,
    },
    {
      id: 'corporate-enterprise',
      title: 'Corporate & Enterprise Supply',
      subtitle: 'Offices, Manufacturing Units, Banks & Multinational Branches',
      description:
        'Standardized laptop/desktop fleets, rack servers, managed networking, and boardroom AV conferencing engineered for uptime.',
      features: ['Fleet Standardization', 'GST Input Billing', 'Priority On-Site SLA'],
      icon: 'building2',
      order: 2,
      isActive: true,
    },
    {
      id: 'private-sector-sme',
      title: 'Private Sector & SMEs',
      subtitle: 'Growing Businesses, Healthcare Clinics, Retail & Hospitality',
      description:
        'Cost-effective IT hardware bundles, reliable backup printers, Wi-Fi networks, and proactive AMC support tailored to SMB budgets.',
      features: ['Scalable Infrastructure', 'Fast Local Dispatch', 'Annual Maintenance'],
      icon: 'briefcase',
      order: 3,
      isActive: true,
    },
    {
      id: 'education-institutions',
      title: 'Education & Institutions',
      subtitle: 'Universities, Engineering Colleges, Schools & Training Labs',
      description:
        'Computer lab turnkeys, interactive smart displays, campus Wi-Fi, high-volume printing, and institutional video conferencing.',
      features: ['Smart Classroom Displays', 'Computer Lab Turnkey', 'Campus Networking'],
      icon: 'graduation-cap',
      order: 4,
      isActive: true,
    },
  ],
};

const INDUSTRIES_CONFIG = {
  title: 'Industries We Serve',
  subtitle: 'Manage sector cards, subtitles, feature tags, icons, display order, and draft/publish status.',
  icon: Building2,
  actionKey: 'industriesAction',
  sectionField: 'industriesSection',
  draftField: 'industriesDraft',
  publishedAtField: 'industriesPublishedAt',
  defaultSection: DEFAULT_INDUSTRIES_SECTION,
  iconOptions: INDUSTRY_ICON_OPTIONS,
  defaultIcon: 'building2',
  fallbackIcon: Building2,
  hasSubtitle: true,
  hasFeatures: true,
  cardNoun: 'Industry',
};

export default function IndustriesManager() {
  return <HomepageCardsSectionManager config={INDUSTRIES_CONFIG} />;
}
