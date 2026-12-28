import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Sparkles,
  Bell,
  Layers,
  Newspaper,
  Microscope,
  Briefcase,
  BookOpen,
  PenSquare,
  Inbox,
  MessageSquare,
  Megaphone,
  Type,
  Mail,
  Send,
  Info,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { apiRequest, clearAuthToken, getAuthToken } from '../services/api';
import { useSiteData } from '../context/SiteDataContext';
import AdminLogin from './AdminLogin';
import AdminForgotPassword from './AdminForgotPassword';
import DashboardOverview from './sections/DashboardOverview';
import HeroManager from './sections/HeroManager';
import TickerManager from './sections/TickerManager';
import UpdatesManager from './sections/UpdatesManager';
import NewsManager from './sections/NewsManager';
import ResearchManager from './sections/ResearchManager';
import JobsManager from './sections/JobsManager';
import StudyManager from './sections/StudyManager';
import BlogManager from './sections/BlogManager';
import StoryPitchesManager from './sections/StoryPitchesManager';
import CommentsManager from './sections/CommentsManager';
import AboutManager from './sections/AboutManager';
import EmailSettingsManager from './sections/EmailSettingsManager';
import NewsletterManager from './sections/NewsletterManager';
import AdBannersManager from './sections/AdBannersManager';
import SiteTextEditor from './sections/SiteTextEditor';
import InquiriesManager from './sections/InquiriesManager';
import AccountSettings from './sections/AccountSettings';

const navItems = [
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'hero', label: 'Hero Selection', icon: Sparkles },
  { id: 'ticker', label: 'Ticker Notices', icon: Bell },
  { id: 'updates', label: 'DDA & Spotlight', icon: Layers },
  { id: 'news', label: 'News & Notices', icon: Newspaper },
  { id: 'news-comments', label: 'News Comments', icon: MessageSquare },
  { id: 'research', label: 'Research Papers', icon: Microscope },
  { id: 'jobs', label: 'Jobs & Applications', icon: Briefcase },
  { id: 'study', label: 'Study & Colleges', icon: BookOpen },
  { id: 'blog', label: 'Blog Studio', icon: PenSquare },
  { id: 'newsletter', label: 'Newsletter', icon: Send },
  { id: 'pitches', label: 'Story Pitches', icon: Inbox },
  { id: 'comments', label: 'Blog Comments', icon: MessageSquare },
  { id: 'about', label: 'About Page', icon: Info },
  { id: 'ads', label: 'Ad Banners', icon: Megaphone },
  { id: 'site-text', label: 'Site Text & Pages', icon: Type },
  { id: 'email-settings', label: 'Email Settings', icon: Send },
  { id: 'inquiries', label: 'Inquiries', icon: Mail },
  { id: 'account', label: 'Account & Users', icon: Settings },
];

export default function AdminApp() {
  const { refreshSiteData } = useSiteData();
  const location = useLocation();
  const isForgotPasswordRoute = location.pathname.replace(/\/+$/, '').endsWith('/forgot-password');
  const [admin, setAdmin] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(() => Boolean(getAuthToken()));
  const [activeSection, setActiveSection] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const notify = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3500);
  }, []);

  useEffect(() => {
    const token = getAuthToken();
    if (!token) return;
    apiRequest('/api/auth/admin/me')
      .then((res) => setAdmin(res.data))
      .catch(() => {
        clearAuthToken();
        setAdmin(null);
      })
      .finally(() => setCheckingAuth(false));
  }, []);

  const handleLogout = () => {
    clearAuthToken();
    setAdmin(null);
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center text-slate-600 text-sm font-semibold">
        Verifying admin session...
      </div>
    );
  }

  if (!admin) {
    if (isForgotPasswordRoute) {
      return <AdminForgotPassword />;
    }
    return <AdminLogin onLoginSuccess={(adminUser) => setAdmin(adminUser)} />;
  }

  if (isForgotPasswordRoute) {
    return <Navigate to="/admin" replace />;
  }

  const renderSection = () => {
    const props = {
      notify,
      onDataChanged: refreshSiteData,
      onNavigate: setActiveSection,
      onNavigateSection: setActiveSection,
    };

    switch (activeSection) {
      case 'overview':
        return <DashboardOverview {...props} />;
      case 'hero':
        return <HeroManager {...props} />;
      case 'ticker':
        return <TickerManager {...props} />;
      case 'updates':
        return <UpdatesManager {...props} />;
      case 'news':
        return <NewsManager {...props} />;
      case 'news-comments':
        return <CommentsManager {...props} kind="news" />;
      case 'research':
        return <ResearchManager {...props} />;
      case 'jobs':
        return <JobsManager {...props} />;
      case 'study':
        return <StudyManager {...props} />;
      case 'blog':
        return <BlogManager {...props} />;
      case 'newsletter':
        return <NewsletterManager {...props} />;
      case 'pitches':
        return <StoryPitchesManager {...props} />;
      case 'comments':
        return <CommentsManager {...props} />;
      case 'about':
        return <AboutManager {...props} />;
      case 'ads':
        return <AdBannersManager {...props} />;
      case 'site-text':
        return <SiteTextEditor {...props} />;
      case 'email-settings':
        return <EmailSettingsManager {...props} />;
      case 'inquiries':
        return <InquiriesManager {...props} />;
      case 'account':
        return <AccountSettings {...props} onAdminUpdated={setAdmin} />;
      default:
        return <DashboardOverview {...props} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-slate-900 text-slate-200 flex flex-col transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div>
            <div className="text-[14px] font-extrabold text-white tracking-tight">
              Nepal Pharma Times
            </div>
            <div className="text-[11px] text-teal-400 font-semibold">Admin Control Panel</div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 text-slate-400 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveSection(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-semibold transition-colors ${
                  active
                    ? 'bg-[#16627a] text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon size={16} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-800 space-y-2">
          <Link
            to="/"
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[12.5px] font-bold"
          >
            <ExternalLink size={14} />
            View Public Website
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-red-300 hover:bg-red-950/50 text-[12.5px] font-bold"
          >
            <LogOut size={14} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 px-5 py-3 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-1.5 rounded-md border border-slate-200 text-slate-600"
            >
              <Menu size={18} />
            </button>
            <span className="text-[13px] font-bold text-slate-500">
              {navItems.find((n) => n.id === activeSection)?.label || 'Dashboard'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <div className="text-[12.5px] font-extrabold text-slate-900">{admin.name}</div>
              <div className="text-[11px] text-slate-400">{admin.email}</div>
            </div>
            <div className="w-8 h-8 rounded-full bg-[#16627a] text-white flex items-center justify-center text-[12px] font-extrabold">
              {(admin.name || 'A').charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <main className="flex-1 p-5 md:p-7 max-w-6xl w-full mx-auto">{renderSection()}</main>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-[300] flex items-center gap-2 px-4 py-3 rounded-xl shadow-xl text-[13px] font-bold text-white ${
            toast.type === 'error' ? 'bg-red-600' : 'bg-emerald-600'
          }`}
        >
          {toast.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
