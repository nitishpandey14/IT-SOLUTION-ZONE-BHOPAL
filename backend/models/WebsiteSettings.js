const mongoose = require('mongoose');

const DEFAULT_HERO_STATS = [
  { value: '14+', label: 'Years Experience' },
  { value: '500+', label: 'Active Clients' },
  { value: '250+', label: 'Deployments' },
];

const DEFAULT_HERO_FEATURES = [
  'Gov & GeM Tenders',
  '100% Genuine OEM',
  'Dedicated AMC Support',
  'Bhopal & Pan-MP Delivery',
];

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

const DEFAULT_HEADER_SECTION = {
  showTopBar: true,
  locationText: 'Bhopal, Madhya Pradesh, India',
  showLocation: true,
  contactEmail: 'info@itsolutionzonebpl.org',
  showEmail: true,
  announcementText: 'GeM & Corporate IT Supply Partner',
  showAnnouncement: true,
  showPhone: true,
  topBarTheme: 'primary',
  logoUrl: '',
  showLogo: true,
  companyName: 'IT SOLUTION ZONE BHOPAL',
  tagline: 'Bhopal, Madhya Pradesh',
  showTagline: true,
  headerBackground: 'glass-white',
  stickyHeader: true,
  navLinks: [
    { id: 'nav-home', label: 'Home', url: '/', order: 1, isActive: true },
    { id: 'nav-products', label: 'Products', url: '/products', order: 2, isActive: true },
    { id: 'nav-services', label: 'Services', url: '/services', order: 3, isActive: true },
    { id: 'nav-about', label: 'About Us', url: '/about', order: 4, isActive: true },
    { id: 'nav-contact', label: 'Contact Us', url: '/contact', order: 5, isActive: true },
  ],
  ctaText: 'Get Quote',
  ctaLink: '/contact',
  showCta: true,
};

function cloneHeaderDefault() {
  return {
    ...DEFAULT_HEADER_SECTION,
    navLinks: DEFAULT_HEADER_SECTION.navLinks.map((link) => ({ ...link })),
  };
}

function cloneIndustriesDefault() {
  return {
    sectionLabel: DEFAULT_INDUSTRIES_SECTION.sectionLabel,
    heading: DEFAULT_INDUSTRIES_SECTION.heading,
    description: DEFAULT_INDUSTRIES_SECTION.description,
    cards: DEFAULT_INDUSTRIES_SECTION.cards.map((c) => ({
      ...c,
      features: [...c.features],
    })),
  };
}

function cloneWhyChooseUsDefault() {
  return {
    sectionLabel: DEFAULT_WHY_CHOOSE_US_SECTION.sectionLabel,
    heading: DEFAULT_WHY_CHOOSE_US_SECTION.heading,
    description: DEFAULT_WHY_CHOOSE_US_SECTION.description,
    cards: DEFAULT_WHY_CHOOSE_US_SECTION.cards.map((c) => ({ ...c })),
  };
}

