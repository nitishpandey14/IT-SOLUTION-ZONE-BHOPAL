const jwt = require('jsonwebtoken');
const { promisify } = require('util');
const Admin = require('../models/Admin');
const WebsiteSettings = require('../models/WebsiteSettings');
const Partner = require('../models/Partner');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Enquiry = require('../models/Enquiry');
const Service = require('../models/Service');
const Media = require('../models/Media');
const { ensureDefaultHomepageSectionsOnce } = require('../utils/ensureCategories');
const { invalidatePublicCache, sendPublicCachedJson } = require('../utils/publicCache');

const SETTINGS_FIELDS = [
  'companyName',
  'tagline',
  'email',
  'supportEmail',
  'phone',
  'alternatePhone',
  'address',
  'city',
  'state',
  'pincode',
  'workingHours',
  'gstNumber',
  'gemSellerId',
  'whatsappNumber',
  'whatsappEnabled',
  'whatsappMessage',
  'aboutTitle',
  'aboutDescription',
  'mission',
  'vision',
  'statsYears',
  'statsClients',
  'statsProjects',
  'statsPartners',
  'footerDescription',
  'seoTitle',
  'seoDescription',
  'socialLinks',
];

const HERO_FIELD_KEYS = [
  'heroBadge',
  'heroTitle',
  'heroSubtitle',
  'heroCtaPrimary',
  'heroCtaPrimaryLink',
  'heroCtaSecondary',
  'heroCtaSecondaryLink',
  'heroImage',
  'heroStats',
  'heroFeatures',
];

function isSafeLink(url) {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  return (
    trimmed.startsWith('/') ||
    trimmed.startsWith('#') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('tel:')
  );
}

function normalizeHeroStats(rawStats, fallbackSettings = {}) {
  const defaults = [
    { value: fallbackSettings.statsYears || '14+', label: 'Years Experience' },
    { value: fallbackSettings.statsClients || '500+', label: 'Active Clients' },
    { value: fallbackSettings.statsProjects || '250+', label: 'Deployments' },
  ];

  if (!Array.isArray(rawStats) || rawStats.length === 0) {
    return defaults;
  }

  return [0, 1, 2].map((index) => ({
    value: String(rawStats[index]?.value ?? defaults[index].value).trim(),
    label: String(rawStats[index]?.label ?? defaults[index].label).trim(),
  }));
}

function normalizeHeroFeatures(rawFeatures) {
  const defaults = WebsiteSettings.DEFAULT_HERO_FEATURES;
  if (!Array.isArray(rawFeatures) || rawFeatures.length === 0) {
    return [...defaults];
  }
  return [0, 1, 2, 3].map((index) =>
    String(rawFeatures[index] ?? defaults[index]).trim()
  );
}

function extractPublishedHero(settingsObj) {
  return {
    heroBadge: settingsObj.heroBadge || '',
    heroTitle: settingsObj.heroTitle || '',
    heroSubtitle: settingsObj.heroSubtitle || '',
    heroCtaPrimary: settingsObj.heroCtaPrimary || '',
    heroCtaPrimaryLink: settingsObj.heroCtaPrimaryLink || '/products',
    heroCtaSecondary: settingsObj.heroCtaSecondary || '',
    heroCtaSecondaryLink: settingsObj.heroCtaSecondaryLink || '/contact',
    heroImage: settingsObj.heroImage !== undefined ? settingsObj.heroImage : '/images/hero-infrastructure.jpg',
    heroStats: normalizeHeroStats(settingsObj.heroStats, settingsObj),
    heroFeatures: normalizeHeroFeatures(settingsObj.heroFeatures),
  };
}

