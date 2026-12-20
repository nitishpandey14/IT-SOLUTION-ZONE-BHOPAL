import { useCallback, useEffect, useRef, useState } from 'react';
import {
  PanelTop,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Save,
  Send,
  RotateCcw,
  CheckCircle2,
  Loader2,
  Clock,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Upload,
  MapPin,
  Mail,
  ShieldCheck,
  ArrowRight,
  Menu,
  X,
} from 'lucide-react';
import apiClient, { resolveMediaUrl } from '../../utils/api';
import ImagePickerModal from '../../components/ImagePickerModal';
import { refreshBrandLogo } from '../../components/BrandLogo';
import { AlertBanner, LoadingState } from '../../components/ui/AdminUI';

const DEFAULT_HEADER = {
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

const TOP_BAR_THEME_OPTIONS = [
  { key: 'primary', label: 'Corporate Navy', swatch: 'bg-[#0c2340]', previewClass: 'bg-primary text-blue-100' },
  { key: 'secondary', label: 'Slate Blue', swatch: 'bg-[#1e3a5f]', previewClass: 'bg-secondary text-blue-100' },
  { key: 'navy', label: 'Deep Midnight', swatch: 'bg-[#0f172a]', previewClass: 'bg-navy text-blue-100' },
  { key: 'accent', label: 'Royal Blue', swatch: 'bg-[#2563eb]', previewClass: 'bg-accent text-white' },
];

const HEADER_BG_OPTIONS = [
  {
    key: 'glass-white',
    label: 'Translucent White (Default)',
    previewClass: 'bg-white/95 backdrop-blur-md border-b border-slate-200',
  },
  {
    key: 'solid-white',
    label: 'Crisp Solid White',
    previewClass: 'bg-white border-b border-slate-200',
  },
  {
    key: 'soft-slate',
    label: 'Soft Light Slate',
    previewClass: 'bg-slate-50/95 backdrop-blur-md border-b border-slate-200',
  },
];

function isValidTargetLink(link) {
  const trimmed = String(link || '').trim();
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

function makeNavId(label, existingLinks) {
  const slug = String(label || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 30);
  const existingIds = new Set(existingLinks.map((l) => l.id));
  let candidate = `nav-${slug || Date.now()}`;
  let suffix = 2;
  while (existingIds.has(candidate)) {
    candidate = `nav-${slug || 'item'}-${suffix}`;
    suffix += 1;
  }
  return candidate;
}

function normalizeHeaderState(source = {}) {
  const raw = source && typeof source === 'object' ? source : {};
  const rawLinks = Array.isArray(raw.navLinks) ? raw.navLinks : DEFAULT_HEADER.navLinks;

  const navLinks = rawLinks
    .map((link, idx) => ({
      id: link?.id || `nav-${idx + 1}`,
      label: link?.label ?? '',
      url: link?.url ?? '/',
      order: Number.isFinite(Number(link?.order)) ? Number(link.order) : idx + 1,
      isActive: link?.isActive !== undefined ? Boolean(link.isActive) : true,
    }))
    .sort((a, b) => a.order - b.order);

  return {
    showTopBar: raw.showTopBar !== undefined ? Boolean(raw.showTopBar) : DEFAULT_HEADER.showTopBar,
    locationText: raw.locationText ?? DEFAULT_HEADER.locationText,
    showLocation:
      raw.showLocation !== undefined ? Boolean(raw.showLocation) : DEFAULT_HEADER.showLocation,
    contactEmail: raw.contactEmail ?? DEFAULT_HEADER.contactEmail,
    showEmail: raw.showEmail !== undefined ? Boolean(raw.showEmail) : DEFAULT_HEADER.showEmail,
    announcementText: raw.announcementText ?? DEFAULT_HEADER.announcementText,
    showAnnouncement:
      raw.showAnnouncement !== undefined
        ? Boolean(raw.showAnnouncement)
        : DEFAULT_HEADER.showAnnouncement,
    showPhone: raw.showPhone !== undefined ? Boolean(raw.showPhone) : DEFAULT_HEADER.showPhone,
    topBarTheme: raw.topBarTheme || DEFAULT_HEADER.topBarTheme,
    logoUrl: raw.logoUrl ?? DEFAULT_HEADER.logoUrl,
    showLogo: raw.showLogo !== undefined ? Boolean(raw.showLogo) : DEFAULT_HEADER.showLogo,
    companyName: raw.companyName ?? DEFAULT_HEADER.companyName,
    tagline: raw.tagline ?? DEFAULT_HEADER.tagline,
    showTagline:
      raw.showTagline !== undefined ? Boolean(raw.showTagline) : DEFAULT_HEADER.showTagline,
    headerBackground: raw.headerBackground || DEFAULT_HEADER.headerBackground,
    stickyHeader:
      raw.stickyHeader !== undefined ? Boolean(raw.stickyHeader) : DEFAULT_HEADER.stickyHeader,
    navLinks,
    ctaText: raw.ctaText ?? DEFAULT_HEADER.ctaText,
    ctaLink: raw.ctaLink ?? DEFAULT_HEADER.ctaLink,
    showCta: raw.showCta !== undefined ? Boolean(raw.showCta) : DEFAULT_HEADER.showCta,
  };
}

export default function HeaderManager() {
  const [form, setForm] = useState(DEFAULT_HEADER);
  const [meta, setMeta] = useState({
    hasUnpublishedChanges: false,
    draftUpdatedAt: null,
    publishedAt: null,
  });
  const [localDirty, setLocalDirty] = useState(false);
  const [loading, setLoading] = useState(true);
  const [savingAction, setSavingAction] = useState('');
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [previewLogoError, setPreviewLogoError] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [showPicker, setShowPicker] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [previewMobileOpen, setPreviewMobileOpen] = useState(false);
  const logoInputRef = useRef(null);

  const [newNavLabel, setNewNavLabel] = useState('');
  const [newNavUrl, setNewNavUrl] = useState('');

  const loadHeader = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiClient.get('/settings', {
        params: { includeDraft: 'true', _t: Date.now() },
      });
      const data = res.data?.data;
      if (data) {
        const hasDraft = Boolean(data.headerDraft?.hasUnpublishedChanges);
        const source = hasDraft ? data.headerDraft : data.headerSection;
        setForm(normalizeHeaderState(source));
        setMeta({
          hasUnpublishedChanges: hasDraft,
          draftUpdatedAt: data.headerDraft?.updatedAt || null,
          publishedAt: data.headerPublishedAt || data.updatedAt || null,
        });
        setLocalDirty(false);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load header configuration.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHeader();
  }, [loadHeader]);

  const resolvedLogoSrc = form.logoUrl?.trim() ? resolveMediaUrl(form.logoUrl, '') : '';

  useEffect(() => {
    setPreviewLogoError(false);
  }, [resolvedLogoSrc]);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setLocalDirty(true);
  };

  const handleDirectLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError('Logo file must be 5 MB or smaller.');
      return;
    }

    setError('');
    setSuccess('');
    setUploadingLogo(true);
    try {
      const payload = new FormData();
      payload.append('image', file);
      payload.append('category', 'general');
      payload.append('alt', form.companyName?.trim() || 'IT SOLUTION ZONE BHOPAL Logo');

      const res = await apiClient.post('/images/upload', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const nextUrl = res.data?.url || res.data?.data?.url;
      if (!nextUrl) {
        throw new Error('Upload succeeded but no persistent logo URL was returned.');
      }

      setPreviewLogoError(false);
      setForm((prev) => ({
        ...prev,
        logoUrl: nextUrl,
        showLogo: true,
      }));
      setLocalDirty(true);
      setSuccess(
        'Logo uploaded to persistent storage! Click "Publish Live" or "Save Draft" to persist changes.'
      );
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to upload company logo.');
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleNavChange = (index, key, value) => {
    setForm((prev) => ({
      ...prev,
      navLinks: prev.navLinks.map((item, idx) =>
        idx === index ? { ...item, [key]: value } : item
      ),
    }));
    setLocalDirty(true);
  };

  const handleMoveNav = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= form.navLinks.length) return;
    setForm((prev) => {
      const copy = [...prev.navLinks];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return {
        ...prev,
        navLinks: copy.map((item, idx) => ({ ...item, order: idx + 1 })),
      };
    });
    setLocalDirty(true);
  };

  const handleAddNavLink = () => {
    const label = newNavLabel.trim();
    const url = newNavUrl.trim();
    setError('');
    setSuccess('');

    if (!label) {
      setError('New navigation link label is required.');
      return;
    }
    if (!url || !isValidTargetLink(url)) {
      setError('Navigation URL must start with /, #, http://, https://, mailto:, or tel:.');
      return;
    }
    if (form.navLinks.some((l) => l.label.trim().toLowerCase() === label.toLowerCase())) {
      setError(`Navigation link "${label}" already exists.`);
      return;
    }

    setForm((prev) => ({
      ...prev,
      navLinks: [
        ...prev.navLinks,
        {
          id: makeNavId(label, prev.navLinks),
          label,
          url,
          order: prev.navLinks.length + 1,
          isActive: true,
        },
      ],
    }));
    setNewNavLabel('');
    setNewNavUrl('');
    setLocalDirty(true);
    setSuccess(`Added navigation item "${label}". Save Draft or Publish to persist changes.`);
  };

  const handleRemoveNavLink = (index) => {
    const target = form.navLinks[index];
    if (!window.confirm(`Remove navigation link "${target.label || `#${index + 1}`}"?`)) {
      return;
    }
    setForm((prev) => ({
      ...prev,
      navLinks: prev.navLinks
        .filter((_, idx) => idx !== index)
        .map((item, idx) => ({ ...item, order: idx + 1 })),
    }));
    setLocalDirty(true);
  };

  const validateHeader = (strict) => {
    if (form.logoUrl.trim() && !isValidTargetLink(form.logoUrl)) {
      return 'Company logo path must start with / or http(s)://.';
    }
    if (form.ctaLink.trim() && !isValidTargetLink(form.ctaLink)) {
      return 'Get Quote button destination must start with /, #, http(s)://, mailto:, or tel:.';
    }

    const seenLabels = new Set();
    for (let i = 0; i < form.navLinks.length; i += 1) {
      const link = form.navLinks[i];
      const label = link.label.trim();
      const url = link.url.trim();
      if (label) {
        const lower = link.label.trim().toLowerCase();
        if (seenLabels.has(lower)) {
          return `Duplicate navigation item "${label}" found.`;
        }
        seenLabels.add(lower);
      }
      if (url && !isValidTargetLink(url)) {
        return `Navigation link "${label || `#${i + 1}`}" has an invalid destination URL.`;
      }
      if (strict) {
        if (!label) return `Navigation item #${i + 1} requires a label before publishing.`;
        if (!url) return `Navigation item "${label}" requires a destination URL before publishing.`;
      }
    }

    if (strict) {
      if (!form.companyName.trim() || form.companyName.trim().length < 2) {
        return 'Company name must be at least 2 characters before publishing.';
      }
      if (form.showTopBar && form.showLocation && !form.locationText.trim()) {
        return 'Location text is required when location visibility is enabled.';
      }
      if (form.showTopBar && form.showEmail) {
        if (
          !form.contactEmail.trim() ||
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactEmail.trim())
        ) {
          return 'A valid contact email address is required when email visibility is enabled.';
        }
      }
      if (form.showTopBar && form.showAnnouncement && !form.announcementText.trim()) {
        return 'Announcement text is required when announcement visibility is enabled.';
      }
      if (form.showCta && (!form.ctaText.trim() || !form.ctaLink.trim())) {
        return 'Get Quote button requires both text and destination URL when visible.';
      }
    }
    return '';
  };

  const submitHeader = async (action) => {
    setError('');
    setSuccess('');

    const validationError = validateHeader(action === 'publish');
    if (validationError) {
      setError(validationError);
      return;
    }

    setSavingAction(action);
    try {
      const payload = {
        ...form,
        locationText: form.locationText.trim(),
        contactEmail: form.contactEmail.trim(),
        announcementText: form.announcementText.trim(),
        logoUrl: form.logoUrl.trim(),
        companyName: form.companyName.trim(),
        tagline: form.tagline.trim(),
        ctaText: form.ctaText.trim(),
        ctaLink: form.ctaLink.trim(),
        navLinks: form.navLinks.map((link, idx) => ({
          ...link,
          label: link.label.trim(),
          url: link.url.trim(),
          order: idx + 1,
        })),
      };

      const res = await apiClient.put('/settings', {
        headerAction: action,
        headerSection: payload,
      });

      const updated = res.data?.data;
      setLocalDirty(false);

      if (action === 'draft') {
        setMeta((prev) => ({
          ...prev,
          hasUnpublishedChanges: true,
          draftUpdatedAt: updated?.headerDraft?.updatedAt || new Date().toISOString(),
        }));
        setSuccess(
          res.data?.message ||
            'Header draft saved! Live homepage remains unchanged until you publish.'
        );
      } else {
        setMeta({
          hasUnpublishedChanges: false,
          draftUpdatedAt: null,
          publishedAt: updated?.headerPublishedAt || new Date().toISOString(),
        });
        await refreshBrandLogo();
        setSuccess(
          res.data?.message ||
            'Header configuration published! Refresh the public website to verify live changes.'
        );
      }
    } catch (err) {
      setError(err.response?.data?.message || `Failed to ${action} header settings.`);
    } finally {
      setSavingAction('');
    }
  };

  const handleDiscardDraft = async () => {
    if (!window.confirm('Discard unpublished header draft and restore currently published header?')) {
      return;
    }
    setSavingAction('discard');
    setError('');
    setSuccess('');
    try {
      const res = await apiClient.put('/settings', { headerAction: 'discard-draft' });
      const data = res.data?.data;
      if (data?.headerSection) {
        setForm(normalizeHeaderState(data.headerSection));
      }
      setMeta((prev) => ({
        ...prev,
        hasUnpublishedChanges: false,
        draftUpdatedAt: null,
      }));
      setLocalDirty(false);
      setSuccess('Header draft discarded. Editor restored to published configuration.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to discard header draft.');
    } finally {
      setSavingAction('');
    }
  };

  if (loading) {
    return <LoadingState message="Loading header configuration..." />;
  }

  const activeTopBarTheme =
    TOP_BAR_THEME_OPTIONS.find((t) => t.key === form.topBarTheme) || TOP_BAR_THEME_OPTIONS[0];
  const activeHeaderBg =
    HEADER_BG_OPTIONS.find((b) => b.key === form.headerBackground) || HEADER_BG_OPTIONS[0];
  const visibleNavLinks = form.navLinks.filter((l) => l.isActive !== false);

  return (
    <div className="space-y-6">
      {/* Status & Actions Header */}
      <div className="admin-card p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <PanelTop className="w-5 h-5 text-accent" />
            <h4 className="text-lg font-bold text-slate-900">Website Header Management</h4>
            {meta.hasUnpublishedChanges ? (
              <span className="inline-flex items-center gap-1.5 bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold px-2.5 py-0.5 rounded-md">
                <Clock className="w-3.5 h-3.5" />
                Unpublished Draft
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold px-2.5 py-0.5 rounded-md">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Published Live
              </span>
            )}
            {localDirty && (
              <span className="inline-flex items-center gap-1 bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold px-2.5 py-0.5 rounded-md">
                Unsaved Edits
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500">
            {meta.hasUnpublishedChanges && meta.draftUpdatedAt
              ? `Draft saved on ${new Date(meta.draftUpdatedAt).toLocaleString('en-IN')}. Click Publish to update the live header.`
              : meta.publishedAt
                ? `Last published on ${new Date(meta.publishedAt).toLocaleString('en-IN')}.`
                : 'Customize announcement bar, brand logo, navigation links, appearance, and Get Quote CTA.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowPreview((p) => !p)}
            className="admin-btn-secondary text-xs sm:text-sm px-3.5 py-2"
          >
            <Eye className="w-4 h-4" />
            {showPreview ? 'Hide Preview' : 'Show Preview'}
          </button>

          {meta.hasUnpublishedChanges && (
            <button
              type="button"
              onClick={handleDiscardDraft}
              disabled={Boolean(savingAction)}
              className="admin-btn-danger px-3.5 py-2"
            >
              <RotateCcw className="w-4 h-4" />
              Discard Draft
            </button>
          )}

          <button
            type="button"
            onClick={() => submitHeader('draft')}
            disabled={Boolean(savingAction)}
            className="admin-btn-soft px-4 py-2 text-xs sm:text-sm"
          >
            {savingAction === 'draft' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Save Draft
          </button>

          <button
            type="button"
            onClick={() => submitHeader('publish')}
            disabled={Boolean(savingAction)}
            className="admin-btn-primary text-xs sm:text-sm px-5 py-2"
          >
            {savingAction === 'publish' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            Publish
          </button>
        </div>
      </div>

      <AlertBanner type="success" message={success} />
      <AlertBanner type="error" message={error} />

      {/* Live Preview */}
      {showPreview && (
        <div className="admin-card overflow-hidden">
          <div className="px-5 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs font-semibold text-slate-600">
            <span>Live Header Preview ({form.stickyHeader ? 'Sticky Top' : 'Standard Scroll'})</span>
            <button
              type="button"
              onClick={() => setPreviewMobileOpen((p) => !p)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-slate-200 text-primary hover:border-primary text-[11px]"
            >
              {previewMobileOpen ? <X className="w-3 h-3" /> : <Menu className="w-3 h-3" />}
              {previewMobileOpen ? 'Close Mobile Drawer' : 'Preview Mobile Menu'}
            </button>
          </div>

          <div className={activeHeaderBg.previewClass}>
            {form.showTopBar &&
              (form.showLocation || form.showEmail || form.showAnnouncement) && (
                <div className={`${activeTopBarTheme.previewClass} text-xs py-2 px-4 sm:px-6`}>
                  <div className="flex flex-wrap justify-between items-center gap-2">
                    <div className="flex flex-wrap items-center gap-4">
                      {form.showLocation && (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-sky-300" />
                          {form.locationText}
                        </span>
                      )}
                      {form.showEmail && (
                        <span className="inline-flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-sky-300" />
                          {form.contactEmail}
                        </span>
                      )}
                    </div>
                    {form.showAnnouncement && (
                      <span className="inline-flex items-center gap-1.5 text-sky-200 font-medium">
                        <ShieldCheck className="w-3.5 h-3.5 text-sky-300" />
                        {form.announcementText}
                      </span>
                    )}
                  </div>
                </div>
              )}

            <div className="px-4 sm:px-6">
              <div className="flex items-center justify-between h-16">
                <div className="inline-flex items-center flex-shrink-0">
                  {form.showLogo && resolvedLogoSrc && !previewLogoError ? (
                    <img
                      src={resolvedLogoSrc}
                      alt={form.companyName}
                      onError={() => setPreviewLogoError(true)}
                      className="h-10 sm:h-11 w-auto max-w-[220px] object-contain block"
                    />
                  ) : (
                    <span className="font-bold text-sm sm:text-base text-primary">
                      {form.companyName}
                    </span>
                  )}
                </div>

                <div className="hidden md:flex items-center gap-1">
                  {visibleNavLinks.map((link, idx) => (
                    <span
                      key={link.id || idx}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                        idx === 0
                          ? 'bg-blue-50 text-primary font-semibold'
                          : 'text-slate-600'
                      }`}
                    >
                      {link.label}
                    </span>
                  ))}
                </div>

                {form.showCta && (
                  <span className="hidden md:inline-flex items-center gap-1.5 bg-primary text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-sm">
                    {form.ctaText}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                )}
              </div>
            </div>

            {previewMobileOpen && (
              <div className="border-t border-slate-200 bg-white px-4 py-3 space-y-1.5">
                {visibleNavLinks.map((link, idx) => (
                  <div
                    key={link.id || idx}
                    className={`px-3 py-2 rounded-lg text-xs font-medium ${
                      idx === 0 ? 'bg-blue-50 text-primary font-semibold' : 'text-slate-700'
                    }`}
                  >
                    {link.label}{' '}
                    <span className="text-[10px] text-slate-400">({link.url})</span>
                  </div>
                ))}
                {form.showCta && (
                  <div className="pt-2">
                    <span className="block w-full text-center bg-primary text-white font-semibold py-2 rounded-lg text-xs">
                      {form.ctaText}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 1. Top Announcement Bar Settings */}
      <div className="admin-card p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h5 className="font-bold text-slate-900">1. Top Announcement Bar</h5>
            <p className="text-xs text-slate-500">
              Control top utility bar text, contact info, visibility toggles, and background color
            </p>
          </div>
          <label className="inline-flex items-center gap-2 cursor-pointer text-sm font-semibold text-primary">
            <input
              type="checkbox"
              checked={form.showTopBar}
              onChange={(e) => updateField('showTopBar', e.target.checked)}
              className="w-4 h-4 accent-primary rounded"
            />
            <span>Show Top Announcement Bar</span>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="admin-label mb-0">Location Text</label>
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.showLocation}
                  onChange={(e) => updateField('showLocation', e.target.checked)}
                  className="accent-primary rounded"
                />
                Visible
              </label>
            </div>
            <input
              type="text"
              value={form.locationText}
              onChange={(e) => updateField('locationText', e.target.value)}
              placeholder="Bhopal, Madhya Pradesh, India"
              className="admin-input"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="admin-label mb-0">Contact Email</label>
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.showEmail}
                  onChange={(e) => updateField('showEmail', e.target.checked)}
                  className="accent-primary rounded"
                />
                Visible
              </label>
            </div>
            <input
              type="email"
              value={form.contactEmail}
              onChange={(e) => updateField('contactEmail', e.target.value)}
              placeholder="info@itsolutionzonebpl.org"
              className="admin-input"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="admin-label mb-0">Right-Side Announcement Text</label>
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.showAnnouncement}
                  onChange={(e) => updateField('showAnnouncement', e.target.checked)}
                  className="accent-primary rounded"
                />
                Visible
              </label>
            </div>
            <input
              type="text"
              value={form.announcementText}
              onChange={(e) => updateField('announcementText', e.target.value)}
              placeholder="GeM & Corporate IT Supply Partner"
              className="admin-input"
            />
          </div>

          <div className="space-y-2">
            <label className="admin-label">Top Bar Color &amp; Phone Visibility</label>
            <div className="flex flex-wrap gap-2">
              {TOP_BAR_THEME_OPTIONS.map((theme) => (
                <button
                  key={theme.key}
                  type="button"
                  onClick={() => updateField('topBarTheme', theme.key)}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                    form.topBarTheme === theme.key
                      ? 'border-primary bg-blue-50 text-primary'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <span className={`w-3.5 h-3.5 rounded-full ${theme.swatch}`} />
                  {theme.label}
                </button>
              ))}
            </div>
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={form.showPhone}
                onChange={(e) => updateField('showPhone', e.target.checked)}
                className="accent-primary rounded"
              />
              Show Company Phone Number in Top Bar (if set in Company &amp; WhatsApp)
            </label>
          </div>
        </div>
      </div>

      {/* 2. Main Header & Brand Identity */}
      <div className="admin-card p-6 space-y-5">
        <div className="border-b border-slate-100 pb-4">
          <h5 className="font-bold text-slate-900">2. Main Header, Logo &amp; Appearance</h5>
          <p className="text-xs text-slate-500">
            Select logo via Image Manager, configure accessibility metadata, and customize header surface appearance
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Logo Picker Panel */}
          <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-700">Company Logo</span>
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.showLogo}
                  onChange={(e) => updateField('showLogo', e.target.checked)}
                  className="accent-primary rounded"
                />
                Show Logo
              </label>
            </div>

            <div className="space-y-3">
              <div className="bg-white border border-slate-200 rounded-lg px-4 py-3 flex items-center justify-center min-h-[72px]">
                {resolvedLogoSrc && !previewLogoError ? (
                  <img
                    src={resolvedLogoSrc}
                    alt={form.companyName}
                    onError={() => setPreviewLogoError(true)}
                    className="max-h-14 w-auto max-w-full object-contain block"
                  />
                ) : (
                  <span className="font-bold text-sm text-primary">
                    {form.companyName || 'IT SOLUTION ZONE BHOPAL'}
                  </span>
                )}
              </div>

              <input
                ref={logoInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif"
                onChange={handleDirectLogoUpload}
                className="hidden"
              />

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  disabled={uploadingLogo}
                  className="admin-btn-primary text-xs px-3.5 py-2"
                >
                  {uploadingLogo ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Upload className="w-4 h-4" />
                  )}
                  {uploadingLogo ? 'Uploading...' : 'Upload Logo'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowPicker(true)}
                  className="admin-btn-secondary flex-1 text-xs px-3.5 py-2"
                >
                  <ImageIcon className="w-4 h-4 text-accent" />
                  Image Manager
                </button>
                {form.logoUrl && (
                  <button
                    type="button"
                    onClick={() => updateField('logoUrl', '')}
                    className="admin-btn-danger px-3 py-2"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Clear
                  </button>
                )}
              </div>
            </div>

            {previewLogoError && resolvedLogoSrc && (
              <p className="text-[11px] font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg px-2.5 py-1.5">
                Unable to load the current logo URL. Upload a new logo or select an image from Image Manager.
              </p>
            )}

            {(localDirty || meta.hasUnpublishedChanges) && form.logoUrl && (
              <p className="text-[11px] font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
                Publish or Save Draft to persist changes across Admin Panel and the public website.
              </p>
            )}

            <p className="text-[11px] text-slate-500 break-all">
              {form.logoUrl
                ? `Saved path: ${form.logoUrl}`
                : 'No logo selected. Upload a logo or choose from Image Manager.'}
            </p>
          </div>

          {/* Text & Appearance Inputs */}
          <div className="lg:col-span-7 space-y-4">
            <div>
              <label className="admin-label">
                Company Name (Image Alt Text &amp; Fallback) *
              </label>
              <input
                type="text"
                value={form.companyName}
                onChange={(e) => updateField('companyName', e.target.value)}
                placeholder="IT SOLUTION ZONE BHOPAL"
                className="admin-input"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="admin-label mb-0">Company Tagline / Location</label>
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.showTagline}
                    onChange={(e) => updateField('showTagline', e.target.checked)}
                    className="accent-primary rounded"
                  />
                  Visible
                </label>
              </div>
              <input
                type="text"
                value={form.tagline}
                onChange={(e) => updateField('tagline', e.target.value)}
                placeholder="Bhopal, Madhya Pradesh"
                className="admin-input"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="admin-label">Header Background Style</label>
                <select
                  value={form.headerBackground}
                  onChange={(e) => updateField('headerBackground', e.target.value)}
                  className="admin-select"
                >
                  {HEADER_BG_OPTIONS.map((opt) => (
                    <option key={opt.key} value={opt.key}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center pt-6">
                <label className="inline-flex items-center gap-2 cursor-pointer text-sm font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.stickyHeader}
                    onChange={(e) => updateField('stickyHeader', e.target.checked)}
                    className="w-4 h-4 accent-primary rounded"
                  />
                  <span>Sticky Header on Scroll</span>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Navigation Menu */}
      <div className="admin-card p-6 space-y-5">
        <div className="border-b border-slate-100 pb-4">
          <h5 className="font-bold text-slate-900">
            3. Navigation Menu ({form.navLinks.length} Items)
          </h5>
          <p className="text-xs text-slate-500">
            Edit navigation labels and URLs, reorder items, toggle active status, or add custom links. Applies to both desktop bar and mobile drawer.
          </p>
        </div>

        <div className="space-y-2.5">
          {form.navLinks.map((link, idx) => {
            const active = link.isActive !== false;
            return (
              <div
                key={link.id || idx}
                className={`border rounded-lg p-3 flex flex-col md:flex-row md:items-center gap-3 ${
                  active ? 'bg-slate-50/70 border-slate-200' : 'bg-slate-100 border-slate-200 opacity-75'
                }`}
              >
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => handleMoveNav(idx, -1)}
                    disabled={idx === 0}
                    className="p-1.5 rounded-md border border-slate-200 bg-white text-slate-600 hover:border-primary hover:text-primary disabled:opacity-30"
                    title="Move up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveNav(idx, 1)}
                    disabled={idx === form.navLinks.length - 1}
                    className="p-1.5 rounded-md border border-slate-200 bg-white text-slate-600 hover:border-primary hover:text-primary disabled:opacity-30"
                    title="Move down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-xs font-bold text-slate-500 w-6 text-center tabular-nums">
                    #{idx + 1}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 flex-1">
                  <input
                    type="text"
                    value={link.label}
                    onChange={(e) => handleNavChange(idx, 'label', e.target.value)}
                    placeholder="Menu Label (e.g. Products)"
                    className="admin-input"
                  />
                  <input
                    type="text"
                    value={link.url}
                    onChange={(e) => handleNavChange(idx, 'url', e.target.value)}
                    placeholder="URL (e.g. /products or https://...)"
                    className="admin-input font-mono text-xs"
                  />
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => handleNavChange(idx, 'isActive', !active)}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
                      active
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                        : 'bg-slate-200 border-slate-300 text-slate-700 hover:bg-slate-300'
                    }`}
                  >
                    {active ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" /> Active
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5" /> Hidden
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRemoveNavLink(idx)}
                    className="admin-btn-danger px-2.5 py-1.5"
                    title="Delete link"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Add Custom Link Form */}
        <div className="bg-blue-50/50 border border-blue-100 rounded-lg p-4 space-y-2.5">
          <span className="block text-xs font-bold text-primary uppercase tracking-wider">
            Add Custom Navigation Link
          </span>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={newNavLabel}
              onChange={(e) => setNewNavLabel(e.target.value)}
              placeholder="Link label (e.g., GeM Tenders)"
              className="admin-input flex-1"
            />
            <input
              type="text"
              value={newNavUrl}
              onChange={(e) => setNewNavUrl(e.target.value)}
              placeholder="Destination URL (e.g., /services or https://...)"
              className="admin-input flex-1"
            />
            <button type="button" onClick={handleAddNavLink} className="admin-btn-primary">
              <Plus className="w-4 h-4" />
              Add Link
            </button>
          </div>
        </div>
      </div>

      {/* 4. Get Quote Button Settings */}
      <div className="admin-card p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h5 className="font-bold text-slate-900">4. Get Quote Call-to-Action Button</h5>
            <p className="text-xs text-slate-500">
              Configure the primary header button text, URL, and visibility
            </p>
          </div>
          <label className="inline-flex items-center gap-2 cursor-pointer text-sm font-semibold text-primary">
            <input
              type="checkbox"
              checked={form.showCta}
              onChange={(e) => updateField('showCta', e.target.checked)}
              className="w-4 h-4 accent-primary rounded"
            />
            <span>Show Get Quote Button</span>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="admin-label">Button Text</label>
            <input
              type="text"
              value={form.ctaText}
              onChange={(e) => updateField('ctaText', e.target.value)}
              placeholder="Get Quote"
              className="admin-input"
            />
          </div>
          <div>
            <label className="admin-label">Destination URL</label>
            <input
              type="text"
              value={form.ctaLink}
              onChange={(e) => updateField('ctaLink', e.target.value)}
              placeholder="/contact"
              className="admin-input"
            />
          </div>
        </div>
      </div>

      {/* Bottom Action Footer */}
      <div className="admin-card p-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-slate-500">
          Save Draft stores header edits without affecting visitors; Publish updates the live header immediately.
        </p>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => submitHeader('draft')}
            disabled={Boolean(savingAction)}
            className="admin-btn-soft px-4 py-2 text-sm"
          >
            <Save className="w-4 h-4" />
            Save Draft
          </button>
          <button
            type="button"
            onClick={() => submitHeader('publish')}
            disabled={Boolean(savingAction)}
            className="admin-btn-primary px-5 py-2"
          >
            <Send className="w-4 h-4" />
            Publish Live
          </button>
        </div>
      </div>

      {showPicker && (
        <ImagePickerModal
          category="general"
          onSelect={(url) => {
            setPreviewLogoError(false);
            setForm((prev) => ({
              ...prev,
              logoUrl: url,
              showLogo: true,
            }));
            setLocalDirty(true);
            setShowPicker(false);
            setSuccess('Selected company logo from Image Manager. Save Draft or Publish Live to apply.');
          }}
          onClose={() => setShowPicker(false)}
        />
      )}
    </div>
  );
}
