import { useEffect, useState } from 'react';
import {
  Newspaper,
  Bell,
  FileText,
  Briefcase,
  BookOpen,
  Building,
  Mail,
  Users,
  Sparkles,
  Inbox,
  PenSquare,
  MessageSquare,
  Send,
  Megaphone,
  Type,
  Info,
  ShieldCheck,
  Eye,
  Heart,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { apiRequest } from '../../services/api';
import EngagementAnalyticsPanel from '../components/EngagementAnalyticsPanel';

function StatCard({ card, onNavigateSection }) {
  const Icon = card.icon;
  return (
    <button
      type="button"
      onClick={() => onNavigateSection(card.section)}
      className="group relative bg-white border border-slate-200/90 hover:border-[#16627a]/50 rounded-xl p-3 sm:p-3.5 text-left shadow-2xs hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 flex flex-col justify-between gap-2 min-w-0"
    >
      <div className="flex items-start justify-between gap-1.5">
        <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${card.color}`}>
          <Icon size={16} />
        </div>
        <div className="flex items-center gap-1 min-w-0">
          {card.badge && (
            <span className={`text-[9px] sm:text-[10px] font-extrabold px-1.5 sm:px-2 py-0.5 rounded-full truncate max-w-[78px] sm:max-w-none ${card.badgeColor}`}>
              {card.badge}
            </span>
          )}
          <ArrowRight
            size={13}
            className="text-slate-300 group-hover:text-[#16627a] group-hover:translate-x-0.5 transition-all flex-shrink-0"
          />
        </div>
      </div>

      <div className="min-w-0">
        <div className="text-[18px] sm:text-[20px] font-black text-slate-900 leading-none tracking-tight">
          {card.count}
        </div>
        <div className="text-[11.5px] sm:text-[12px] font-bold text-slate-700 mt-1 group-hover:text-[#16627a] transition-colors truncate">
          {card.label}
        </div>
        {card.sub && (
          <div className="text-[10px] sm:text-[10.5px] text-slate-400 mt-0.5 truncate">{card.sub}</div>
        )}
      </div>
    </button>
  );
}

export default function DashboardOverview({ onNavigateSection }) {
  const [stats, setStats] = useState(null);
  const [recentInquiries, setRecentInquiries] = useState([]);
  const [recentApplications, setRecentApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [statsRes, inqRes, appRes] = await Promise.all([
          apiRequest('/api/admin/stats'),
          apiRequest('/api/inquiries'),
          apiRequest('/api/jobs/applications/list'),
        ]);
        if (!active) return;
        setStats(statsRes.data);
        setRecentInquiries((inqRes.data || []).slice(0, 4));
        setRecentApplications((appRes.data || []).slice(0, 4));
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="p-10 text-center text-slate-500 text-[13px] font-medium">
        Loading live dashboard metrics from MySQL...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-xl text-red-700 text-[13px] flex items-center gap-2">
        <AlertTriangle size={18} />
        <span>Failed to load dashboard overview: {error}</span>
      </div>
    );
  }

  const editorialCards = [
    {
      label: 'Total Post Views',
      count: (stats?.totalViews ?? 0).toLocaleString(),
      sub: `News ${(stats?.newsViewsCount ?? 0).toLocaleString()} • Blogs ${(stats?.blogViewsCount ?? 0).toLocaleString()}`,
      badge: stats?.todayViews > 0 ? `+${stats.todayViews} today` : null,
      badgeColor: 'bg-teal-100 text-teal-800',
      icon: Eye,
      color: 'bg-[#e4eff3] text-[#16627a]',
      section: 'news',
    },
    {
      label: 'Total Post Likes',
      count: (stats?.totalLikes ?? 0).toLocaleString(),
      sub: `News ${(stats?.newsLikesCount ?? 0).toLocaleString()} • Blogs ${(stats?.blogLikesCount ?? 0).toLocaleString()}`,
      badge: stats?.todayLikes > 0 ? `+${stats.todayLikes} today` : null,
      badgeColor: 'bg-rose-100 text-rose-700',
      icon: Heart,
      color: 'bg-rose-50 text-rose-600',
      section: 'blog',
    },
    {
      label: 'News & Notices',
      count: stats?.newsCount ?? 0,
      sub: 'Published circulars & articles',
      icon: Newspaper,
      color: 'bg-[#e4eff3] text-[#16627a]',
      section: 'news',
    },
    {
      label: 'Hero Selection',
      count: stats?.heroCount ?? 0,
      sub: 'Featured homepage cards',
      icon: Sparkles,
      color: 'bg-purple-50 text-purple-600',
      section: 'hero',
    },
    {
      label: 'Ticker Notices',
      count: stats?.tickerCount ?? 0,
      sub: 'Moving notice bar items',
      icon: Bell,
      color: 'bg-red-50 text-red-600',
      section: 'ticker',
    },
    {
      label: 'Blog Studio',
      count: stats?.blogsCount ?? 0,
      sub: 'Editorial & community posts',
      icon: PenSquare,
      color: 'bg-teal-50 text-teal-700',
      section: 'blog',
    },
    {
      label: 'Research Papers',
      count: stats?.researchCount ?? 0,
      sub: 'Scientific & clinical studies',
      icon: FileText,
      color: 'bg-indigo-50 text-indigo-600',
      section: 'research',
    },
    {
      label: 'Study & Colleges',
      count: `${stats?.studyCount ?? 0} / ${stats?.collegesCount ?? 0}`,
      sub: 'Syllabus tabs & colleges',
      icon: BookOpen,
      color: 'bg-amber-50 text-amber-600',
      section: 'study',
    },
    {
      label: 'News Comments',
      count: stats?.newsCommentsCount ?? 0,
      sub: 'Reader comments on news',
      icon: MessageSquare,
      color: 'bg-sky-50 text-sky-700',
      section: 'news-comments',
    },
    {
      label: 'Blog Comments',
      count: stats?.blogCommentsCount ?? 0,
      sub: 'Reader comments on blogs',
      icon: MessageSquare,
      color: 'bg-violet-50 text-violet-700',
      section: 'comments',
    },
  ];

  const operationsCards = [
    {
      label: 'Jobs & Applications',
      count: `${stats?.jobsCount ?? 0} / ${stats?.applicationsCount ?? 0}`,
      sub: 'Active roles & applicants',
      badge: stats?.pendingApplicationsCount > 0 ? `${stats.pendingApplicationsCount} pending` : null,
      badgeColor: 'bg-amber-100 text-amber-800',
      icon: Briefcase,
      color: 'bg-[#eef5ea] text-[#5d8557]',
      section: 'jobs',
    },
    {
      label: 'Story Pitches',
      count: stats?.pendingPitchesCount ?? 0,
      sub: 'Pending community submissions',
      badge: stats?.pendingPitchesCount > 0 ? 'Needs review' : null,
      badgeColor: 'bg-orange-100 text-orange-700',
      icon: Inbox,
      color: 'bg-orange-50 text-orange-600',
      section: 'pitches',
    },
    {
      label: 'Newsletter',
      count: stats?.newsletterSubscribersCount ?? 0,
      sub: `${stats?.newsletterCampaignsCount ?? 0} sent campaigns`,
      icon: Send,
      color: 'bg-emerald-50 text-emerald-700',
      section: 'newsletter',
    },
    {
      label: 'Inquiries',
      count: stats?.inquiriesCount ?? 0,
      sub: 'Press & contact messages',
      badge: stats?.unreadInquiriesCount > 0 ? `${stats.unreadInquiriesCount} new` : null,
      badgeColor: 'bg-rose-100 text-rose-700',
      icon: Mail,
      color: 'bg-rose-50 text-rose-600',
      section: 'inquiries',
    },
    {
      label: 'Ad Banners',
      count: `${stats?.activeAdsCount ?? 0} / ${stats?.adBannersCount ?? 0}`,
      sub: 'Active / total ad slots',
      icon: Megaphone,
      color: 'bg-yellow-50 text-yellow-700',
      section: 'ads',
    },
    {
      label: 'About Page',
      count: stats?.aboutMilestonesCount ?? 0,
      sub: 'Timeline milestones & bio',
      icon: Info,
      color: 'bg-cyan-50 text-cyan-700',
      section: 'about',
    },
    {
      label: 'Site Text & Pages',
      count: stats?.siteSectionsCount ?? 0,
      sub: 'Editable site text sections',
      icon: Type,
      color: 'bg-slate-100 text-slate-700',
      section: 'site-text',
    },
    {
      label: 'Email Settings',
      count: stats?.smtpConfigured ? 'Active' : 'Setup',
      sub: stats?.smtpConfigured ? 'Gmail SMTP configured' : 'Add SMTP password',
      badge: stats?.smtpConfigured ? 'SMTP OK' : 'Action needed',
      badgeColor: stats?.smtpConfigured ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800',
      icon: ShieldCheck,
      color: 'bg-blue-50 text-blue-700',
      section: 'email-settings',
    },
    {
      label: 'Account & Users',
      count: stats?.usersCount ?? 0,
      sub: 'Registered members & admin',
      icon: Users,
      color: 'bg-zinc-100 text-zinc-700',
      section: 'account',
    },
  ];

  return (
    <div className="space-y-5">
      {/* Welcome Control Banner */}
      <div className="bg-gradient-to-br from-[#094454] via-[#105368] to-[#16627a] rounded-2xl p-4 sm:p-5 text-white shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[10px] sm:text-[10.5px] font-bold uppercase tracking-widest bg-white/15 px-2.5 py-0.5 rounded-full mb-2">
            <CheckCircle2 size={12} className="text-emerald-300" />
            <span>MySQL Connected & Live</span>
          </div>
          <h2 className="text-lg sm:text-xl font-extrabold tracking-tight">
            Nepal Pharma Times Control Center
          </h2>
          <p className="text-[12px] text-white/80 mt-1 max-w-2xl leading-relaxed">
            Click any card below to jump straight into managing content, comments, careers, newsletters, ads, and site settings.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => onNavigateSection('news')}
            className="bg-white text-[#16627a] hover:bg-slate-100 text-[11.5px] font-extrabold px-3 py-1.5 rounded-lg shadow-xs transition-colors"
          >
            + Publish News
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('blog')}
            className="bg-white/15 hover:bg-white/25 text-white text-[11.5px] font-bold px-3 py-1.5 rounded-lg transition-colors"
          >
            + Write Blog
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('jobs')}
            className="bg-white/15 hover:bg-white/25 text-white text-[11.5px] font-bold px-3 py-1.5 rounded-lg transition-colors"
          >
            + Post Job
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('site-text')}
            className="bg-white/15 hover:bg-white/25 text-white text-[11.5px] font-bold px-3 py-1.5 rounded-lg transition-colors"
          >
            Edit Site Texts
          </button>
        </div>
      </div>

      {/* Section 1: Editorial & Publishing */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-[11.5px] font-extrabold uppercase tracking-wider text-slate-500">
            Editorial & Publishing
          </h3>
          <span className="text-[11px] text-slate-400 font-medium">10 modules</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-5 gap-2.5 sm:gap-3">
          {editorialCards.map((card) => (
            <StatCard key={card.label} card={card} onNavigateSection={onNavigateSection} />
          ))}
        </div>
      </section>

      {/* Engagement Analytics: Daily / Monthly / Annual Views & Likes */}
      <EngagementAnalyticsPanel onNavigateSection={onNavigateSection} />

      {/* Section 2: Careers, Community & Site Operations */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-[11.5px] font-extrabold uppercase tracking-wider text-slate-500">
            Careers, Community & Operations
          </h3>
          <span className="text-[11px] text-slate-400 font-medium">9 modules</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-5 gap-2.5 sm:gap-3">
          {operationsCards.map((card) => (
            <StatCard key={card.section} card={card} onNavigateSection={onNavigateSection} />
          ))}
        </div>
      </section>

      {/* Recent Activity Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-slate-100">
            <h3 className="text-[13.5px] font-extrabold text-slate-900 flex items-center gap-2">
              <Mail size={16} className="text-[#16627a]" />
              Recent Press & Contact Inquiries
            </h3>
            <button
              type="button"
              onClick={() => onNavigateSection('inquiries')}
              className="text-[11.5px] font-bold text-[#16627a] hover:underline"
            >
              View All
            </button>
          </div>
          {recentInquiries.length === 0 ? (
            <p className="text-[12px] text-slate-400 py-4 text-center">No inquiries received yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentInquiries.map((inq) => (
                <div key={inq.id} className="py-2.5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[12.5px] font-bold text-slate-900 truncate">{inq.name}</div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {inq.inquiryType} • {inq.email}
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                      inq.status === 'new'
                        ? 'bg-red-50 text-red-600'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {inq.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-slate-100">
            <h3 className="text-[13.5px] font-extrabold text-slate-900 flex items-center gap-2">
              <Building size={16} className="text-[#5d8557]" />
              Recent Job Applications ({stats?.applicationsCount ?? 0})
            </h3>
            <button
              type="button"
              onClick={() => onNavigateSection('jobs')}
              className="text-[11.5px] font-bold text-[#16627a] hover:underline"
            >
              Manage Jobs
            </button>
          </div>
          {recentApplications.length === 0 ? (
            <p className="text-[12px] text-slate-400 py-4 text-center">No job applications submitted yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentApplications.map((app) => (
                <div key={app.id} className="py-2.5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[12.5px] font-bold text-slate-900 truncate">{app.applicantName}</div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {app.jobTitle} — {app.jobCompany}
                    </div>
                  </div>
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#eef5ea] text-[#5d8557]">
                    {app.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
