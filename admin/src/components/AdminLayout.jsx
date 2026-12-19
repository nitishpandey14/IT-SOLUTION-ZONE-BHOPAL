import { useEffect, useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  Wrench,
  Mail,
  Image as ImageIcon,
  Globe,
  Sparkles,
  Handshake,
  Building2,
  Award,
  PanelTop,
  ChevronDown,
  ChevronUp,
  Settings,
  UserCircle,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import BrandLogo from './BrandLogo';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Products', href: '/products', icon: Package },
  { name: 'Categories', href: '/categories', icon: FolderTree },
  { name: 'Services', href: '/services', icon: Wrench },
  { name: 'Enquiries', href: '/enquiries', icon: Mail },
  { name: 'Image Manager', href: '/images', icon: ImageIcon },
  {
    name: 'Website Content',
    href: '/website-content',
    icon: Globe,
    children: [
      { name: 'Header Management', href: '/website-content/header', icon: PanelTop },
      { name: 'Hero Section', href: '/website-content/hero', icon: Sparkles },
      { name: 'Technology Partners', href: '/website-content/partners', icon: Handshake },
      { name: 'Industries We Serve', href: '/website-content/industries', icon: Building2 },
      { name: 'Why Choose Us', href: '/website-content/why-choose-us', icon: Award },
      { name: 'About & SEO', href: '/website-content', icon: Globe },
    ],
  },
  { name: 'Company & WhatsApp', href: '/settings', icon: Settings },
  { name: 'Admin Profile', href: '/profile', icon: UserCircle },
];

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [websiteMenuOpen, setWebsiteMenuOpen] = useState(() =>
    location.pathname.startsWith('/website-content')
  );

  useEffect(() => {
    if (location.pathname.startsWith('/website-content')) {
      setWebsiteMenuOpen(true);
    }
  }, [location.pathname]);

  const frontendUrl = import.meta.env.VITE_FRONTEND_URL || 'http://localhost:5173';

  const currentTitle =
    location.pathname === '/website-content/header'
      ? 'Website Content — Header Management'
      : location.pathname === '/website-content/hero'
        ? 'Website Content — Hero Section'
        : location.pathname === '/website-content/partners'
          ? 'Website Content — Technology Partners'
          : location.pathname === '/website-content/industries'
            ? 'Website Content — Industries We Serve'
            : location.pathname === '/website-content/why-choose-us'
              ? 'Website Content — Why Choose Us'
              : navigation.find((item) => location.pathname.startsWith(item.href))?.name || 'Admin Console';

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const adminInitials = String(admin?.name || 'A')
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  const sidebarContent = (
    <div className="flex flex-col h-full bg-primary text-slate-200 border-r border-slate-900/20">
      {/* Brand Slot */}
      <div className="px-4 py-4 border-b border-white/10 flex items-center gap-2">
        <Link
          to="/dashboard"
          onClick={() => setSidebarOpen(false)}
          aria-label="IT SOLUTION ZONE BHOPAL Dashboard"
          className="flex-1 bg-white rounded-lg px-3 py-2 flex items-center justify-center shadow-sm hover:opacity-95 transition-opacity"
        >
          <BrandLogo className="h-8 w-auto max-w-full object-contain block" />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-2 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navigation.map((item) => {
          const Icon = item.icon;
          const active = location.pathname.startsWith(item.href);

          if (item.children) {
            return (
              <div key={item.href} className="space-y-1">
                <button
                  type="button"
                  onClick={() => setWebsiteMenuOpen((prev) => !prev)}
                  aria-expanded={websiteMenuOpen}
                  className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? 'bg-accent text-white shadow-sm'
                      : 'text-slate-200 hover:bg-white/[0.08] hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    <span className="truncate">{item.name}</span>
                  </span>
                  {websiteMenuOpen ? (
                    <ChevronUp className="w-4 h-4 flex-shrink-0 opacity-85" />
                  ) : (
                    <ChevronDown className="w-4 h-4 flex-shrink-0 opacity-85" />
                  )}
                </button>

                {websiteMenuOpen && (
                  <div className="ml-3.5 pl-3 border-l border-white/15 space-y-0.5 py-0.5">
                    {item.children.map((child) => {
                      const ChildIcon = child.icon;
                      const childActive =
                        location.pathname === child.href ||
                        (child.href === '/website-content' &&
                          location.pathname === '/website-content/');
                      return (
                        <Link
                          key={child.href}
                          to={child.href}
                          onClick={() => setSidebarOpen(false)}
                          className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                            childActive
                              ? 'bg-white/20 text-white font-semibold shadow-sm'
                              : 'text-slate-300 hover:bg-white/[0.08] hover:text-white'
                          }`}
                        >
                          <ChildIcon className="w-3.5 h-3.5 flex-shrink-0" />
                          <span className="truncate">{child.name}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }

          return (
            <Link
              key={item.href}
              to={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? 'bg-accent text-white shadow-sm'
                  : 'text-slate-200 hover:bg-white/[0.08] hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span className="truncate">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Profile Summary & Sign Out */}
      <div className="p-3.5 border-t border-white/10 space-y-2.5">
        <div className="px-3 py-2.5 rounded-lg bg-white/[0.06] border border-white/10 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-accent/90 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
            {adminInitials || 'A'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-white truncate">
              {admin?.name || 'Administrator'}
            </p>
            <p className="text-[11px] text-slate-300 truncate">{admin?.email}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg bg-red-500/15 hover:bg-red-600 text-red-100 hover:text-white border border-red-400/20 text-xs sm:text-sm font-semibold transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50/90 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 flex-shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10 shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                {currentTitle}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-shrink-0">
            <a
              href={frontendUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 px-3 py-1.5 rounded-lg transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-accent" />
              <span className="hidden sm:inline">View Website</span>
            </a>
            <Link
              to="/profile"
              className="inline-flex items-center gap-2 bg-slate-100 hover:bg-slate-200/80 text-slate-800 text-xs font-semibold px-2.5 sm:px-3 py-1.5 rounded-lg transition-colors"
            >
              <span className="w-5 h-5 rounded-md bg-primary text-white text-[10px] font-bold flex items-center justify-center">
                {adminInitials || 'A'}
              </span>
              <span className="hidden sm:inline max-w-[140px] truncate">
                {admin?.name || 'Profile'}
              </span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
