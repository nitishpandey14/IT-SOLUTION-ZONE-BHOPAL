import { useEffect, useState } from 'react';
import {
  Sparkles,
  Upload,
  Image as ImageIcon,
  Trash2,
  Save,
  Send,
  RotateCcw,
  CheckCircle2,
  Loader2,
  Building2,
  Headphones,
  ShieldCheck,
  ArrowRight,
  Clock,
  Eye,
} from 'lucide-react';
import apiClient, { resolveMediaUrl } from '../../utils/api';
import ImagePickerModal from '../../components/ImagePickerModal';
import { AlertBanner, LoadingState } from '../../components/ui/AdminUI';

const DEFAULT_HERO = {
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
};

const FEATURE_ICONS = [Building2, CheckCircle2, Headphones, ShieldCheck];

function normalizeHeroState(source = {}) {
  return {
    heroBadge: source.heroBadge ?? DEFAULT_HERO.heroBadge,
    heroTitle: source.heroTitle ?? DEFAULT_HERO.heroTitle,
    heroSubtitle: source.heroSubtitle ?? DEFAULT_HERO.heroSubtitle,
    heroCtaPrimary: source.heroCtaPrimary ?? DEFAULT_HERO.heroCtaPrimary,
    heroCtaPrimaryLink: source.heroCtaPrimaryLink ?? DEFAULT_HERO.heroCtaPrimaryLink,
    heroCtaSecondary: source.heroCtaSecondary ?? DEFAULT_HERO.heroCtaSecondary,
    heroCtaSecondaryLink: source.heroCtaSecondaryLink ?? DEFAULT_HERO.heroCtaSecondaryLink,
    heroImage: source.heroImage !== undefined ? source.heroImage : DEFAULT_HERO.heroImage,
    heroStats: [0, 1, 2].map((idx) => ({
      value: source.heroStats?.[idx]?.value ?? DEFAULT_HERO.heroStats[idx].value,
      label: source.heroStats?.[idx]?.label ?? DEFAULT_HERO.heroStats[idx].label,
    })),
    heroFeatures: [0, 1, 2, 3].map(
      (idx) => source.heroFeatures?.[idx] ?? DEFAULT_HERO.heroFeatures[idx]
    ),
  };
}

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