function validateHeroPayload(body, existingSettings, { strict }) {
  const currentHero = extractPublishedHero(existingSettings || {});
  const payload = {
    heroBadge:
      body.heroBadge !== undefined ? String(body.heroBadge).trim() : currentHero.heroBadge,
    heroTitle:
      body.heroTitle !== undefined ? String(body.heroTitle).trim() : currentHero.heroTitle,
    heroSubtitle:
      body.heroSubtitle !== undefined ? String(body.heroSubtitle).trim() : currentHero.heroSubtitle,
    heroCtaPrimary:
      body.heroCtaPrimary !== undefined
        ? String(body.heroCtaPrimary).trim()
        : currentHero.heroCtaPrimary,
    heroCtaPrimaryLink:
      body.heroCtaPrimaryLink !== undefined
        ? String(body.heroCtaPrimaryLink).trim()
        : currentHero.heroCtaPrimaryLink,
    heroCtaSecondary:
      body.heroCtaSecondary !== undefined
        ? String(body.heroCtaSecondary).trim()
        : currentHero.heroCtaSecondary,
    heroCtaSecondaryLink:
      body.heroCtaSecondaryLink !== undefined
        ? String(body.heroCtaSecondaryLink).trim()
        : currentHero.heroCtaSecondaryLink,
    heroImage:
      body.heroImage !== undefined ? String(body.heroImage).trim() : currentHero.heroImage,
    heroStats:
      body.heroStats !== undefined
        ? [0, 1, 2].map((i) => ({
            value: String(body.heroStats[i]?.value ?? '').trim(),
            label: String(body.heroStats[i]?.label ?? '').trim(),
          }))
        : currentHero.heroStats,
    heroFeatures:
      body.heroFeatures !== undefined
        ? [0, 1, 2, 3].map((i) => String(body.heroFeatures[i] ?? '').trim())
        : currentHero.heroFeatures,
  };

  if (payload.heroImage && !isSafeLink(payload.heroImage)) {
    return { error: 'Hero image URL must be a relative path (/...) or an HTTP/HTTPS URL.' };
  }

  if (payload.heroCtaPrimaryLink && !isSafeLink(payload.heroCtaPrimaryLink)) {
    return { error: 'Primary button link must be a valid route (/...) or URL (https://...).' };
  }

  if (payload.heroCtaSecondaryLink && !isSafeLink(payload.heroCtaSecondaryLink)) {
    return { error: 'Secondary button link must be a valid route (/...) or URL (https://...).' };
  }

  if (strict) {
    if (!payload.heroBadge) return { error: 'Hero badge text is required before publishing.' };
    if (!payload.heroTitle || payload.heroTitle.length < 5) {
      return { error: 'Hero main heading must be at least 5 characters before publishing.' };
    }
    if (!payload.heroSubtitle || payload.heroSubtitle.length < 10) {
      return { error: 'Hero description must be at least 10 characters before publishing.' };
    }
    if (!payload.heroCtaPrimary || !payload.heroCtaPrimaryLink) {
      return { error: 'Primary button text and link are required before publishing.' };
    }
    if (!payload.heroCtaSecondary || !payload.heroCtaSecondaryLink) {
      return { error: 'Secondary button text and link are required before publishing.' };
    }
    if (payload.heroStats.some((s) => !s.value || !s.label)) {
      return { error: 'All 3 hero statistics require both a value and a label.' };
    }
    if (payload.heroFeatures.some((f) => !f)) {
      return { error: 'All 4 hero feature labels are required before publishing.' };
    }
  }

  return { payload };
}

async function isAuthenticatedAdminRequest(req) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ') || !process.env.JWT_SECRET) {
      return false;
    }
    const token = authHeader.split(' ')[1];
    const decoded = await promisify(jwt.verify)(token, process.env.JWT_SECRET);
    const admin = await Admin.findById(decoded.id);
    if (!admin || admin.isActive === false) return false;
    if ((decoded.v ?? 0) !== (admin.tokenVersion ?? 0)) return false;
    return true;
  } catch (err) {
    return false;
  }
}

function normalizeSectionCards(rawSection, defaultSection, options = {}) {
  const { hasSubtitle = false, hasFeatures = false, activeOnly = false, defaultIcon = 'building2' } = options;
  const source = rawSection && typeof rawSection === 'object' ? rawSection : {};
  const fallbackCards = Array.isArray(defaultSection.cards) ? defaultSection.cards : [];
  const rawCards = Array.isArray(source.cards) ? source.cards : fallbackCards;

  const normalizedCards = rawCards
    .map((card, index) => {
      const iconRaw = String(card?.icon || defaultIcon).trim().toLowerCase();
      const safeIcon = /^[a-z0-9-]+$/.test(iconRaw) ? iconRaw : defaultIcon;
      const numericOrder = Number(card?.order);
      const item = {
        id: String(card?.id || '').trim() || `card-${index + 1}`,
        title: String(card?.title ?? '').trim(),
        description: String(card?.description ?? '').trim(),
        icon: safeIcon,
        order: Number.isFinite(numericOrder) ? numericOrder : index + 1,
        isActive: card?.isActive !== undefined ? Boolean(card.isActive) : true,
      };
      if (hasSubtitle) {
        item.subtitle = String(card?.subtitle ?? '').trim();
      }
      if (hasFeatures) {
        item.features = Array.isArray(card?.features)
          ? card.features.map((f) => String(f ?? '').trim()).filter(Boolean)
          : [];
      }
      return { item, originalIndex: index };
    })
    .filter(({ item }) => (!activeOnly ? true : item.isActive !== false))
    .sort((a, b) => a.item.order - b.item.order || a.originalIndex - b.originalIndex)
    .map(({ item }) => item);

  return {
    sectionLabel:
      source.sectionLabel !== undefined
        ? String(source.sectionLabel).trim()
        : defaultSection.sectionLabel,
    heading:
      source.heading !== undefined ? String(source.heading).trim() : defaultSection.heading,
    description:
      source.description !== undefined
        ? String(source.description).trim()
        : defaultSection.description,
    cards: normalizedCards,
  };
}