const industryCardSchema = new mongoose.Schema(
  {
    id: { type: String, trim: true, required: true },
    title: { type: String, trim: true, default: '' },
    subtitle: { type: String, trim: true, default: '' },
    description: { type: String, trim: true, default: '' },
    features: { type: [String], default: [] },
    icon: { type: String, trim: true, default: 'building2' },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { _id: false }
);

const industriesSectionSchema = new mongoose.Schema(
  {
    sectionLabel: { type: String, trim: true, default: DEFAULT_INDUSTRIES_SECTION.sectionLabel },
    heading: { type: String, trim: true, default: DEFAULT_INDUSTRIES_SECTION.heading },
    description: { type: String, trim: true, default: DEFAULT_INDUSTRIES_SECTION.description },
    cards: {
      type: [industryCardSchema],
      default: () => cloneIndustriesDefault().cards,
    },
  },
  { _id: false }
);

const industriesDraftSchema = new mongoose.Schema(
  {
    hasUnpublishedChanges: { type: Boolean, default: false },
    updatedAt: { type: Date, default: null },
    sectionLabel: { type: String, trim: true, default: DEFAULT_INDUSTRIES_SECTION.sectionLabel },
    heading: { type: String, trim: true, default: DEFAULT_INDUSTRIES_SECTION.heading },
    description: { type: String, trim: true, default: DEFAULT_INDUSTRIES_SECTION.description },
    cards: {
      type: [industryCardSchema],
      default: () => cloneIndustriesDefault().cards,
    },
  },
  { _id: false }
);

const whyChooseUsCardSchema = new mongoose.Schema(
  {
    id: { type: String, trim: true, required: true },
    title: { type: String, trim: true, default: '' },
    description: { type: String, trim: true, default: '' },
    icon: { type: String, trim: true, default: 'badge-check' },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { _id: false }
);

const whyChooseUsSectionSchema = new mongoose.Schema(
  {
    sectionLabel: { type: String, trim: true, default: DEFAULT_WHY_CHOOSE_US_SECTION.sectionLabel },
    heading: { type: String, trim: true, default: DEFAULT_WHY_CHOOSE_US_SECTION.heading },
    description: { type: String, trim: true, default: DEFAULT_WHY_CHOOSE_US_SECTION.description },
    cards: {
      type: [whyChooseUsCardSchema],
      default: () => cloneWhyChooseUsDefault().cards,
    },
  },
  { _id: false }
);

const whyChooseUsDraftSchema = new mongoose.Schema(
  {
    hasUnpublishedChanges: { type: Boolean, default: false },
    updatedAt: { type: Date, default: null },
    sectionLabel: { type: String, trim: true, default: DEFAULT_WHY_CHOOSE_US_SECTION.sectionLabel },
    heading: { type: String, trim: true, default: DEFAULT_WHY_CHOOSE_US_SECTION.heading },
    description: { type: String, trim: true, default: DEFAULT_WHY_CHOOSE_US_SECTION.description },
    cards: {
      type: [whyChooseUsCardSchema],
      default: () => cloneWhyChooseUsDefault().cards,
    },
  },
  { _id: false }
);

const headerNavLinkSchema = new mongoose.Schema(
  {
    id: { type: String, trim: true, required: true },
    label: { type: String, trim: true, default: '' },
    url: { type: String, trim: true, default: '/' },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { _id: false }
);

const headerFieldsDefinition = {
  showTopBar: { type: Boolean, default: true },
  locationText: { type: String, trim: true, default: DEFAULT_HEADER_SECTION.locationText },
  showLocation: { type: Boolean, default: true },
  contactEmail: { type: String, trim: true, default: DEFAULT_HEADER_SECTION.contactEmail },
  showEmail: { type: Boolean, default: true },
  announcementText: { type: String, trim: true, default: DEFAULT_HEADER_SECTION.announcementText },
  showAnnouncement: { type: Boolean, default: true },
  showPhone: { type: Boolean, default: true },
  topBarTheme: {
    type: String,
    enum: ['primary', 'secondary', 'navy', 'accent'],
    default: 'primary',
  },
  logoUrl: { type: String, trim: true, default: '' },
  showLogo: { type: Boolean, default: true },
  companyName: { type: String, trim: true, default: DEFAULT_HEADER_SECTION.companyName },
  tagline: { type: String, trim: true, default: DEFAULT_HEADER_SECTION.tagline },
  showTagline: { type: Boolean, default: true },
  headerBackground: {
    type: String,
    enum: ['glass-white', 'solid-white', 'soft-slate'],
    default: 'glass-white',
  },
  stickyHeader: { type: Boolean, default: true },
  navLinks: {
    type: [headerNavLinkSchema],
    default: () => cloneHeaderDefault().navLinks,
  },
  ctaText: { type: String, trim: true, default: DEFAULT_HEADER_SECTION.ctaText },
  ctaLink: { type: String, trim: true, default: DEFAULT_HEADER_SECTION.ctaLink },
  showCta: { type: Boolean, default: true },
};

const headerSectionSchema = new mongoose.Schema(headerFieldsDefinition, { _id: false });

const headerDraftSchema = new mongoose.Schema(
  {
    hasUnpublishedChanges: { type: Boolean, default: false },
    updatedAt: { type: Date, default: null },
    ...headerFieldsDefinition,
  },
  { _id: false }
);

const heroStatSchema = new mongoose.Schema(
  {
    value: { type: String, trim: true, default: '' },
    label: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const heroDraftSchema = new mongoose.Schema(
  {
    hasUnpublishedChanges: { type: Boolean, default: false },
    updatedAt: { type: Date, default: null },
    heroBadge: { type: String, trim: true, default: '' },
    heroTitle: { type: String, trim: true, default: '' },
    heroSubtitle: { type: String, trim: true, default: '' },
    heroCtaPrimary: { type: String, trim: true, default: '' },
    heroCtaPrimaryLink: { type: String, trim: true, default: '' },
    heroCtaSecondary: { type: String, trim: true, default: '' },
    heroCtaSecondaryLink: { type: String, trim: true, default: '' },
    heroImage: { type: String, trim: true, default: '' },
    heroStats: { type: [heroStatSchema], default: () => DEFAULT_HERO_STATS.map((s) => ({ ...s })) },
    heroFeatures: { type: [String], default: () => [...DEFAULT_HERO_FEATURES] },
  },
  { _id: false }
);

const websiteSettingsSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      default: 'IT SOLUTION ZONE BHOPAL',
      trim: true,
    },
    tagline: {
      type: String,
      default: 'Enterprise IT Products, Infrastructure & Government Supply Partner',
      trim: true,
    },
    email: {
      type: String,
      default: 'info@itsolutionzonebpl.org',
      trim: true,
    },
    supportEmail: {
      type: String,
      default: 'info@itsolutionzonebpl.org',
      trim: true,
    },
    phone: {
      type: String,
      default: '',
      trim: true,
    },
    alternatePhone: {
      type: String,
      default: '',
      trim: true,
    },
    address: {
      type: String,
      default: 'Bhopal, Madhya Pradesh, India',
      trim: true,
    },
    city: {
      type: String,
      default: 'Bhopal',
      trim: true,
    },
    state: {
      type: String,
      default: 'Madhya Pradesh',
      trim: true,
    },
    pincode: {
      type: String,
      default: '',
      trim: true,
    },
    workingHours: {
      type: String,
      default: 'Mon - Sat: 10:00 AM - 7:00 PM',
      trim: true,
    },
    gstNumber: {
      type: String,
      default: '',
      trim: true,
    },
    gemSellerId: {
      type: String,
      default: '',
      trim: true,
    },
    whatsappNumber: {
      type: String,
      default: '',
      trim: true,
    },
    whatsappEnabled: {
      type: Boolean,
      default: false,
    },
    whatsappMessage: {
      type: String,
      default: 'Hello IT SOLUTION ZONE BHOPAL, I would like to enquire about your IT products and services.',
      trim: true,
    },
    heroBadge: {
      type: String,
      default: 'GeM Registered • Authorized Enterprise IT Supplier in Bhopal',
      trim: true,
    },
    heroTitle: {
      type: String,
      default: 'Enterprise IT Hardware, Networking & Infrastructure Solutions',
      trim: true,
    },
    heroSubtitle: {
      type: String,
      default:
        'Trusted supplier for Government Departments, Corporate Enterprises, Educational Institutions, and Private Sector organizations across Bhopal and Madhya Pradesh.',
      trim: true,
    },
    heroCtaPrimary: {
      type: String,
      default: 'Explore Products',
      trim: true,
    },
    heroCtaPrimaryLink: {
      type: String,
      default: '/products',
      trim: true,
    },
    heroCtaSecondary: {
      type: String,
      default: 'Request a Quote',
      trim: true,
    },
    heroCtaSecondaryLink: {
      type: String,
      default: '/contact',
      trim: true,
    },
    heroImage: {
      type: String,
      default: '/images/hero-infrastructure.jpg',
      trim: true,
    },
    heroStats: {
      type: [heroStatSchema],
      default: () => DEFAULT_HERO_STATS.map((s) => ({ ...s })),
    },
    heroFeatures: {
      type: [String],
      default: () => [...DEFAULT_HERO_FEATURES],
    },
    heroStatus: {
      type: String,
      enum: ['draft', 'published'],
      default: 'published',
    },
    heroPublishedAt: {
      type: Date,
      default: Date.now,
    },
    heroDraft: {
      type: heroDraftSchema,
      default: () => ({ hasUnpublishedChanges: false }),
    },
    categoriesSeeded: {
      type: Boolean,
      default: false,
    },
    partnersSeeded: {
      type: Boolean,
      default: false,
    },
    servicesSeeded: {
      type: Boolean,
      default: false,
    },
    industriesSeeded: {
      type: Boolean,
      default: false,
    },
    whyChooseUsSeeded: {
      type: Boolean,
      default: false,
    },
    headerSeeded: {
      type: Boolean,
      default: false,
    },
    headerSection: {
      type: headerSectionSchema,
      default: () => cloneHeaderDefault(),
    },
    headerStatus: {
      type: String,
      enum: ['draft', 'published'],
      default: 'published',
    },
    headerPublishedAt: {
      type: Date,
      default: Date.now,
    },
    headerDraft: {
      type: headerDraftSchema,
      default: () => ({ hasUnpublishedChanges: false, ...cloneHeaderDefault() }),
    },
    industriesSection: {
      type: industriesSectionSchema,
      default: () => cloneIndustriesDefault(),
    },
    industriesStatus: {
      type: String,
      enum: ['draft', 'published'],
      default: 'published',
    },
    industriesPublishedAt: {
      type: Date,
      default: Date.now,
    },
    industriesDraft: {
      type: industriesDraftSchema,
      default: () => ({ hasUnpublishedChanges: false, ...cloneIndustriesDefault() }),
    },
    whyChooseUsSection: {
      type: whyChooseUsSectionSchema,
      default: () => cloneWhyChooseUsDefault(),
    },
    whyChooseUsStatus: {
      type: String,
      enum: ['draft', 'published'],
      default: 'published',
    },
    whyChooseUsPublishedAt: {
      type: Date,
      default: Date.now,
    },
    whyChooseUsDraft: {
      type: whyChooseUsDraftSchema,
      default: () => ({ hasUnpublishedChanges: false, ...cloneWhyChooseUsDefault() }),
    },
    aboutTitle: {
      type: String,
      default: 'Trusted IT Hardware & Infrastructure Partner in Bhopal',
      trim: true,
    },
    aboutDescription: {
      type: String,
      default:
        'IT SOLUTION ZONE BHOPAL delivers certified IT hardware, enterprise servers, structured networking, commercial display solutions, and dependable AMC maintenance services to government, corporate, and private sector clients.',
      trim: true,
    },
    mission: {
      type: String,
      default:
        'To empower government bodies, businesses, and institutions across Madhya Pradesh with genuine OEM hardware, transparent procurement, and responsive technical support.',
      trim: true,
    },
    vision: {
      type: String,
      default:
        'To be Central India’s most reliable end-to-end IT infrastructure supply and lifecycle service partner.',
      trim: true,
    },
    statsYears: {
      type: String,
      default: '14+',
      trim: true,
    },
    statsClients: {
      type: String,
      default: '500+',
      trim: true,
    },
    statsProjects: {
      type: String,
      default: '250+',
      trim: true,
    },
    statsPartners: {
      type: String,
      default: '6+',
      trim: true,
    },
    footerDescription: {
      type: String,
      default:
        'Authorized IT products supplier, Government GeM procurement partner, and enterprise infrastructure service provider in Bhopal, Madhya Pradesh.',
      trim: true,
    },
    seoTitle: {
      type: String,
      default: 'IT SOLUTION ZONE BHOPAL | Enterprise IT Products & Solutions',
      trim: true,
    },
    seoDescription: {
      type: String,
      default:
        'Enterprise IT hardware supplier, Government GeM supply, servers, networking, printers, displays, and AMC services in Bhopal, Madhya Pradesh.',
      trim: true,
    },
    socialLinks: {
      linkedin: { type: String, default: '' },
      facebook: { type: String, default: '' },
      twitter: { type: String, default: '' },
      instagram: { type: String, default: '' },
    },
  },
  {
    timestamps: true,
  }
);

websiteSettingsSchema.statics.DEFAULT_HERO_STATS = DEFAULT_HERO_STATS;
websiteSettingsSchema.statics.DEFAULT_HERO_FEATURES = DEFAULT_HERO_FEATURES;
websiteSettingsSchema.statics.DEFAULT_INDUSTRIES_SECTION = DEFAULT_INDUSTRIES_SECTION;
websiteSettingsSchema.statics.DEFAULT_WHY_CHOOSE_US_SECTION = DEFAULT_WHY_CHOOSE_US_SECTION;
websiteSettingsSchema.statics.DEFAULT_HEADER_SECTION = DEFAULT_HEADER_SECTION;

module.exports = mongoose.model('WebsiteSettings', websiteSettingsSchema);
