const fs = require('fs');
const path = require('path');
const Category = require('../models/Category');
const Partner = require('../models/Partner');
const Service = require('../models/Service');
const Media = require('../models/Media');
const WebsiteSettings = require('../models/WebsiteSettings');

const DEFAULT_WEBSITE_CATEGORIES = [
  {
    name: 'Laptops & Desktops',
    slug: 'laptops-desktops',
    description: 'Enterprise notebooks, workstations, all-in-one PCs, and commercial desktops.',
    icon: 'laptop',
    image: '',
    order: 1,
    isActive: true,
  },
  {
    name: 'Servers & Storage',
    slug: 'servers-storage',
    description: 'Rackmount & tower servers, enterprise NAS/SAN storage, and backup appliances.',
    icon: 'server',
    image: '',
    order: 2,
    isActive: true,
  },
  {
    name: 'Networking Products',
    slug: 'networking-products',
    description: 'Managed L2/L3 switches, fiber OLTs, routers, access points, and structured cabling.',
    icon: 'network',
    image: '',
    order: 3,
    isActive: true,
  },
  {
    name: 'Printers & Devices',
    slug: 'printers-devices',
    description: 'High-speed laser printers, multifunction copiers, scanners, and biometric devices.',
    icon: 'printer',
    image: '',
    order: 4,
    isActive: true,
  },
  {
    name: 'Display Solutions',
    slug: 'display-solutions',
    description: '4K commercial monitors, interactive flat panels, and video conferencing displays.',
    icon: 'display',
    image: '',
    order: 5,
    isActive: true,
  },
  {
    name: 'IT Accessories',
    slug: 'it-accessories',
    description: 'UPS power backups, docking stations, keyboards, mice, webcams, and genuine toners.',
    icon: 'accessories',
    image: '',
    order: 6,
    isActive: true,
  },
];

const DEFAULT_WEBSITE_PARTNERS = [
  {
    name: 'HP',
    logo: '/images/partners/hp.svg',
    category: 'Computing & Printing',
    description: 'Computing & Printing',
    order: 1,
    isActive: true,
  },
  {
    name: 'Dell',
    logo: '/images/partners/dell.svg',
    category: 'Enterprise Systems & Servers',
    description: 'Enterprise Systems & Servers',
    order: 2,
    isActive: true,
  },
  {
    name: 'LG',
    logo: '/images/partners/lg.svg',
    category: 'Commercial Displays',
    description: 'Commercial Displays',
    order: 3,
    isActive: true,
  },
  {
    name: 'Syrotech',
    logo: '/images/partners/syrotech.svg',
    category: 'Networking & Fiber',
    description: 'Networking & Fiber',
    order: 4,
    isActive: true,
  },
  {
    name: 'PeopleLink',
    logo: '/images/partners/peoplelink.svg',
    category: 'Video Conferencing',
    description: 'Video Conferencing',
    order: 5,
    isActive: true,
  },
  {
    name: 'ProDot',
    logo: '/images/partners/prodot.svg',
    category: 'IT Peripherals & Accessories',
    description: 'IT Peripherals & Accessories',
    order: 6,
    isActive: true,
  },
];

