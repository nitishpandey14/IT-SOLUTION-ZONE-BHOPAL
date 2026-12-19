import {
  Landmark,
  Building2,
  Briefcase,
  GraduationCap,
  HeartPulse,
  Factory,
  ShoppingBag,
  Server,
  ShieldCheck,
  Globe,
  Cpu,
  Hotel,
  BadgeCheck,
  FileCheck2,
  Users,
  Truck,
  Clock,
  ShieldAlert,
  Award,
  Headphones,
  Wrench,
  Layers,
  Zap,
} from 'lucide-react';

export const INDUSTRY_ICON_OPTIONS = [
  { key: 'landmark', label: 'Government / PSU', Icon: Landmark },
  { key: 'building2', label: 'Corporate / Office', Icon: Building2 },
  { key: 'briefcase', label: 'Private / SME', Icon: Briefcase },
  { key: 'graduation-cap', label: 'Education / Campus', Icon: GraduationCap },
  { key: 'heart-pulse', label: 'Healthcare', Icon: HeartPulse },
  { key: 'factory', label: 'Manufacturing', Icon: Factory },
  { key: 'shopping-bag', label: 'Retail / Commerce', Icon: ShoppingBag },
  { key: 'server', label: 'Data Center / IT', Icon: Server },
  { key: 'shield-check', label: 'Security / Compliance', Icon: ShieldCheck },
  { key: 'globe', label: 'Regional / Pan-MP', Icon: Globe },
  { key: 'cpu', label: 'R&D / Tech Parks', Icon: Cpu },
  { key: 'hotel', label: 'Hospitality', Icon: Hotel },
];

export const WHY_CHOOSE_US_ICON_OPTIONS = [
  { key: 'badge-check', label: 'Genuine OEM', Icon: BadgeCheck },
  { key: 'file-check', label: 'GeM / Tender', Icon: FileCheck2 },
  { key: 'users', label: 'Certified Team', Icon: Users },
  { key: 'truck', label: 'Fast Dispatch', Icon: Truck },
  { key: 'clock', label: 'AMC & SLA', Icon: Clock },
  { key: 'shield-alert', label: 'Transparent Price', Icon: ShieldAlert },
  { key: 'shield-check', label: 'Trusted Security', Icon: ShieldCheck },
  { key: 'award', label: 'Quality Assured', Icon: Award },
  { key: 'headphones', label: 'Dedicated Support', Icon: Headphones },
  { key: 'wrench', label: 'Field Engineering', Icon: Wrench },
  { key: 'layers', label: 'Full Stack IT', Icon: Layers },
  { key: 'zap', label: 'Rapid Execution', Icon: Zap },
];

const ALL_ICON_MAP = [...INDUSTRY_ICON_OPTIONS, ...WHY_CHOOSE_US_ICON_OPTIONS].reduce(
  (acc, item) => {
    acc[item.key] = item.Icon;
    return acc;
  },
  {}
);

export function resolveSectionIcon(iconKey, fallback = Building2) {
  const key = String(iconKey || '').trim().toLowerCase();
  return ALL_ICON_MAP[key] || fallback;
}