export default function HeroSectionManager() {
  const [form, setForm] = useState(DEFAULT_HERO);
  const [meta, setMeta] = useState({
    hasUnpublishedChanges: false,
    draftUpdatedAt: null,
    publishedAt: null,
  });
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [savingAction, setSavingAction] = useState('');
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [showPicker, setShowPicker] = useState(false);
  const [showPreview, setShowPreview] = useState(true);

  const loadHeroSettings = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiClient.get('/settings', { params: { includeDraft: 'true' } });
      const data = res.data?.data;
      if (data) {
        const hasDraft = Boolean(data.heroDraft?.hasUnpublishedChanges);
        const source = hasDraft ? data.heroDraft : data;
        setForm(normalizeHeroState(source));
        setMeta({
          hasUnpublishedChanges: hasDraft,
          draftUpdatedAt: data.heroDraft?.updatedAt || null,
          publishedAt: data.heroPublishedAt || data.updatedAt || null,
        });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load hero section settings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHeroSettings();
  }, []);

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleStatChange = (index, key, value) => {
    setForm((prev) => ({
      ...prev,
      heroStats: prev.heroStats.map((item, idx) =>
        idx === index ? { ...item, [key]: value } : item
      ),
    }));
  };

  const handleFeatureChange = (index, value) => {
    setForm((prev) => ({
      ...prev,
      heroFeatures: prev.heroFeatures.map((item, idx) => (idx === index ? value : item)),
    }));
  };

  const handleDirectUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError('');
    setSuccess('');
    try {
      const uploadForm = new FormData();
      uploadForm.append('image', file);
      uploadForm.append('category', 'banner');
      uploadForm.append('title', `Hero Image - ${file.name.replace(/\.[^/.]+$/, '')}`);

      const res = await apiClient.post('/images/upload', uploadForm, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const uploadedUrl = res.data?.url || res.data?.data?.url;
      if (uploadedUrl) {
        setForm((prev) => ({ ...prev, heroImage: uploadedUrl }));
        setSuccess('Hero image uploaded. Save Draft or Publish to apply changes.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload hero image.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleRemoveImage = () => {
    setForm((prev) => ({ ...prev, heroImage: '' }));
    setSuccess('Hero image removed from preview. Save Draft or Publish to apply.');
    setError('');
  };

  const validateBeforePublish = () => {
    if (!form.heroBadge.trim()) return 'Badge text is required.';
    if (form.heroTitle.trim().length < 5) return 'Main heading must be at least 5 characters.';
    if (form.heroSubtitle.trim().length < 10) return 'Description must be at least 10 characters.';
    if (!form.heroCtaPrimary.trim()) return 'Primary button text is required.';
    if (!isValidTargetLink(form.heroCtaPrimaryLink)) {
      return 'Primary button link must start with /, #, http://, https://, mailto:, or tel:.';
    }
    if (!form.heroCtaSecondary.trim()) return 'Secondary button text is required.';
    if (!isValidTargetLink(form.heroCtaSecondaryLink)) {
      return 'Secondary button link must start with /, #, http://, https://, mailto:, or tel:.';
    }
    if (form.heroImage.trim() && !isValidTargetLink(form.heroImage)) {
      return 'Hero image path must start with / or http(s)://.';
    }
    for (let i = 0; i < 3; i += 1) {
      if (!form.heroStats[i]?.value.trim() || !form.heroStats[i]?.label.trim()) {
        return `Statistic #${i + 1} requires both a value and a label.`;
      }
    }
    for (let i = 0; i < 4; i += 1) {
      if (!form.heroFeatures[i]?.trim()) {
        return `Feature label #${i + 1} cannot be empty.`;
      }
    }
    return '';
  };

  const submitHero = async (action) => {
    setError('');
    setSuccess('');

    if (action === 'publish') {
      const validationMsg = validateBeforePublish();
      if (validationMsg) {
        setError(validationMsg);
        return;
      }
    } else if (action === 'draft') {
      if (form.heroCtaPrimaryLink.trim() && !isValidTargetLink(form.heroCtaPrimaryLink)) {
        setError('Primary button link must be a valid route (/...) or URL.');
        return;
      }
      if (form.heroCtaSecondaryLink.trim() && !isValidTargetLink(form.heroCtaSecondaryLink)) {
        setError('Secondary button link must be a valid route (/...) or URL.');
        return;
      }
      if (form.heroImage.trim() && !isValidTargetLink(form.heroImage)) {
        setError('Hero image must be a valid path (/...) or URL.');
        return;
      }
    }

    setSavingAction(action);
    try {
      const res = await apiClient.put('/settings', {
        heroAction: action,
        ...form,
      });
      const updated = res.data?.data;
      if (action === 'draft') {
        setMeta((prev) => ({
          ...prev,
          hasUnpublishedChanges: true,
          draftUpdatedAt: updated?.heroDraft?.updatedAt || new Date().toISOString(),
        }));
        setSuccess(
          res.data?.message || 'Draft saved. Your live homepage remains unchanged until you publish.'
        );
      } else if (action === 'publish') {
        setMeta({
          hasUnpublishedChanges: false,
          draftUpdatedAt: null,
          publishedAt: updated?.heroPublishedAt || new Date().toISOString(),
        });
        setSuccess(
          res.data?.message || 'Hero section published! Refresh the public homepage to see your live changes.'
        );
      }
    } catch (err) {
      setError(err.response?.data?.message || `Failed to ${action} hero section.`);
    } finally {
      setSavingAction('');
    }
  };

  const handleDiscardDraft = async () => {
    if (!window.confirm('Discard unpublished hero draft and revert to currently published content?')) {
      return;
    }
    setSavingAction('discard');
    setError('');
    setSuccess('');
    try {
      const res = await apiClient.put('/settings', { heroAction: 'discard-draft' });
      const data = res.data?.data;
      if (data) {
        setForm(normalizeHeroState(data));
      }
      setMeta((prev) => ({
        ...prev,
        hasUnpublishedChanges: false,
        draftUpdatedAt: null,
      }));
      setSuccess('Draft discarded. Editor restored to published hero content.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to discard draft.');
    } finally {
      setSavingAction('');
    }
  };

  if (loading) {
    return <LoadingState message="Loading hero section configuration..." />;
  }

  return (
    <div className="space-y-6">
      {/* Status & Actions Header */}
      <div className="admin-card p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-accent" />
            <h4 className="text-lg font-bold text-slate-900">Homepage Hero Section</h4>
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
          </div>
          <p className="text-xs text-slate-500">
            {meta.hasUnpublishedChanges && meta.draftUpdatedAt
              ? `Draft saved on ${new Date(meta.draftUpdatedAt).toLocaleString('en-IN')}. Click Publish to push updates live.`
              : meta.publishedAt
                ? `Last published on ${new Date(meta.publishedAt).toLocaleString('en-IN')}.`
                : 'Edit hero copy, CTA buttons, image, 3 statistics, and 4 feature badges.'}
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
            onClick={() => submitHero('draft')}
            disabled={Boolean(savingAction) || uploading}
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
            onClick={() => submitHero('publish')}
            disabled={Boolean(savingAction) || uploading}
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

      {/* Live Visual Preview */}
      {showPreview && (
        <div className="admin-card overflow-hidden">
          <div className="bg-slate-50 px-5 py-2.5 border-b border-slate-200 flex items-center justify-between text-xs text-slate-600 font-semibold">
            <span>Live Hero Preview</span>
            <span>
              {meta.hasUnpublishedChanges ? 'Previewing Draft State' : 'Previewing Live Published State'}
            </span>
          </div>
          <div className="bg-gradient-to-br from-navy via-primary to-secondary text-white p-6 sm:p-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 text-sky-200 text-xs font-medium px-3 py-1 rounded-full">
                  <ShieldCheck className="w-3.5 h-3.5 text-sky-300" />
                  <span>{form.heroBadge || 'Badge Text'}</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold leading-tight text-white">
                  {form.heroTitle || 'Main Heading'}
                </h2>
                <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed">
                  {form.heroSubtitle || 'Hero description text'}
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <span className="inline-flex items-center gap-1.5 bg-white text-primary text-xs font-semibold px-4 py-2 rounded-lg">
                    {form.heroCtaPrimary || 'Primary CTA'}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                  <span className="inline-flex items-center justify-center border border-white/30 bg-white/10 text-white text-xs font-semibold px-4 py-2 rounded-lg">
                    {form.heroCtaSecondary || 'Secondary CTA'}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-3 pt-3 border-t border-white/15">
                  {form.heroStats.map((stat, idx) => (
                    <div key={idx}>
                      <p className="text-lg font-bold text-white">{stat.value || '-'}</p>
                      <p className="text-[11px] text-blue-200">{stat.label || '-'}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-xl overflow-hidden border border-white/15 bg-white/5">
                  {form.heroImage ? (
                    <img
                      src={resolveMediaUrl(form.heroImage)}
                      alt="Hero Preview"
                      className="w-full h-44 object-cover"
                    />
                  ) : (
                    <div className="h-36 flex flex-col items-center justify-center text-blue-200 text-xs bg-white/5 p-4 text-center">
                      <ImageIcon className="w-6 h-6 mb-1.5 opacity-60" />
                      <span>Hero image removed</span>
                    </div>
                  )}
                  <div className="p-3.5 bg-navy/85 border-t border-white/10 grid grid-cols-2 gap-2 text-[11px]">
                    {form.heroFeatures.map((label, idx) => {
                      const Icon = FEATURE_ICONS[idx] || ShieldCheck;
                      return (
                        <div key={idx} className="flex items-center gap-1.5 text-blue-100 truncate">
                          <Icon className="w-3.5 h-3.5 text-sky-400 flex-shrink-0" />
                          <span className="truncate">{label || `Feature ${idx + 1}`}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Editor Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Text & Buttons */}
        <div className="lg:col-span-7 space-y-6">
          <div className="admin-card p-6 space-y-4">
            <h5 className="font-bold text-slate-900 border-b border-slate-100 pb-3">
              Hero Text Content
            </h5>

            <div>
              <label htmlFor="heroBadge" className="admin-label">
                Small Badge Text *
              </label>
              <input
                id="heroBadge"
                type="text"
                name="heroBadge"
                value={form.heroBadge}
                onChange={handleFieldChange}
                placeholder="GeM Registered • Authorized Enterprise IT Supplier in Bhopal"
                className="admin-input"
              />
            </div>

            <div>
              <label htmlFor="heroTitle" className="admin-label">
                Main Heading *
              </label>
              <input
                id="heroTitle"
                type="text"
                name="heroTitle"
                value={form.heroTitle}
                onChange={handleFieldChange}
                placeholder="Enterprise IT Hardware, Networking & Infrastructure Solutions"
                className="admin-input"
              />
            </div>

            <div>
              <label htmlFor="heroSubtitle" className="admin-label">
                Description *
              </label>
              <textarea
                id="heroSubtitle"
                name="heroSubtitle"
                rows={3}
                value={form.heroSubtitle}
                onChange={handleFieldChange}
                placeholder="Trusted supplier for Government Departments, Corporate Enterprises..."
                className="admin-textarea"
              />
            </div>
          </div>

          <div className="admin-card p-6 space-y-4">
            <h5 className="font-bold text-slate-900 border-b border-slate-100 pb-3">
              Action Buttons (Labels &amp; Destination Links)
            </h5>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="heroCtaPrimary" className="admin-label text-xs">
                  Primary Button Text *
                </label>
                <input
                  id="heroCtaPrimary"
                  type="text"
                  name="heroCtaPrimary"
                  value={form.heroCtaPrimary}
                  onChange={handleFieldChange}
                  placeholder="Explore Products"
                  className="admin-input"
                />
              </div>
              <div>
                <label htmlFor="heroCtaPrimaryLink" className="admin-label text-xs">
                  Primary Button Link *
                </label>
                <input
                  id="heroCtaPrimaryLink"
                  type="text"
                  name="heroCtaPrimaryLink"
                  value={form.heroCtaPrimaryLink}
                  onChange={handleFieldChange}
                  placeholder="/products or https://..."
                  className="admin-input"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="heroCtaSecondary" className="admin-label text-xs">
                  Secondary Button Text *
                </label>
                <input
                  id="heroCtaSecondary"
                  type="text"
                  name="heroCtaSecondary"
                  value={form.heroCtaSecondary}
                  onChange={handleFieldChange}
                  placeholder="Request a Quote"
                  className="admin-input"
                />
              </div>
              <div>
                <label htmlFor="heroCtaSecondaryLink" className="admin-label text-xs">
                  Secondary Button Link *
                </label>
                <input
                  id="heroCtaSecondaryLink"
                  type="text"
                  name="heroCtaSecondaryLink"
                  value={form.heroCtaSecondaryLink}
                  onChange={handleFieldChange}
                  placeholder="/contact or https://..."
                  className="admin-input"
                />
              </div>
            </div>
          </div>

          <div className="admin-card p-6 space-y-4">
            <h5 className="font-bold text-slate-900 border-b border-slate-100 pb-3">
              Three Hero Statistics
            </h5>
            <div className="space-y-3">
              {form.heroStats.map((stat, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                  <span className="sm:col-span-2 text-xs font-bold text-slate-500">
                    Stat #{idx + 1}
                  </span>
                  <input
                    type="text"
                    aria-label={`Statistic ${idx + 1} value`}
                    value={stat.value}
                    onChange={(e) => handleStatChange(idx, 'value', e.target.value)}
                    placeholder="e.g., 14+"
                    className="admin-input sm:col-span-4 font-semibold"
                  />
                  <input
                    type="text"
                    aria-label={`Statistic ${idx + 1} label`}
                    value={stat.label}
                    onChange={(e) => handleStatChange(idx, 'label', e.target.value)}
                    placeholder="e.g., Years Experience"
                    className="admin-input sm:col-span-6"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Hero Image & 4 Feature Labels */}
        <div className="lg:col-span-5 space-y-6">
          <div className="admin-card p-6 space-y-4">
            <h5 className="font-bold text-slate-900 border-b border-slate-100 pb-3">
              Hero Showcase Image
            </h5>

            <div className="rounded-lg border border-slate-200 bg-slate-50 overflow-hidden h-52 flex items-center justify-center">
              {form.heroImage ? (
                <img
                  src={resolveMediaUrl(form.heroImage)}
                  alt="Hero showcase preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-center p-4 text-slate-400">
                  <ImageIcon className="w-8 h-8 mx-auto mb-2" />
                  <p className="text-xs font-medium">No hero image selected</p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <label className="admin-btn-primary text-xs px-3.5 py-2 cursor-pointer">
                {uploading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" /> Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="w-3.5 h-3.5" /> Upload New
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleDirectUpload}
                  disabled={uploading}
                  className="hidden"
                />
              </label>

              <button
                type="button"
                onClick={() => setShowPicker(true)}
                className="admin-btn-secondary text-xs px-3.5 py-2"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                {form.heroImage ? 'Replace from Library' : 'Choose from Library'}
              </button>

              {form.heroImage && (
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="admin-btn-danger px-3.5 py-2"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove
                </button>
              )}
            </div>

            <div>
              <label htmlFor="heroImage" className="admin-label text-xs">
                Image URL / Path
              </label>
              <input
                id="heroImage"
                type="text"
                name="heroImage"
                value={form.heroImage}
                onChange={handleFieldChange}
                placeholder="/uploads/... or /images/hero-infrastructure.jpg"
                className="admin-input text-xs"
              />
            </div>
          </div>

          <div className="admin-card p-6 space-y-4">
            <h5 className="font-bold text-slate-900 border-b border-slate-100 pb-3">
              Four Feature Labels Below Image
            </h5>
            <div className="space-y-3">
              {form.heroFeatures.map((label, idx) => {
                const Icon = FEATURE_ICONS[idx] || ShieldCheck;
                return (
                  <div key={idx} className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-blue-50 text-accent border border-blue-100 flex items-center justify-center flex-shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      aria-label={`Feature label ${idx + 1}`}
                      value={label}
                      onChange={(e) => handleFeatureChange(idx, e.target.value)}
                      placeholder={`Feature label #${idx + 1}`}
                      className="admin-input flex-1"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {showPicker && (
        <ImagePickerModal
          category="banner"
          onSelect={(url) => {
            setForm((prev) => ({ ...prev, heroImage: url }));
            setShowPicker(false);
            setSuccess('Hero image selected. Click Save Draft or Publish to apply.');
          }}
          onClose={() => setShowPicker(false)}
        />
      )}
    </div>
  );
}
