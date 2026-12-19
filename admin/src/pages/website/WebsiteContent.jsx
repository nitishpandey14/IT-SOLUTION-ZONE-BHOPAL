import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Save,
  Sparkles,
  FileText,
  Handshake,
  Building2,
  Award,
  PanelTop,
  Loader2,
} from 'lucide-react';
import apiClient from '../../utils/api';
import { PageHeader, AlertBanner, LoadingState } from '../../components/ui/AdminUI';
import HeroSectionManager from './HeroSectionManager';
import PartnersManager from './PartnersManager';
import IndustriesManager from './IndustriesManager';
import WhyChooseUsManager from './WhyChooseUsManager';
import HeaderManager from './HeaderManager';

function resolveTabFromPath(pathname, fallback) {
  if (pathname.endsWith('/header')) return 'header';
  if (pathname.endsWith('/hero')) return 'hero';
  if (pathname.endsWith('/partners')) return 'partners';
  if (pathname.endsWith('/industries')) return 'industries';
  if (pathname.endsWith('/why-choose-us')) return 'why-choose-us';
  return fallback;
}

export default function WebsiteContent({ defaultTab = 'about' }) {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState(resolveTabFromPath(location.pathname, defaultTab));

  useEffect(() => {
    setActiveTab(resolveTabFromPath(location.pathname, defaultTab));
  }, [location.pathname, defaultTab]);

  const [content, setContent] = useState({
    aboutTitle: '',
    aboutDescription: '',
    mission: '',
    vision: '',
    statsPartners: '',
    footerDescription: '',
    seoTitle: '',
    seoDescription: '',
    socialLinks: {
      linkedin: '',
      facebook: '',
      twitter: '',
      instagram: '',
    },
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const loadContent = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiClient.get('/settings');
      const data = res.data?.data;
      if (data) {
        setContent({
          aboutTitle: data.aboutTitle || '',
          aboutDescription: data.aboutDescription || '',
          mission: data.mission || '',
          vision: data.vision || '',
          statsPartners: data.statsPartners || '',
          footerDescription: data.footerDescription || '',
          seoTitle: data.seoTitle || '',
          seoDescription: data.seoDescription || '',
          socialLinks: {
            linkedin: data.socialLinks?.linkedin || '',
            facebook: data.socialLinks?.facebook || '',
            twitter: data.socialLinks?.twitter || '',
            instagram: data.socialLinks?.instagram || '',
          },
        });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load website content.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContent();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('social.')) {
      const key = name.split('.')[1];
      setContent((prev) => ({
        ...prev,
        socialLinks: { ...prev.socialLinks, [key]: value },
      }));
    } else {
      setContent((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSaveContent = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccess('');
    setError('');
    try {
      await apiClient.put('/settings', content);
      setSuccess('Website content updated successfully!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save website content.');
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { key: 'header', label: 'Header Management', to: '/website-content/header', icon: PanelTop },
    { key: 'hero', label: 'Hero Section', to: '/website-content/hero', icon: Sparkles },
    { key: 'partners', label: 'Technology Partners', to: '/website-content/partners', icon: Handshake },
    { key: 'industries', label: 'Industries We Serve', to: '/website-content/industries', icon: Building2 },
    { key: 'why-choose-us', label: 'Why Choose Us', to: '/website-content/why-choose-us', icon: Award },
    { key: 'about', label: 'About, SEO & Footer', to: '/website-content', icon: FileText },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <PageHeader
        title="Website Content Management"
        subtitle="Manage header navigation, homepage sections, partners, About story, SEO metadata, and footer summary"
      />

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const selected = activeTab === tab.key;
          return (
            <Link
              key={tab.key}
              to={tab.to}
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
                selected
                  ? 'bg-primary text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </Link>
          );
        })}
      </div>

      {activeTab === 'header' ? (
        <HeaderManager />
      ) : activeTab === 'hero' ? (
        <HeroSectionManager />
      ) : activeTab === 'partners' ? (
        <PartnersManager />
      ) : activeTab === 'industries' ? (
        <IndustriesManager />
      ) : activeTab === 'why-choose-us' ? (
        <WhyChooseUsManager />
      ) : loading ? (
        <LoadingState message="Loading website content..." />
      ) : (
        <>
          <AlertBanner type="success" message={success} />
          <AlertBanner type="error" message={error} />

          <form onSubmit={handleSaveContent} className="space-y-6">
            <div className="admin-card p-6 space-y-4">
              <h4 className="font-bold text-slate-900 border-b border-slate-100 pb-3">
                About Us, Mission &amp; Vision
              </h4>
              <div>
                <label className="admin-label">About Section Heading</label>
                <input
                  type="text"
                  name="aboutTitle"
                  value={content.aboutTitle}
                  onChange={handleChange}
                  className="admin-input"
                />
              </div>
              <div>
                <label className="admin-label">Company Overview</label>
                <textarea
                  name="aboutDescription"
                  rows={3}
                  value={content.aboutDescription}
                  onChange={handleChange}
                  className="admin-textarea"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="admin-label">Mission Statement</label>
                  <textarea
                    name="mission"
                    rows={3}
                    value={content.mission}
                    onChange={handleChange}
                    className="admin-textarea"
                  />
                </div>
                <div>
                  <label className="admin-label">Vision Statement</label>
                  <textarea
                    name="vision"
                    rows={3}
                    value={content.vision}
                    onChange={handleChange}
                    className="admin-textarea"
                  />
                </div>
              </div>
              <div className="max-w-xs">
                <label className="admin-label text-xs">About Page Partners Metric</label>
                <input
                  type="text"
                  name="statsPartners"
                  value={content.statsPartners}
                  onChange={handleChange}
                  className="admin-input"
                />
              </div>
            </div>

            <div className="admin-card p-6 space-y-4">
              <h4 className="font-bold text-slate-900 border-b border-slate-100 pb-3">
                Footer, Social Links &amp; SEO
              </h4>
              <div>
                <label className="admin-label">Footer Summary</label>
                <textarea
                  name="footerDescription"
                  rows={2}
                  value={content.footerDescription}
                  onChange={handleChange}
                  className="admin-textarea"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="admin-label text-xs">SEO Title</label>
                  <input
                    type="text"
                    name="seoTitle"
                    value={content.seoTitle}
                    onChange={handleChange}
                    className="admin-input"
                  />
                </div>
                <div>
                  <label className="admin-label text-xs">SEO Description</label>
                  <input
                    type="text"
                    name="seoDescription"
                    value={content.seoDescription}
                    onChange={handleChange}
                    className="admin-input"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="admin-label text-xs">LinkedIn URL</label>
                  <input
                    type="url"
                    name="social.linkedin"
                    value={content.socialLinks.linkedin}
                    onChange={handleChange}
                    placeholder="https://linkedin.com/..."
                    className="admin-input"
                  />
                </div>
                <div>
                  <label className="admin-label text-xs">Facebook URL</label>
                  <input
                    type="url"
                    name="social.facebook"
                    value={content.socialLinks.facebook}
                    onChange={handleChange}
                    placeholder="https://facebook.com/..."
                    className="admin-input"
                  />
                </div>
                <div>
                  <label className="admin-label text-xs">Instagram URL</label>
                  <input
                    type="url"
                    name="social.instagram"
                    value={content.socialLinks.instagram}
                    onChange={handleChange}
                    placeholder="https://instagram.com/..."
                    className="admin-input"
                  />
                </div>
              </div>
              <div className="pt-2">
                <button type="submit" disabled={saving} className="admin-btn-primary px-6 py-2.5">
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Saving Content...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" /> Save Website Content
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </>
      )}
    </div>
  );
}