const DEFAULT_WEBSITE_SERVICES = [
  {
    title: 'IT Infrastructure Solutions',
    slug: 'it-infrastructure-solutions',
    shortDescription:
      'End-to-end architecture, hardware sizing, procurement, and deployment for offices, campuses, and government facilities.',
    description:
      'Complete IT infrastructure design, supply, and rollout for offices, corporate campuses, and government departments across Bhopal and Madhya Pradesh.',
    icon: 'layers',
    featureLabel: 'Certified Engineers',
    features: ['Turnkey IT Procurement', 'GeM Tender Consultation', 'Multi-Site Rollouts'],
    order: 1,
    isActive: true,
  },
  {
    title: 'Server Installation',
    slug: 'server-installation',
    shortDescription:
      'Rackmount & tower server setup, RAID storage configuration, virtualization, Active Directory, and backup policies.',
    description:
      'Professional deployment of Dell PowerEdge and HP ProLiant servers, RAID configuration, Active Directory, Hyper-V/VMware virtualization, and redundant backup architecture.',
    icon: 'server',
    featureLabel: 'Certified Engineers',
    features: ['Rack & Tower Commissioning', 'RAID & Virtualization', 'Disaster Recovery Setup'],
    order: 2,
    isActive: true,
  },
  {
    title: 'Networking Solutions',
    slug: 'networking-solutions',
    shortDescription:
      'Structured LAN/fiber cabling, managed switching, enterprise Wi-Fi, firewall security, and multi-branch VPN connectivity.',
    description:
      'Enterprise wired and wireless networking including Cat6/Cat6A structured cabling, fiber splicing, Syrotech OLT/ONU deployments, VLAN segmentation, and UTM firewalls.',
    icon: 'network',
    featureLabel: 'Certified Engineers',
    features: ['LAN & Fiber Cabling', 'Managed L2/L3 Switching', 'Campus Wi-Fi Coverage'],
    order: 3,
    isActive: true,
  },
  {
    title: 'Hardware Installation',
    slug: 'hardware-installation',
    shortDescription:
      'On-site deployment of workstations, printers, commercial displays, video conferencing systems, and power backup units.',
    description:
      'Certified on-site installation and testing of laptops, enterprise desktops, network printers, LG commercial signage, and PeopleLink video conferencing suites.',
    icon: 'wrench',
    featureLabel: 'Certified Engineers',
    features: ['Workstation Imaging', 'AV & Conferencing Setup', 'Peripheral Commissioning'],
    order: 4,
    isActive: true,
  },
  {
    title: 'AMC & Maintenance',
    slug: 'amc-maintenance',
    shortDescription:
      'Comprehensive and non-comprehensive Annual Maintenance Contracts with preventive health checks and SLA response.',
    description:
      'Structured Annual Maintenance Contracts (AMC) covering preventive maintenance, hardware diagnostics, spare coordination, and guaranteed response times for Bhopal & MP offices.',
    icon: 'shield',
    featureLabel: 'Certified Engineers',
    features: ['Preventive Health Audits', 'Priority Fault Resolution', 'Asset Inventory Tracking'],
    order: 5,
    isActive: true,
  },
  {
    title: 'Technical Support',
    slug: 'technical-support',
    shortDescription:
      'Responsive remote and on-site engineering assistance across Bhopal and Madhya Pradesh for uninterrupted operations.',
    description:
      'Dedicated L1/L2 technical support for operating systems, network uptime, printer fleets, and enterprise hardware warranty escalations.',
    icon: 'headphones',
    featureLabel: 'Certified Engineers',
    features: ['On-Site Engineer Dispatch', 'Remote Diagnostics', 'OEM Warranty Escalation'],
    order: 6,
    isActive: true,
  },
];

async function ensureDefaultCategoriesOnce() {
  let settings = await WebsiteSettings.findOne();
  if (!settings) {
    settings = await WebsiteSettings.create({});
  }

  if (settings.categoriesSeeded) {
    return { skipped: true };
  }

  let inserted = 0;
  for (const item of DEFAULT_WEBSITE_CATEGORIES) {
    const res = await Category.updateOne(
      { name: item.name },
      { $setOnInsert: item },
      { upsert: true }
    );
    if (res.upsertedCount > 0) inserted += 1;
  }

  settings.categoriesSeeded = true;
  await settings.save();

  return { skipped: false, inserted };
}

async function ensureDefaultPartnersOnce() {
  let settings = await WebsiteSettings.findOne();
  if (!settings) {
    settings = await WebsiteSettings.create({});
  }

  if (settings.partnersSeeded) {
    return { skipped: true };
  }

  let inserted = 0;
  for (const item of DEFAULT_WEBSITE_PARTNERS) {
    const res = await Partner.updateOne(
      { name: item.name },
      { $setOnInsert: item },
      { upsert: true }
    );
    if (res.upsertedCount > 0) inserted += 1;

    // Register logo asset in Media library under Partner category if not present
    await Media.updateOne(
      { url: item.logo },
      {
        $setOnInsert: {
          title: `${item.name} Official Logo`,
          filename: item.logo.split('/').pop(),
          url: item.logo,
          mimeType: 'image/svg+xml',
          category: 'partner',
          storageType: 'external',
        },
      },
      { upsert: true }
    );
  }

  settings.partnersSeeded = true;
  await settings.save();

  return { skipped: false, inserted };
}

async function ensureDefaultServicesOnce() {
  let settings = await WebsiteSettings.findOne();
  if (!settings) {
    settings = await WebsiteSettings.create({});
  }

  if (settings.servicesSeeded) {
    return { skipped: true };
  }

  let inserted = 0;
  for (const item of DEFAULT_WEBSITE_SERVICES) {
    const res = await Service.updateOne(
      { title: item.title },
      { $setOnInsert: item },
      { upsert: true }
    );
    if (res.upsertedCount > 0) inserted += 1;
  }

  settings.servicesSeeded = true;
  await settings.save();

  return { skipped: false, inserted };
}

