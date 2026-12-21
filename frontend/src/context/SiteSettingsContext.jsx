import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import apiClient from '../utils/api';
import { readCachedSnapshot, revalidateCachedResource } from '../utils/publicCache';

const DEFAULT_SETTINGS = {
  companyName: 'IT SOLUTION ZONE BHOPAL',
  tagline: 'Enterprise IT Products, Infrastructure & Government Supply Partner',
  email: 'info@itsolutionzonebpl.org',
  supportEmail: 'info@itsolutionzonebpl.org',
  phone: '',
  alternatePhone: '',
  address: 'Bhopal, Madhya Pradesh, India',
  city: 'Bhopal',
  state: 'Madhya Pradesh',
  pincode: '',
  workingHours: 'Mon - Sat: 10:00 AM - 7:00 PM',
  gstNumber: '',
  gemSellerId: '',
  whatsappNumber: '',
  whatsappEnabled: false,
  whatsappMessage:
    'Hello IT SOLUTION ZONE BHOPAL, I would like to enquire about your IT products and services.',
  heroBadge: 'GeM Registered • Authorized Enterprise IT Supplier in Bhopal',
  heroTitle: 'Enterprise IT Hardware, Networking & Infrastructure Solutions',
  heroSubtitle:
    'Trusted supplier for Government Departments, Corporate Enterprises, Educational Institutions, and Private Sector organizations across Bhopal and Madhya Pradesh.',
  heroCtaPrimary: 'Explore Products',
  heroCtaPrimaryLink: '/products',
  heroCtaSecondary: 'Request a Quote',
  heroCtaSecondaryLink: '/contact',
  heroImage: '/images/hero-infrastructure.jpg',
  heroStats: [
    { value: '14+', label: 'Years Experience' },
    { value: '500+', label: 'Active Clients' },
    { value: '250+', label: 'Deployments' },
  ],
  heroFeatures: [
    'Gov & GeM Tenders',
    '100% Genuine OEM',
    'Dedicated AMC Support',
    'Bhopal & Pan-MP Delivery',
  ],
  aboutTitle: 'Trusted IT Hardware & Infrastructure Partner in Bhopal',
  aboutDescription:
    'IT SOLUTION ZONE BHOPAL delivers certified IT hardware, enterprise servers, structured networking, commercial display solutions, and dependable AMC maintenance services to government, corporate, and private sector clients.',
  mission:
    'To empower government bodies, businesses, and institutions across Madhya Pradesh with genuine OEM hardware, transparent procurement, and responsive technical support.',
  vision:
    'To be Central India’s most reliable end-to-end IT infrastructure supply and lifecycle service partner.',
  statsYears: '14+',
  statsClients: '500+',
  statsProjects: '250+',
  statsPartners: '6+',
  footerDescription:
    'Authorized IT products supplier, Government GeM procurement partner, and enterprise infrastructure service provider in Bhopal, Madhya Pradesh.',
  socialLinks: {
    linkedin: '',
    facebook: '',
    twitter: '',
    instagram: '',
  },
  partners: [
    { _id: 'hp', name: 'HP', logo: '/images/partners/hp.svg', category: 'Computing & Printing' },
    { _id: 'dell', name: 'Dell', logo: '/images/partners/dell.svg', category: 'Enterprise Systems & Servers' },
    { _id: 'lg', name: 'LG', logo: '/images/partners/lg.svg', category: 'Commercial Displays' },
    { _id: 'syrotech', name: 'Syrotech', logo: '/images/partners/syrotech.svg', category: 'Networking & Fiber' },
    { _id: 'peoplelink', name: 'PeopleLink', logo: '/images/partners/peoplelink.svg', category: 'Video Conferencing' },
    { _id: 'prodot', name: 'ProDot', logo: '/images/partners/prodot.svg', category: 'IT Peripherals & Accessories' },
  ],
  industriesSection: {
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
  },
  whyChooseUsSection: {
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
  },
  headerSection: {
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
  },
};

const SiteSettingsContext = createContext({
  settings: DEFAULT_SETTINGS,
  loading: false,
  settingsError: '',
  categories: [],
  categoriesLoading: true,
  categoriesError: '',
  services: [],
  servicesLoading: true,
  servicesError: '',
  featuredProducts: [],
  featuredLoading: true,
  featuredError: '',
  refreshSettings: async () => {},
  refreshCategories: async () => {},
  refreshServices: async () => {},
  refreshFeaturedProducts: async () => {},
});

function mergeSettings(prev, payload) {
  if (!payload || typeof payload !== 'object') return prev;
  return {
    ...prev,
    ...payload,
    heroImage: payload.heroImage !== undefined ? payload.heroImage : prev.heroImage,
    heroStats:
      Array.isArray(payload.heroStats) && payload.heroStats.length === 3
        ? payload.heroStats
        : prev.heroStats,
    heroFeatures:
      Array.isArray(payload.heroFeatures) && payload.heroFeatures.length === 4
        ? payload.heroFeatures
        : prev.heroFeatures,
    socialLinks: {
      ...prev.socialLinks,
      ...(payload.socialLinks || {}),
    },
    partners:
      Array.isArray(payload.partners) && payload.partners.length > 0
        ? payload.partners
        : prev.partners,
    industriesSection:
      payload.industriesSection && Array.isArray(payload.industriesSection.cards)
        ? payload.industriesSection
        : prev.industriesSection,
    whyChooseUsSection:
      payload.whyChooseUsSection && Array.isArray(payload.whyChooseUsSection.cards)
        ? payload.whyChooseUsSection
        : prev.whyChooseUsSection,
    headerSection:
      payload.headerSection && typeof payload.headerSection === 'object'
        ? {
            ...prev.headerSection,
            ...payload.headerSection,
            navLinks: Array.isArray(payload.headerSection.navLinks)
              ? payload.headerSection.navLinks
              : prev.headerSection.navLinks,
          }
        : prev.headerSection,
  };
}

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}

