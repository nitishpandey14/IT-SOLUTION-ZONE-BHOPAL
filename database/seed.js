const path = require('path');
const { connectDB, disconnectDB } = require('./connection');

const Category = require('../backend/models/Category');
const Service = require('../backend/models/Service');
const Partner = require('../backend/models/Partner');
const Product = require('../backend/models/Product');
const WebsiteSettings = require('../backend/models/WebsiteSettings');
const { ensureDefaultHomepageSectionsOnce } = require('../backend/utils/ensureCategories');

const DEFAULT_CATEGORIES = [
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

const DEFAULT_SERVICES = [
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

const DEFAULT_PARTNERS = [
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

const DEFAULT_PRODUCTS = [
  {
    name: 'HP ProBook 450 G10 Business Laptop',
    price: 72500,
    category: 'Laptops & Desktops',
    brand: 'HP',
    sku: 'HP-450G10-I5',
    shortDescription: '15.6-inch FHD commercial laptop with 13th Gen Intel Core i5, 16GB RAM, and 512GB NVMe SSD.',
    description:
      'Engineered for corporate teams and government offices, the HP ProBook 450 G10 delivers enterprise-grade security, MIL-STD durability, and long battery endurance.',
    features: ['13th Gen Intel Core i5 Processor', '16GB DDR4 RAM / 512GB PCIe NVMe SSD', 'TPM 2.0 Hardware Security', '3-Year Onsite OEM Warranty'],
    specifications: [
      { label: 'Processor', value: 'Intel Core i5-1335U (10 Cores)' },
      { label: 'Memory', value: '16 GB DDR4-3200 MHz' },
      { label: 'Storage', value: '512 GB PCIe NVMe SSD' },
      { label: 'Display', value: '15.6-inch Full HD Anti-Glare IPS' },
      { label: 'Operating System', value: 'Windows 11 Pro' },
    ],
    image: '/images/products/laptop.jpg',
    stock: 25,
    inStock: true,
    featured: true,
  },
  {
    name: 'Dell PowerEdge R450 Rack Server',
    price: 185000,
    category: 'Servers & Storage',
    brand: 'Dell',
    sku: 'DELL-PER450-XEON',
    shortDescription: '1U enterprise rackmount server built for virtualization, ERP hosting, and departmental workloads.',
    description:
      'The Dell PowerEdge R450 is a high-density 1U two-socket server featuring Intel Xeon Scalable processors, enterprise RAID controller, and iDRAC9 remote management.',
    features: ['Intel Xeon Silver Processor', 'Dual Redundant Power Supplies', 'PERC H755 Hardware RAID', 'iDRAC9 Enterprise Management'],
    specifications: [
      { label: 'Form Factor', value: '1U Rackmount Chassis' },
      { label: 'Processor', value: 'Intel Xeon Silver 4310' },
      { label: 'Memory', value: '32 GB RDIMM ECC DDR4' },
      { label: 'Storage', value: '2 x 1.2 TB SAS 10K RPM Hot-Plug' },
      { label: 'Warranty', value: '3-Year ProSupport Next Business Day' },
    ],
    image: '/images/products/server.jpg',
    stock: 6,
    inStock: true,
    featured: true,
  },
  {
    name: 'Syrotech 24-Port Managed Gigabit L2+ Switch',
    price: 24500,
    category: 'Networking Products',
    brand: 'Syrotech',
    sku: 'SY-GSW-2404SFP',
    shortDescription: '24x 1G RJ45 + 4x 10G SFP+ managed rackmount enterprise switch with VLAN and QoS.',
    description:
      'Designed for institutional campuses and corporate LAN backbones, delivering high switching capacity, SNMP management, ACL security, and fiber uplink redundancy.',
    features: ['24 Gigabit Copper Ports', '4x SFP+ Fiber Uplink Slots', '802.1Q VLAN & QoS Routing', 'Rackmount Metal Chassis'],
    specifications: [
      { label: 'Downlink Ports', value: '24 x 10/100/1000 Mbps RJ45' },
      { label: 'Uplinks', value: '4 x 1G/10G SFP+ Fiber Slots' },
      { label: 'Switching Capacity', value: '128 Gbps' },
      { label: 'Management', value: 'Web GUI, CLI, SNMP v1/v2c/v3' },
    ],
    image: '/images/products/network-switch.jpg',
    stock: 18,
    inStock: true,
    featured: true,
  },
  {
    name: 'HP LaserJet Pro MFP 4104dw',
    price: 41900,
    category: 'Printers & Devices',
    brand: 'HP',
    sku: 'HP-LJ-4104DW',
    shortDescription: 'High-speed monochrome multifunction laser printer with duplex print, scan, copy, and Wi-Fi.',
    description:
      'Built for busy administrative offices and government desks needing fast automatic two-sided printing, ADF scanning, and Gigabit/Wi-Fi network sharing.',
    features: ['Up to 40 ppm Print Speed', 'Auto Duplex Printing & ADF Scanner', 'Dual-Band Wi-Fi & Ethernet', 'Low Cost-Per-Page Toner'],
    specifications: [
      { label: 'Functions', value: 'Print, Copy, Scan' },
      { label: 'Print Speed', value: 'Up to 40 ppm (A4)' },
      { label: 'Connectivity', value: 'Gigabit LAN, Dual-Band Wi-Fi, USB' },
      { label: 'Duty Cycle', value: 'Up to 80,000 pages/month' },
    ],
    image: '/images/products/printer.jpg',
    stock: 14,
    inStock: true,
    featured: true,
  },
  {
    name: 'LG 55-Inch 4K UHD Commercial Signage Display',
    price: 79000,
    category: 'Display Solutions',
    brand: 'LG',
    sku: 'LG-55UH5J',
    shortDescription: 'Commercial-grade 4K IPS signage panel engineered for boardrooms, lobbies, and command centers.',
    description:
      'Designed for 24/7 operation with anti-glare coating, built-in webOS smart signage platform, and wide viewing angles for corporate conference rooms and public information desks.',
    features: ['4K UHD (3840x2160) IPS Panel', '500 nits Brightness (24/7 Rated)', 'webOS Smart Signage Built-in', 'Conformal Dust & Humidity Protection'],
    specifications: [
      { label: 'Screen Size', value: '55-inch 4K UHD IPS' },
      { label: 'Brightness', value: '500 nits' },
      { label: 'Operation Rating', value: '24 Hours / 7 Days' },
      { label: 'Inputs', value: '3x HDMI, DisplayPort, USB, RJ45' },
    ],
    image: '/images/products/display.jpg',
    stock: 8,
    inStock: true,
    featured: true,
  },
  {
    name: 'PeopleLink & ProDot Conference Peripherals Kit',
    price: 18500,
    category: 'IT Accessories',
    brand: 'PeopleLink',
    sku: 'PL-PD-KIT01',
    shortDescription: 'Complete enterprise desk & conference bundle: 4K conference webcam, wireless keyboard/mouse, and USB-C dock.',
    description:
      'Ready-to-deploy peripheral bundle combining a crystal-clear conference camera with reliable ProDot ergonomic keyboard/mouse and multi-port USB-C docking.',
    features: ['Full HD / 4K Auto-Focus Webcam', 'Dual Noise-Cancelling Mics', 'ProDot Ergonomic Keyboard & Mouse', 'Plug-and-Play USB-C Hub'],
    specifications: [
      { label: 'Camera Resolution', value: '4K / 1080p @ 30fps Wide Angle' },
      { label: 'Connectivity', value: 'USB 3.0 & USB-C Dock' },
      { label: 'Compatibility', value: 'Windows, macOS, Zoom, Teams, Meet' },
    ],
    image: '/images/products/accessories.jpg',
    stock: 40,
    inStock: true,
    featured: true,
  },
];

async function seedNonDestructive() {
  for (const cat of DEFAULT_CATEGORIES) {
    await Category.updateOne({ name: cat.name }, { $setOnInsert: cat }, { upsert: true });
  }

  for (const svc of DEFAULT_SERVICES) {
    await Service.updateOne({ title: svc.title }, { $setOnInsert: svc }, { upsert: true });
  }

  for (const partner of DEFAULT_PARTNERS) {
    await Partner.updateOne({ name: partner.name }, { $setOnInsert: partner }, { upsert: true });
  }

  await ensureDefaultHomepageSectionsOnce();

  const existingProducts = await Product.countDocuments();
  if (existingProducts === 0) {
    await Product.insertMany(DEFAULT_PRODUCTS);
  }

  return {
    categoriesCount: await Category.countDocuments(),
    servicesCount: await Service.countDocuments(),
    partnersCount: await Partner.countDocuments(),
    productsCount: await Product.countDocuments(),
    settingsCount: await WebsiteSettings.countDocuments(),
  };
}

if (require.main === module) {
  (async () => {
    try {
      await connectDB();
      const summary = await seedNonDestructive();
      console.log('Non-destructive database sync completed:', summary);
      await disconnectDB();
      process.exit(0);
    } catch (error) {
      console.error('Database seed failed:', error.message);
      await disconnectDB();
      process.exit(1);
    }
  })();
}

module.exports = {
  seedNonDestructive,
  DEFAULT_CATEGORIES,
  DEFAULT_SERVICES,
  DEFAULT_PARTNERS,
  DEFAULT_PRODUCTS,
};