function makeCardId(title, index, usedIds) {
  const slug = String(title || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  let candidate = slug || `card-${index + 1}`;
  let suffix = 2;
  while (usedIds.has(candidate)) {
    candidate = `${slug || 'card'}-${suffix}`;
    suffix += 1;
  }
  usedIds.add(candidate);
  return candidate;
}

function validateCardsSectionPayload(rawInput, existingSection, config, { strict }) {
  const base = normalizeSectionCards(existingSection, config.defaultSection, config);
  const body = rawInput && typeof rawInput === 'object' ? rawInput : base;

  const payload = {
    sectionLabel:
      body.sectionLabel !== undefined ? String(body.sectionLabel).trim() : base.sectionLabel,
    heading: body.heading !== undefined ? String(body.heading).trim() : base.heading,
    description:
      body.description !== undefined ? String(body.description).trim() : base.description,
    cards: [],
  };

  if (body.cards !== undefined && !Array.isArray(body.cards)) {
    return { error: `${config.label} cards must be an array.` };
  }

  const inputCards = Array.isArray(body.cards) ? body.cards : base.cards;
  const seenTitles = new Set();
  const usedIds = new Set();

  for (let idx = 0; idx < inputCards.length; idx += 1) {
    const rawCard = inputCards[idx] || {};
    const title = String(rawCard.title ?? '').trim();
    const description = String(rawCard.description ?? '').trim();
    const iconRaw = String(rawCard.icon || config.defaultIcon).trim().toLowerCase();
    const icon = /^[a-z0-9-]+$/.test(iconRaw) ? iconRaw : config.defaultIcon;
    const numericOrder = Number(rawCard.order);
    const order = Number.isFinite(numericOrder) ? numericOrder : idx + 1;
    const isActive = rawCard.isActive !== undefined ? Boolean(rawCard.isActive) : true;

    if (title) {
      const normalizedTitle = title.toLowerCase();
      if (seenTitles.has(normalizedTitle)) {
        return {
          error: `Duplicate card title "${title}" found in ${config.label}. Each card must have a unique title.`,
        };
      }
      seenTitles.add(normalizedTitle);
    }

    let id = String(rawCard.id || '').trim();
    if (!id || usedIds.has(id)) {
      id = makeCardId(title, idx, usedIds);
    } else {
      usedIds.add(id);
    }

    const card = { id, title, description, icon, order, isActive };
    if (config.hasSubtitle) {
      card.subtitle = String(rawCard.subtitle ?? '').trim();
    }
    if (config.hasFeatures) {
      card.features = Array.isArray(rawCard.features)
        ? rawCard.features.map((f) => String(f ?? '').trim()).filter(Boolean)
        : [];
    }

    if (strict) {
      if (!card.title) {
        return { error: `Card #${idx + 1} in ${config.label} requires a title before publishing.` };
      }
      if (config.hasSubtitle && !card.subtitle) {
        return { error: `Card "${card.title}" requires a subtitle before publishing.` };
      }
      if (!card.description || card.description.length < 5) {
        return {
          error: `Card "${card.title}" requires a description (at least 5 characters) before publishing.`,
        };
      }
    }

    payload.cards.push(card);
  }

  payload.cards.sort((a, b) => a.order - b.order);

  if (strict) {
    if (!payload.sectionLabel || payload.sectionLabel.length < 2) {
      return { error: `${config.label} section label is required before publishing.` };
    }
    if (!payload.heading || payload.heading.length < 3) {
      return { error: `${config.label} heading must be at least 3 characters before publishing.` };
    }
    if (!payload.description || payload.description.length < 10) {
      return {
        error: `${config.label} description must be at least 10 characters before publishing.`,
      };
    }
  }

  return { payload };
}

const CARD_SECTION_CONFIGS = [
  {
    key: 'industries',
    actionKey: 'industriesAction',
    sectionField: 'industriesSection',
    draftField: 'industriesDraft',
    statusField: 'industriesStatus',
    publishedAtField: 'industriesPublishedAt',
    seededField: 'industriesSeeded',
    label: 'Industries We Serve',
    hasSubtitle: true,
    hasFeatures: true,
    defaultSection: WebsiteSettings.DEFAULT_INDUSTRIES_SECTION,
    defaultIcon: 'building2',
  },
  {
    key: 'whyChooseUs',
    actionKey: 'whyChooseUsAction',
    sectionField: 'whyChooseUsSection',
    draftField: 'whyChooseUsDraft',
    statusField: 'whyChooseUsStatus',
    publishedAtField: 'whyChooseUsPublishedAt',
    seededField: 'whyChooseUsSeeded',
    label: 'Why Choose Us',
    hasSubtitle: false,
    hasFeatures: false,
    defaultSection: WebsiteSettings.DEFAULT_WHY_CHOOSE_US_SECTION,
    defaultIcon: 'badge-check',
  },
];

const VALID_TOP_BAR_THEMES = ['primary', 'secondary', 'navy', 'accent'];
const VALID_HEADER_BACKGROUNDS = ['glass-white', 'solid-white', 'soft-slate'];

function normalizeHeaderSection(rawHeader, { activeLinksOnly = false } = {}) {
  const defaults = WebsiteSettings.DEFAULT_HEADER_SECTION;
  const source = rawHeader && typeof rawHeader === 'object' ? rawHeader : {};
  const rawLinks = Array.isArray(source.navLinks) ? source.navLinks : defaults.navLinks;

  const navLinks = rawLinks
    .map((link, idx) => {
      const numOrder = Number(link?.order);
      return {
        item: {
          id: String(link?.id || '').trim() || `nav-${idx + 1}`,
          label: String(link?.label ?? '').trim(),
          url: String(link?.url ?? '/').trim(),
          order: Number.isFinite(numOrder) ? numOrder : idx + 1,
          isActive: link?.isActive !== undefined ? Boolean(link.isActive) : true,
        },
        originalIndex: idx,
      };
    })
    .filter(({ item }) => (!activeLinksOnly ? true : item.isActive !== false))
    .sort((a, b) => a.item.order - b.item.order || a.originalIndex - b.originalIndex)
    .map(({ item }) => item);

  const topBarTheme = VALID_TOP_BAR_THEMES.includes(source.topBarTheme)
    ? source.topBarTheme
    : defaults.topBarTheme;
  const headerBackground = VALID_HEADER_BACKGROUNDS.includes(source.headerBackground)
    ? source.headerBackground
    : defaults.headerBackground;

  return {
    showTopBar: source.showTopBar !== undefined ? Boolean(source.showTopBar) : defaults.showTopBar,
    locationText:
      source.locationText !== undefined
        ? String(source.locationText).trim()
        : defaults.locationText,
    showLocation:
      source.showLocation !== undefined ? Boolean(source.showLocation) : defaults.showLocation,
    contactEmail:
      source.contactEmail !== undefined
        ? String(source.contactEmail).trim()
        : defaults.contactEmail,
    showEmail: source.showEmail !== undefined ? Boolean(source.showEmail) : defaults.showEmail,
    announcementText:
      source.announcementText !== undefined
        ? String(source.announcementText).trim()
        : defaults.announcementText,
    showAnnouncement:
      source.showAnnouncement !== undefined
        ? Boolean(source.showAnnouncement)
        : defaults.showAnnouncement,
    showPhone: source.showPhone !== undefined ? Boolean(source.showPhone) : defaults.showPhone,
    topBarTheme,
    logoUrl: source.logoUrl !== undefined ? String(source.logoUrl).trim() : defaults.logoUrl,
    showLogo: source.showLogo !== undefined ? Boolean(source.showLogo) : defaults.showLogo,
    companyName:
      source.companyName !== undefined
        ? String(source.companyName).trim()
        : defaults.companyName,
    tagline: source.tagline !== undefined ? String(source.tagline).trim() : defaults.tagline,
    showTagline:
      source.showTagline !== undefined ? Boolean(source.showTagline) : defaults.showTagline,
    headerBackground,
    stickyHeader:
      source.stickyHeader !== undefined ? Boolean(source.stickyHeader) : defaults.stickyHeader,
    navLinks,
    ctaText: source.ctaText !== undefined ? String(source.ctaText).trim() : defaults.ctaText,
    ctaLink: source.ctaLink !== undefined ? String(source.ctaLink).trim() : defaults.ctaLink,
    showCta: source.showCta !== undefined ? Boolean(source.showCta) : defaults.showCta,
  };
}

function validateHeaderPayload(rawInput, existingHeader, { strict }) {
  const base = normalizeHeaderSection(existingHeader);
  const body = rawInput && typeof rawInput === 'object' ? rawInput : base;

  const merged = normalizeHeaderSection({ ...base, ...body });

  if (body.navLinks !== undefined && !Array.isArray(body.navLinks)) {
    return { error: 'Header navigation links must be an array.' };
  }

  if (merged.logoUrl && !isSafeLink(merged.logoUrl)) {
    return { error: 'Company logo URL must be a valid relative path (/...) or HTTP/HTTPS URL.' };
  }

  if (merged.ctaLink && !isSafeLink(merged.ctaLink)) {
    return { error: 'Get Quote button URL must be a valid route (/...) or URL (https://...).' };
  }

  const usedIds = new Set();
  const seenLabels = new Set();
  const normalizedLinks = [];

  for (let idx = 0; idx < merged.navLinks.length; idx += 1) {
    const link = merged.navLinks[idx];
    if (link.url && !isSafeLink(link.url)) {
      return {
        error: `Navigation link "${link.label || `#${idx + 1}`}" has an unsafe or invalid URL.`,
      };
    }

    if (link.label) {
      const lower = link.label.toLowerCase();
      if (seenLabels.has(lower)) {
        return {
          error: `Duplicate navigation item "${link.label}" is not allowed.`,
        };
      }
      seenLabels.add(lower);
    }

    const id = usedIds.has(link.id) ? makeCardId(link.label || 'nav', idx, usedIds) : link.id;
    usedIds.add(id);

    if (strict) {
      if (!link.label) {
        return { error: `Navigation item #${idx + 1} requires a label before publishing.` };
      }
      if (!link.url) {
        return { error: `Navigation item "${link.label}" requires a destination URL before publishing.` };
      }
    }

    normalizedLinks.push({
      ...link,
      id,
      order: Number.isFinite(link.order) ? link.order : idx + 1,
    });
  }

  normalizedLinks.sort((a, b) => a.order - b.order);
  merged.navLinks = normalizedLinks;

  if (strict) {
    if (!merged.companyName || merged.companyName.length < 2) {
      return { error: 'Company name must be at least 2 characters before publishing.' };
    }
    if (merged.showTopBar && merged.showLocation && !merged.locationText) {
      return { error: 'Location text is required when Location visibility is enabled.' };
    }
    if (merged.showTopBar && merged.showEmail) {
      if (!merged.contactEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(merged.contactEmail)) {
        return { error: 'Please provide a valid contact email address for the top bar.' };
      }
    } else if (merged.contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(merged.contactEmail)) {
      return { error: 'Contact email format is invalid.' };
    }
    if (merged.showTopBar && merged.showAnnouncement && !merged.announcementText) {
      return { error: 'Announcement text is required when Announcement visibility is enabled.' };
    }
    if (merged.showCta) {
      if (!merged.ctaText) {
        return { error: 'Get Quote button text is required when button visibility is enabled.' };
      }
      if (!merged.ctaLink) {
        return { error: 'Get Quote button destination URL is required when visible.' };
      }
    }
  }

  return { payload: merged };
}

exports.getSettings = async function (req, res, next) {
  try {
    const includeDraft =
      req.query.includeDraft === 'true' && (await isAuthenticatedAdminRequest(req));

    const buildPublicSettingsPayload = async () => {
      let settings = await WebsiteSettings.findOne().lean();
      if (
        !settings ||
        !settings.industriesSeeded ||
        !settings.whyChooseUsSeeded ||
        !settings.headerSeeded
      ) {
        await ensureDefaultHomepageSectionsOnce();
        settings = await WebsiteSettings.findOne().lean();
      }

      const partners = await Partner.find({ isActive: { $ne: false } })
        .sort({ order: 1, createdAt: 1 })
        .lean();
      const publishedHero = extractPublishedHero(settings);

      const publishedIndustries = normalizeSectionCards(
        settings.industriesSection,
        WebsiteSettings.DEFAULT_INDUSTRIES_SECTION,
        { hasSubtitle: true, hasFeatures: true, activeOnly: true, defaultIcon: 'building2' }
      );
      const publishedWhyChooseUs = normalizeSectionCards(
        settings.whyChooseUsSection,
        WebsiteSettings.DEFAULT_WHY_CHOOSE_US_SECTION,
        { hasSubtitle: false, hasFeatures: false, activeOnly: true, defaultIcon: 'badge-check' }
      );
      const publishedHeader = normalizeHeaderSection(settings.headerSection, {
        activeLinksOnly: true,
      });

      const responseData = {
        ...settings,
        ...publishedHero,
        industriesSection: publishedIndustries,
        whyChooseUsSection: publishedWhyChooseUs,
        headerSection: publishedHeader,
        partners,
      };

      delete responseData.heroDraft;
      delete responseData.industriesDraft;
      delete responseData.whyChooseUsDraft;
      delete responseData.headerDraft;

      return {
        status: 'success',
        data: responseData,
      };
    };

    if (!includeDraft) {
      return await sendPublicCachedJson(req, res, {
        cacheKey: 'settings:public',
        loaderFn: buildPublicSettingsPayload,
      });
    }

    let settings = await WebsiteSettings.findOne().lean();
    if (
      !settings ||
      !settings.industriesSeeded ||
      !settings.whyChooseUsSeeded ||
      !settings.headerSeeded
    ) {
      await ensureDefaultHomepageSectionsOnce();
      settings = await WebsiteSettings.findOne().lean();
    }

    const partners = await Partner.find({ isActive: { $ne: false } })
      .sort({ order: 1, createdAt: 1 })
      .lean();
    const publishedHero = extractPublishedHero(settings);

    const publishedIndustries = normalizeSectionCards(
      settings.industriesSection,
      WebsiteSettings.DEFAULT_INDUSTRIES_SECTION,
      { hasSubtitle: true, hasFeatures: true, activeOnly: false, defaultIcon: 'building2' }
    );
    const publishedWhyChooseUs = normalizeSectionCards(
      settings.whyChooseUsSection,
      WebsiteSettings.DEFAULT_WHY_CHOOSE_US_SECTION,
      { hasSubtitle: false, hasFeatures: false, activeOnly: false, defaultIcon: 'badge-check' }
    );
    const publishedHeader = normalizeHeaderSection(settings.headerSection, {
      activeLinksOnly: false,
    });

    const responseData = {
      ...settings,
      ...publishedHero,
      industriesSection: publishedIndustries,
      whyChooseUsSection: publishedWhyChooseUs,
      headerSection: publishedHeader,
      partners,
      industriesDraft: {
        hasUnpublishedChanges: Boolean(settings.industriesDraft?.hasUnpublishedChanges),
        updatedAt: settings.industriesDraft?.updatedAt || null,
        ...normalizeSectionCards(
          settings.industriesDraft || settings.industriesSection,
          WebsiteSettings.DEFAULT_INDUSTRIES_SECTION,
          { hasSubtitle: true, hasFeatures: true, activeOnly: false, defaultIcon: 'building2' }
        ),
      },
      whyChooseUsDraft: {
        hasUnpublishedChanges: Boolean(settings.whyChooseUsDraft?.hasUnpublishedChanges),
        updatedAt: settings.whyChooseUsDraft?.updatedAt || null,
        ...normalizeSectionCards(
          settings.whyChooseUsDraft || settings.whyChooseUsSection,
          WebsiteSettings.DEFAULT_WHY_CHOOSE_US_SECTION,
          { hasSubtitle: false, hasFeatures: false, activeOnly: false, defaultIcon: 'badge-check' }
        ),
      },
      headerDraft: {
        hasUnpublishedChanges: Boolean(settings.headerDraft?.hasUnpublishedChanges),
        updatedAt: settings.headerDraft?.updatedAt || null,
        ...normalizeHeaderSection(settings.headerDraft || settings.headerSection, {
          activeLinksOnly: false,
        }),
      },
    };

    res.set('Cache-Control', 'no-store, no-cache, must-revalidate');
    return res.status(200).json({
      status: 'success',
      data: responseData,
    });
  } catch (error) {
    return next(error);
  }
};

exports.updateSettings = async function (req, res, next) {
  try {
    let settings = await WebsiteSettings.findOne();
    if (
      !settings ||
      !settings.industriesSeeded ||
      !settings.whyChooseUsSeeded ||
      !settings.headerSeeded
    ) {
      await ensureDefaultHomepageSectionsOnce();
      settings = await WebsiteSettings.findOne();
    }

    const heroAction = req.body.heroAction;
    const hasDirectHeroFields = HERO_FIELD_KEYS.some((key) => req.body[key] !== undefined);

    if (heroAction === 'discard-draft') {
      const published = extractPublishedHero(settings.toObject());
      settings.heroDraft = {
        hasUnpublishedChanges: false,
        updatedAt: null,
        ...published,
      };
      await settings.save();

      return res.status(200).json({
        status: 'success',
        message: 'Hero draft discarded and restored to published version.',
        data: settings,
      });
    }

    if (heroAction === 'draft') {
      const { error, payload } = validateHeroPayload(req.body, settings.toObject(), {
        strict: false,
      });
      if (error) {
        return res.status(400).json({ status: 'error', message: error });
      }

      settings.heroDraft = {
        hasUnpublishedChanges: true,
        updatedAt: new Date(),
        ...payload,
      };
      await settings.save();

      return res.status(200).json({
        status: 'success',
        message: 'Hero draft saved successfully. Publish when ready to update the live homepage.',
        data: settings,
      });
    }

    if (heroAction === 'publish' || hasDirectHeroFields) {
      const { error, payload } = validateHeroPayload(req.body, settings.toObject(), {
        strict: heroAction === 'publish',
      });
      if (error) {
        return res.status(400).json({ status: 'error', message: error });
      }

      Object.assign(settings, payload);
      settings.statsYears = payload.heroStats[0].value;
      settings.statsClients = payload.heroStats[1].value;
      settings.statsProjects = payload.heroStats[2].value;
      settings.heroStatus = 'published';
      settings.heroPublishedAt = new Date();
      settings.heroDraft = {
        hasUnpublishedChanges: false,
        updatedAt: new Date(),
        ...payload,
      };
    }

    for (const config of CARD_SECTION_CONFIGS) {
      const action = req.body[config.actionKey];
      const rawSectionInput = req.body[config.sectionField];

      if (action === 'discard-draft') {
        const published = normalizeSectionCards(
          settings[config.sectionField]?.toObject
            ? settings[config.sectionField].toObject()
            : settings[config.sectionField],
          config.defaultSection,
          config
        );
        settings[config.draftField] = {
          hasUnpublishedChanges: false,
          updatedAt: null,
          ...published,
        };
        settings.markModified(config.draftField);
        await settings.save();

        return res.status(200).json({
          status: 'success',
          message: `${config.label} draft discarded and restored to published version.`,
          data: settings,
        });
      }

      if (action === 'draft') {
        const currentExisting = settings[config.sectionField]?.toObject
          ? settings[config.sectionField].toObject()
          : settings[config.sectionField];
        const { error, payload } = validateCardsSectionPayload(
          rawSectionInput,
          currentExisting,
          config,
          { strict: false }
        );
        if (error) {
          return res.status(400).json({ status: 'error', message: error });
        }

        settings[config.draftField] = {
          hasUnpublishedChanges: true,
          updatedAt: new Date(),
          ...payload,
        };
        settings.markModified(config.draftField);
        await settings.save();

        return res.status(200).json({
          status: 'success',
          message: `${config.label} draft saved. Publish when ready to update the live homepage.`,
          data: settings,
        });
      }

      if (action === 'publish' || rawSectionInput !== undefined) {
        const currentExisting = settings[config.sectionField]?.toObject
          ? settings[config.sectionField].toObject()
          : settings[config.sectionField];
        const { error, payload } = validateCardsSectionPayload(
          rawSectionInput,
          currentExisting,
          config,
          { strict: action === 'publish' }
        );
        if (error) {
          return res.status(400).json({ status: 'error', message: error });
        }

        settings[config.sectionField] = payload;
        settings[config.statusField] = 'published';
        settings[config.publishedAtField] = new Date();
        settings[config.seededField] = true;
        settings[config.draftField] = {
          hasUnpublishedChanges: false,
          updatedAt: new Date(),
          ...payload,
        };
        settings.markModified(config.sectionField);
        settings.markModified(config.draftField);

        if (action === 'publish') {
          await settings.save();
          invalidatePublicCache();
          return res.status(200).json({
            status: 'success',
            message: `${config.label} published successfully to the live website!`,
            data: settings,
          });
        }
      }
    }

    const headerAction = req.body.headerAction;
    const rawHeaderInput = req.body.headerSection;

    if (headerAction === 'discard-draft') {
      const publishedHeader = normalizeHeaderSection(
        settings.headerSection?.toObject
          ? settings.headerSection.toObject()
          : settings.headerSection
      );
      settings.headerDraft = {
        hasUnpublishedChanges: false,
        updatedAt: null,
        ...publishedHeader,
      };
      settings.markModified('headerDraft');
      await settings.save();

      return res.status(200).json({
        status: 'success',
        message: 'Header draft discarded and restored to published version.',
        data: settings,
      });
    }

    if (headerAction === 'draft') {
      const currentExisting = settings.headerSection?.toObject
        ? settings.headerSection.toObject()
        : settings.headerSection;
      const { error, payload } = validateHeaderPayload(rawHeaderInput, currentExisting, {
        strict: false,
      });
      if (error) {
        return res.status(400).json({ status: 'error', message: error });
      }

      settings.headerDraft = {
        hasUnpublishedChanges: true,
        updatedAt: new Date(),
        ...payload,
      };
      settings.markModified('headerDraft');
      await settings.save();

      return res.status(200).json({
        status: 'success',
        message: 'Header draft saved successfully. Publish when ready to update the live website.',
        data: settings,
      });
    }

    if (headerAction === 'publish' || rawHeaderInput !== undefined) {
      const currentExisting = settings.headerSection?.toObject
        ? settings.headerSection.toObject()
        : settings.headerSection;
      const { error, payload } = validateHeaderPayload(rawHeaderInput, currentExisting, {
        strict: headerAction === 'publish',
      });
      if (error) {
        return res.status(400).json({ status: 'error', message: error });
      }

      settings.headerSection = payload;
      settings.headerStatus = 'published';
      settings.headerPublishedAt = new Date();
      settings.headerSeeded = true;
      settings.headerDraft = {
        hasUnpublishedChanges: false,
        updatedAt: new Date(),
        ...payload,
      };
      settings.markModified('headerSection');
      settings.markModified('headerDraft');

      if (headerAction === 'publish') {
        await settings.save();
        invalidatePublicCache();
        return res.status(200).json({
          status: 'success',
          message: 'Header configuration published successfully to the live website!',
          data: settings,
        });
      }
    }

    for (const field of SETTINGS_FIELDS) {
      if (req.body[field] !== undefined) {
        settings[field] = req.body[field];
      }
    }

    await settings.save();
    invalidatePublicCache();

    return res.status(200).json({
      status: 'success',
      message:
        heroAction === 'publish'
          ? 'Hero section published successfully to the live website!'
          : 'Settings updated successfully.',
      data: settings,
    });
  } catch (error) {
    return next(error);
  }
};

exports.getStats = async function (req, res, next) {
  try {
    const [
      totalProducts,
      featuredProducts,
      totalCategories,
      totalServices,
      totalEnquiries,
      newEnquiries,
      contactedEnquiries,
      resolvedEnquiries,
      totalImages,
      recentEnquiries,
      productsByCategory,
    ] = await Promise.all([
      Product.countDocuments(),
      Product.countDocuments({ featured: true }),
      Category.countDocuments(),
      Service.countDocuments(),
      Enquiry.countDocuments(),
      Enquiry.countDocuments({ status: 'new' }),
      Enquiry.countDocuments({ status: 'contacted' }),
      Enquiry.countDocuments({ status: 'resolved' }),
      Media.countDocuments(),
      Enquiry.find().sort({ createdAt: -1 }).limit(5),
      Product.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
    ]);

    return res.status(200).json({
      status: 'success',
      data: {
        totalProducts,
        featuredProducts,
        totalCategories,
        totalServices,
        totalEnquiries,
        newEnquiries,
        contactedEnquiries,
        resolvedEnquiries,
        totalImages,
        recentEnquiries,
        productsByCategory,
      },
    });
  } catch (error) {
    return next(error);
  }
};

function escapeRegex(value = '') {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

exports.getPartners = async function (req, res, next) {
  try {
    const activeOnly = req.query.activeOnly !== 'false';
    if (activeOnly) {
      return await sendPublicCachedJson(req, res, {
        cacheKey: 'partners:active',
        loaderFn: async () => {
          const partners = await Partner.find({ isActive: { $ne: false } })
            .sort({ order: 1, createdAt: 1 })
            .lean();
          return {
            status: 'success',
            results: partners.length,
            data: partners,
          };
        },
      });
    }

    const partners = await Partner.find({}).sort({ order: 1, createdAt: 1 }).lean();
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate');
    return res.status(200).json({
      status: 'success',
      results: partners.length,
      data: partners,
    });
  } catch (error) {
    return next(error);
  }
};

exports.createPartner = async function (req, res, next) {
  try {
    const name = String(req.body.name || '').trim();
    const logo = String(req.body.logo || '').trim();
    if (!name || !logo) {
      return res.status(400).json({
        status: 'error',
        message: 'Partner name and logo URL are required.',
      });
    }

    if (!isSafeLink(logo)) {
      return res.status(400).json({
        status: 'error',
        message: 'Partner logo must be a valid path (/...) or HTTP/HTTPS URL.',
      });
    }

    const duplicate = await Partner.findOne({
      name: { $regex: `^${escapeRegex(name)}$`, $options: 'i' },
    });
    if (duplicate) {
      return res.status(409).json({
        status: 'error',
        message: `Partner "${duplicate.name}" already exists.`,
      });
    }

    const description = String(req.body.description ?? req.body.category ?? '').trim();
    const category = String(req.body.category ?? description).trim();
    const orderValue = Number(req.body.order);

    const partner = await Partner.create({
      name,
      logo,
      category,
      website: String(req.body.website || '').trim(),
      description,
      order: Number.isFinite(orderValue) ? orderValue : 0,
      isActive: req.body.isActive !== undefined ? Boolean(req.body.isActive) : true,
    });

    invalidatePublicCache();

    return res.status(201).json({
      status: 'success',
      data: partner,
    });
  } catch (error) {
    return next(error);
  }
};

exports.updatePartner = async function (req, res, next) {
  try {
    const partner = await Partner.findById(req.params.id);
    if (!partner) {
      return res.status(404).json({ status: 'error', message: 'Partner not found.' });
    }

    if (req.body.name !== undefined) {
      const nextName = String(req.body.name).trim();
      if (!nextName) {
        return res.status(400).json({ status: 'error', message: 'Partner name cannot be empty.' });
      }
      const duplicate = await Partner.findOne({
        _id: { $ne: partner._id },
        name: { $regex: `^${escapeRegex(nextName)}$`, $options: 'i' },
      });
      if (duplicate) {
        return res.status(409).json({
          status: 'error',
          message: `Another partner named "${duplicate.name}" already exists.`,
        });
      }
      partner.name = nextName;
    }

    if (req.body.logo !== undefined) {
      const nextLogo = String(req.body.logo).trim();
      if (!nextLogo || !isSafeLink(nextLogo)) {
        return res.status(400).json({
          status: 'error',
          message: 'A valid partner logo path or URL is required.',
        });
      }
      partner.logo = nextLogo;
    }

    if (req.body.description !== undefined) {
      const desc = String(req.body.description).trim();
      partner.description = desc;
      if (req.body.category === undefined) {
        partner.category = desc;
      }
    }
    if (req.body.category !== undefined) {
      partner.category = String(req.body.category).trim();
    }
    if (req.body.website !== undefined) {
      partner.website = String(req.body.website).trim();
    }
    if (req.body.order !== undefined) {
      const orderValue = Number(req.body.order);
      partner.order = Number.isFinite(orderValue) ? orderValue : 0;
    }
    if (req.body.isActive !== undefined) {
      partner.isActive = Boolean(req.body.isActive);
    }

    await partner.save();
    invalidatePublicCache();
    return res.status(200).json({ status: 'success', data: partner });
  } catch (error) {
    return next(error);
  }
};

exports.deletePartner = async function (req, res, next) {
  try {
    const partner = await Partner.findByIdAndDelete(req.params.id);
    if (!partner) {
      return res.status(404).json({ status: 'error', message: 'Partner not found.' });
    }
    invalidatePublicCache();
    return res.status(200).json({ status: 'success', message: 'Partner deleted successfully.' });
  } catch (error) {
    return next(error);
  }
};