export function SiteSettingsProvider({ children }) {
  const [settings, setSettings] = useState(() =>
    mergeSettings(DEFAULT_SETTINGS, readCachedSnapshot('settings'))
  );
  const [loading, setLoading] = useState(() => !readCachedSnapshot('settings'));
  const [settingsError, setSettingsError] = useState('');

  const [categories, setCategories] = useState(() => readCachedSnapshot('categories') || []);
  const [categoriesLoading, setCategoriesLoading] = useState(
    () => !readCachedSnapshot('categories')
  );
  const [categoriesError, setCategoriesError] = useState('');

  const [services, setServices] = useState(() => readCachedSnapshot('services') || []);
  const [servicesLoading, setServicesLoading] = useState(() => !readCachedSnapshot('services'));
  const [servicesError, setServicesError] = useState('');

  const [featuredProducts, setFeaturedProducts] = useState(
    () => readCachedSnapshot('featured_products') || []
  );
  const [featuredLoading, setFeaturedLoading] = useState(
    () => !readCachedSnapshot('featured_products')
  );
  const [featuredError, setFeaturedError] = useState('');

  const didInitRef = useRef(false);

  const fetchSettings = useCallback(async ({ force = false } = {}) => {
    setSettingsError('');
    try {
      const payload = await revalidateCachedResource(
        'settings',
        async () => {
          const response = await apiClient.get('/settings');
          return response.data?.data || null;
        },
        { force }
      );
      if (payload) {
        setSettings((prev) => mergeSettings(prev, payload));
      }
    } catch (error) {
      if (!readCachedSnapshot('settings')) {
        setSettingsError('Unable to refresh live website settings.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCategories = useCallback(async ({ force = false } = {}) => {
    const hasCache = Boolean(readCachedSnapshot('categories'));
    if (!hasCache) setCategoriesLoading(true);
    setCategoriesError('');
    try {
      const list = await revalidateCachedResource(
        'categories',
        async () => {
          const res = await apiClient.get('/categories', { params: { activeOnly: 'true' } });
          return Array.isArray(res.data?.data) ? res.data.data : [];
        },
        { force }
      );
      setCategories(list);
    } catch (error) {
      if (!readCachedSnapshot('categories')) {
        setCategoriesError('Unable to load product categories.');
      }
    } finally {
      setCategoriesLoading(false);
    }
  }, []);

  const fetchServices = useCallback(async ({ force = false } = {}) => {
    const hasCache = Boolean(readCachedSnapshot('services'));
    if (!hasCache) setServicesLoading(true);
    setServicesError('');
    try {
      const list = await revalidateCachedResource(
        'services',
        async () => {
          const res = await apiClient.get('/services', { params: { activeOnly: 'true' } });
          return Array.isArray(res.data?.data) ? res.data.data : [];
        },
        { force }
      );
      setServices(list);
    } catch (error) {
      if (!readCachedSnapshot('services')) {
        setServicesError('Unable to load services right now.');
      }
    } finally {
      setServicesLoading(false);
    }
  }, []);

  const fetchFeaturedProducts = useCallback(async ({ force = false } = {}) => {
    const hasCache = Boolean(readCachedSnapshot('featured_products'));
    if (!hasCache) setFeaturedLoading(true);
    setFeaturedError('');
    try {
      const list = await revalidateCachedResource(
        'featured_products',
        async () => {
          const res = await apiClient.get('/products', {
            params: { featured: true, activeOnly: true, limit: 6, fallbackLatest: true },
          });
          return Array.isArray(res.data?.data) ? res.data.data : [];
        },
        { force }
      );
      setFeaturedProducts(list);
    } catch (error) {
      if (!readCachedSnapshot('featured_products')) {
        setFeaturedError('Unable to load featured products right now.');
      }
    } finally {
      setFeaturedLoading(false);
    }
  }, []);

  const refreshAllInParallel = useCallback(
    async ({ force = false } = {}) => {
      await Promise.allSettled([
        fetchSettings({ force }),
        fetchCategories({ force }),
        fetchServices({ force }),
        fetchFeaturedProducts({ force }),
      ]);
    },
    [fetchSettings, fetchCategories, fetchServices, fetchFeaturedProducts]
  );

  useEffect(() => {
    if (didInitRef.current) return;
    didInitRef.current = true;
    refreshAllInParallel({ force: false });
  }, [refreshAllInParallel]);

  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        refreshAllInParallel({ force: false });
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, [refreshAllInParallel]);

  const contextValue = useMemo(
    () => ({
      settings,
      loading,
      settingsError,
      categories,
      categoriesLoading,
      categoriesError,
      services,
      servicesLoading,
      servicesError,
      featuredProducts,
      featuredLoading,
      featuredError,
      refreshSettings: () => fetchSettings({ force: true }),
      refreshCategories: () => fetchCategories({ force: true }),
      refreshServices: () => fetchServices({ force: true }),
      refreshFeaturedProducts: () => fetchFeaturedProducts({ force: true }),
    }),
    [
      settings,
      loading,
      settingsError,
      categories,
      categoriesLoading,
      categoriesError,
      services,
      servicesLoading,
      servicesError,
      featuredProducts,
      featuredLoading,
      featuredError,
      fetchSettings,
      fetchCategories,
      fetchServices,
      fetchFeaturedProducts,
    ]
  );

  return (
    <SiteSettingsContext.Provider value={contextValue}>
      {children}
    </SiteSettingsContext.Provider>
  );
}