async function ensureDefaultHomepageSectionsOnce() {
  let settings = await WebsiteSettings.findOne();
  if (!settings) {
    settings = await WebsiteSettings.create({
      industriesSeeded: true,
      whyChooseUsSeeded: true,
      headerSeeded: true,
    });
    return { skipped: false, initializedNewSettings: true };
  }

  if (settings.industriesSeeded && settings.whyChooseUsSeeded && settings.headerSeeded) {
    return { skipped: true };
  }

  const rawDoc = await WebsiteSettings.collection.findOne({ _id: settings._id });
  let updated = false;

  if (!settings.industriesSeeded) {
    const hasRawIndustries =
      rawDoc?.industriesSection &&
      Array.isArray(rawDoc.industriesSection.cards) &&
      rawDoc.industriesSection.cards.length > 0;

    if (!hasRawIndustries) {
      const defaults = WebsiteSettings.DEFAULT_INDUSTRIES_SECTION;
      const cardsCopy = defaults.cards.map((c) => ({ ...c, features: [...c.features] }));
      settings.industriesSection = {
        sectionLabel: defaults.sectionLabel,
        heading: defaults.heading,
        description: defaults.description,
        cards: cardsCopy,
      };
      settings.industriesDraft = {
        hasUnpublishedChanges: false,
        updatedAt: null,
        sectionLabel: defaults.sectionLabel,
        heading: defaults.heading,
        description: defaults.description,
        cards: defaults.cards.map((c) => ({ ...c, features: [...c.features] })),
      };
      settings.markModified('industriesSection');
      settings.markModified('industriesDraft');
    }
    settings.industriesSeeded = true;
    updated = true;
  }

  if (!settings.whyChooseUsSeeded) {
    const hasRawWhy =
      rawDoc?.whyChooseUsSection &&
      Array.isArray(rawDoc.whyChooseUsSection.cards) &&
      rawDoc.whyChooseUsSection.cards.length > 0;

    if (!hasRawWhy) {
      const defaults = WebsiteSettings.DEFAULT_WHY_CHOOSE_US_SECTION;
      settings.whyChooseUsSection = {
        sectionLabel: defaults.sectionLabel,
        heading: defaults.heading,
        description: defaults.description,
        cards: defaults.cards.map((c) => ({ ...c })),
      };
      settings.whyChooseUsDraft = {
        hasUnpublishedChanges: false,
        updatedAt: null,
        sectionLabel: defaults.sectionLabel,
        heading: defaults.heading,
        description: defaults.description,
        cards: defaults.cards.map((c) => ({ ...c })),
      };
      settings.markModified('whyChooseUsSection');
      settings.markModified('whyChooseUsDraft');
    }
    settings.whyChooseUsSeeded = true;
    updated = true;
  }

  if (!settings.headerSeeded) {
    const hasRawHeader =
      rawDoc?.headerSection &&
      Array.isArray(rawDoc.headerSection.navLinks) &&
      rawDoc.headerSection.navLinks.length > 0;

    if (!hasRawHeader) {
      const defaults = WebsiteSettings.DEFAULT_HEADER_SECTION;
      const clonedHeader = {
        ...defaults,
        navLinks: defaults.navLinks.map((l) => ({ ...l })),
      };
      settings.headerSection = clonedHeader;
      settings.headerDraft = {
        hasUnpublishedChanges: false,
        updatedAt: null,
        ...defaults,
        navLinks: defaults.navLinks.map((l) => ({ ...l })),
      };
      settings.markModified('headerSection');
      settings.markModified('headerDraft');
    }
    settings.headerSeeded = true;
    updated = true;
  }

  if (updated) {
    await settings.save();
  }

  return { skipped: false, updated };
}

async function ensureLocalMediaInDatabase() {
  const uploadsDir = path.join(__dirname, '..', 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    return { migrated: 0 };
  }

  const candidates = await Media.find({
    storageType: 'local',
    $or: [{ data: { $exists: false } }, { data: null }],
  }).select('+data filename mimeType url');

  let migrated = 0;
  for (const media of candidates) {
    if (!media.filename) continue;
    const localPath = path.join(uploadsDir, path.basename(media.filename));
    if (!fs.existsSync(localPath)) continue;

    const buffer = fs.readFileSync(localPath);
    if (!buffer || buffer.length === 0) continue;

    media.data = buffer;
    media.size = media.size || buffer.length;
    media.storageType = 'mongodb';
    await media.save();
    migrated += 1;
  }

  return { migrated };
}

module.exports = {
  DEFAULT_WEBSITE_CATEGORIES,
  DEFAULT_WEBSITE_PARTNERS,
  DEFAULT_WEBSITE_SERVICES,
  ensureDefaultCategoriesOnce,
  ensureDefaultPartnersOnce,
  ensureDefaultServicesOnce,
  ensureDefaultHomepageSectionsOnce,
  ensureLocalMediaInDatabase,
};
