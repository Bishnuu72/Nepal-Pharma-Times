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
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { apiRequest } from '../../services/api';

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
      <div className="p-8 text-center text-slate-500 text-[13px]">
        Loading dashboard metrics from MySQL...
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

  const statCards = [
    { label: 'News & Notices', count: stats?.newsCount ?? 0, icon: Newspaper, color: 'bg-[#e4eff3] text-[#16627a]', section: 'news' },
    { label: 'Hero Featured Posts', count: stats?.heroCount ?? 0, icon: Sparkles, color: 'bg-purple-50 text-purple-600', section: 'hero' },
    { label: 'Moving Ticker Notices', count: stats?.tickerCount ?? 0, icon: Bell, color: 'bg-red-50 text-red-600', section: 'ticker' },
    { label: 'Research Papers', count: stats?.researchCount ?? 0, icon: FileText, color: 'bg-indigo-50 text-indigo-600', section: 'research' },
    { label: 'Job Vacancies', count: stats?.jobsCount ?? 0, icon: Briefcase, color: 'bg-[#eef5ea] text-[#5d8557]', section: 'jobs' },
    { label: 'Study Tabs & Colleges', count: `${stats?.studyCount ?? 0} / ${stats?.collegesCount ?? 0}`, icon: BookOpen, color: 'bg-amber-50 text-amber-600', section: 'study' },
    { label: 'Pending Story Pitches', count: stats?.pendingPitchesCount ?? 0, icon: Inbox, color: 'bg-orange-50 text-orange-600', section: 'pitches' },
    { label: 'Unread Inquiries', count: stats?.unreadInquiriesCount ?? 0, icon: Mail, color: 'bg-rose-50 text-rose-600', section: 'inquiries' },
    { label: 'Registered Members', count: stats?.usersCount ?? 0, icon: Users, color: 'bg-cyan-50 text-cyan-700', section: 'account' },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-[#094454] to-[#16627a] rounded-xl p-6 text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest bg-white/15 px-2.5 py-0.5 rounded-full mb-2">
            <CheckCircle2 size={12} />
            <span>MySQL Connected & Live</span>
          </div>
          <h2 className="text-xl font-extrabold">Nepal Pharma Times Content Control Center</h2>
          <p className="text-[12.5px] text-white/80 mt-1 max-w-2xl">
            Manage all posts, images, regulatory notices, study materials, job vacancies, and every editable text across the website.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onNavigateSection('news')}
            className="bg-white text-[#16627a] hover:bg-slate-100 text-[12px] font-extrabold px-4 py-2 rounded-lg transition-colors"
          >
            + Publish News
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('site-text')}
            className="bg-white/15 hover:bg-white/25 text-white text-[12px] font-bold px-4 py-2 rounded-lg transition-colors"
          >
            Edit All Site Texts
          </button>
        </div>
      </div>

      {/* Stat Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigateSection(card.section)}
              className="group bg-white border border-slate-200 hover:border-[#bcd5de] rounded-xl p-4 text-left shadow-2xs hover:shadow-md transition-all flex items-center justify-between"
            >
              <div className="flex items-center gap-3.5">
                <div className={`w-11 h-11 rounded-lg flex items-center justify-center ${card.color}`}>
                  <Icon size={20} />
                </div>
                <div>
                  <div className="text-2xl font-black text-slate-900 leading-none">{card.count}</div>
                  <div className="text-[11.5px] font-semibold text-slate-500 mt-1">{card.label}</div>
                </div>
              </div>
              <ArrowRight size={15} className="text-slate-300 group-hover:text-[#16627a] transition-colors" />
            </button>
          );
        })}
      </div>

      {/* Recent Activity Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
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
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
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

