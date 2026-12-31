import { useEffect, useState } from 'react';
import {
  Eye,
  Heart,
  TrendingUp,
  BarChart3,
  Newspaper,
  PenSquare,
  Calendar,
} from 'lucide-react';
import { apiRequest } from '../../services/api';

const PERIODS = [
  { id: 'daily', label: 'Daily', hint: 'Last 14 days', currentLabel: 'Today' },
  { id: 'monthly', label: 'Monthly', hint: 'Last 12 months', currentLabel: 'This Month' },
  { id: 'annual', label: 'Annual', hint: 'Last 5 years', currentLabel: 'This Year' },
];

const POST_FILTERS = [
  { id: 'all', label: 'All Posts' },
  { id: 'news', label: 'News & Notices' },
  { id: 'blog', label: 'Blogs' },
];

function formatCompact(num) {
  const n = Number(num || 0);
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return n.toLocaleString();
}

export default function EngagementAnalyticsPanel({ onNavigateSection }) {
  const [period, setPeriod] = useState('daily');
  const [postFilter, setPostFilter] = useState('all');
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hoveredIdx, setHoveredIdx] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiRequest(`/api/admin/analytics?period=${period}`)
      .then((res) => {
        if (active) {
          setAnalytics(res.data || null);
          setHoveredIdx(null);
        }
      })
      .catch(() => {
        if (active) setAnalytics(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [period]);

  const periodMeta = PERIODS.find((p) => p.id === period) || PERIODS[0];
  const rawSeries = analytics?.series || [];

  const series = rawSeries.map((item) => {
    const views =
      postFilter === 'news'
        ? item.newsViews
        : postFilter === 'blog'
        ? item.blogViews
        : item.views;
    const likes =
      postFilter === 'news'
        ? item.newsLikes
        : postFilter === 'blog'
        ? item.blogLikes
        : item.likes;
    return { ...item, displayViews: views, displayLikes: likes };
  });

  const maxViews = Math.max(1, ...series.map((d) => d.displayViews));
  const maxLikes = Math.max(1, ...series.map((d) => d.displayLikes));

  const currentItem = series[series.length - 1] || { displayViews: 0, displayLikes: 0 };
  const rangeViews = series.reduce((sum, d) => sum + d.displayViews, 0);
  const rangeLikes = series.reduce((sum, d) => sum + d.displayLikes, 0);

  const allTimeViews =
    postFilter === 'news'
      ? analytics?.allTime?.newsViews ?? 0
      : postFilter === 'blog'
      ? analytics?.allTime?.blogViews ?? 0
      : analytics?.allTime?.views ?? 0;

  const allTimeLikes =
    postFilter === 'news'
      ? analytics?.allTime?.newsLikes ?? 0
      : postFilter === 'blog'
      ? analytics?.allTime?.blogLikes ?? 0
      : analytics?.allTime?.likes ?? 0;

  const filteredTopPosts = (analytics?.topPosts || []).filter(
    (p) => postFilter === 'all' || p.type === postFilter
  );

  const activePoint =
    hoveredIdx !== null && series[hoveredIdx]
      ? series[hoveredIdx]
      : series[series.length - 1] || null;

  return (
    <section className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-6 shadow-2xs space-y-5">
      {/* Header + Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[10.5px] font-extrabold uppercase tracking-wider text-[#16627a] bg-[#e4eff3] px-2.5 py-0.5 rounded-full mb-1.5">
            <BarChart3 size={12} />
            <span>Engagement Analytics</span>
          </div>
          <h3 className="text-[16px] sm:text-[18px] font-extrabold text-slate-900 tracking-tight">
            Views &amp; Likes — News &amp; Blogs
          </h3>
          <p className="text-[11.5px] text-slate-500 mt-0.5">
            Track reader views and likes across daily, monthly, and annual timelines.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Post Type Filter */}
          <div className="inline-flex bg-slate-100 p-1 rounded-xl">
            {POST_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setPostFilter(f.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                  postFilter === f.id
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Period Switcher: Daily | Monthly | Annual */}
          <div className="inline-flex bg-[#e4eff3]/70 p-1 rounded-xl border border-[#bcd5de]/60">
            {PERIODS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPeriod(p.id)}
                className={`px-3 py-1 rounded-lg text-[11.5px] font-extrabold transition-all ${
                  period === p.id
                    ? 'bg-[#16627a] text-white shadow-xs'
                    : 'text-[#16627a] hover:bg-white/60'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* KPI Strip for Selected Period */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
        <div className="rounded-xl border border-teal-100 bg-gradient-to-br from-[#f2f8fa] to-white p-3.5">
          <div className="flex items-center justify-between text-[11px] font-bold text-[#16627a]">
            <span>Views ({periodMeta.currentLabel})</span>
            <Eye size={14} />
          </div>
          <div className="text-[20px] sm:text-[22px] font-black text-slate-900 mt-1.5 leading-none">
            {formatCompact(currentItem.displayViews)}
          </div>
          <div className="text-[10.5px] text-slate-500 mt-1">
            {formatCompact(rangeViews)} in {periodMeta.hint.toLowerCase()}
          </div>
        </div>

        <div className="rounded-xl border border-rose-100 bg-gradient-to-br from-rose-50/70 to-white p-3.5">
          <div className="flex items-center justify-between text-[11px] font-bold text-rose-600">
            <span>Likes ({periodMeta.currentLabel})</span>
            <Heart size={14} />
          </div>
          <div className="text-[20px] sm:text-[22px] font-black text-slate-900 mt-1.5 leading-none">
            {formatCompact(currentItem.displayLikes)}
          </div>
          <div className="text-[10.5px] text-slate-500 mt-1">
            {formatCompact(rangeLikes)} in {periodMeta.hint.toLowerCase()}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
            <span>All-Time Views</span>
            <TrendingUp size={14} className="text-[#16627a]" />
          </div>
          <div className="text-[20px] sm:text-[22px] font-black text-slate-900 mt-1.5 leading-none">
            {formatCompact(allTimeViews)}
          </div>
          <div className="text-[10.5px] text-slate-500 mt-1 truncate">
            News {formatCompact(analytics?.allTime?.newsViews ?? 0)} • Blogs{' '}
            {formatCompact(analytics?.allTime?.blogViews ?? 0)}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
            <span>All-Time Likes</span>
            <Heart size={14} className="text-rose-500" />
          </div>
          <div className="text-[20px] sm:text-[22px] font-black text-slate-900 mt-1.5 leading-none">
            {formatCompact(allTimeLikes)}
          </div>
          <div className="text-[10.5px] text-slate-500 mt-1 truncate">
            News {formatCompact(analytics?.allTime?.newsLikes ?? 0)} • Blogs{' '}
            {formatCompact(analytics?.allTime?.blogLikes ?? 0)}
          </div>
        </div>
      </div>

      {/* Chart + Top Posts */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Dual-Series Bar Chart */}
        <div className="xl:col-span-7 rounded-xl border border-slate-200/80 bg-slate-50/40 p-4 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-3 text-[11.5px] font-bold">
              <span className="inline-flex items-center gap-1.5 text-slate-700">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#16627a]" />
                Views
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-700">
                <span className="w-2.5 h-2.5 rounded-xs bg-rose-500" />
                Likes
              </span>
            </div>

            {activePoint && (
              <div className="inline-flex items-center gap-2.5 text-[11px] bg-white border border-slate-200 px-2.5 py-1 rounded-lg shadow-2xs">
                <span className="font-extrabold text-slate-800 inline-flex items-center gap-1">
                  <Calendar size={11} className="text-[#16627a]" />
                  {activePoint.label}
                </span>
                <span className="text-[#16627a] font-bold">
                  {activePoint.displayViews.toLocaleString()} views
                </span>
                <span className="text-rose-600 font-bold">
                  {activePoint.displayLikes.toLocaleString()} likes
                </span>
              </div>
            )}
          </div>

          {loading ? (
            <div className="h-52 flex items-center justify-center text-[12px] text-slate-400">
              Loading {period} analytics...
            </div>
          ) : series.length === 0 ? (
            <div className="h-52 flex items-center justify-center text-[12px] text-slate-400">
              No engagement data recorded yet.
            </div>
          ) : (
            <div className="overflow-x-auto pb-1">
              <div className="min-w-[420px] h-52 flex items-end gap-1.5 sm:gap-2 pt-4 px-1 border-b border-slate-200 relative">
                {/* Subtle horizontal guide lines */}
                <div className="pointer-events-none absolute inset-x-0 top-4 bottom-0 flex flex-col justify-between">
                  <div className="border-t border-dashed border-slate-200/80 w-full" />
                  <div className="border-t border-dashed border-slate-200/80 w-full" />
                  <div className="border-t border-dashed border-slate-200/80 w-full" />
                  <div className="w-full" />
                </div>

                {series.map((item, idx) => {
                  const viewPct =
                    item.displayViews > 0
                      ? Math.max(6, Math.round((item.displayViews / maxViews) * 100))
                      : 2;
                  const likePct =
                    item.displayLikes > 0
                      ? Math.max(6, Math.round((item.displayLikes / maxLikes) * 100))
                      : 2;
                  const isActive = hoveredIdx === idx;

                  return (
                    <div
                      key={item.key}
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onClick={() => setHoveredIdx(idx)}
                      className={`relative z-10 flex-1 h-full flex flex-col justify-end items-center gap-1 cursor-pointer rounded-t-lg px-0.5 transition-colors ${
                        isActive ? 'bg-[#e4eff3]/50' : 'hover:bg-slate-100/70'
                      }`}
                    >
                      <div className="w-full flex-1 flex items-end justify-center gap-0.5 sm:gap-1 px-0.5">
                        <div
                          title={`${item.label}: ${item.displayViews} views`}
                          style={{ height: `${viewPct}%` }}
                          className={`w-1/2 max-w-[14px] rounded-t-md transition-all duration-300 ${
                            item.displayViews > 0
                              ? 'bg-gradient-to-t from-[#16627a] to-[#2687a5]'
                              : 'bg-slate-200'
                          }`}
                        />
                        <div
                          title={`${item.label}: ${item.displayLikes} likes`}
                          style={{ height: `${likePct}%` }}
                          className={`w-1/2 max-w-[14px] rounded-t-md transition-all duration-300 ${
                            item.displayLikes > 0
                              ? 'bg-gradient-to-t from-rose-500 to-rose-400'
                              : 'bg-slate-200'
                          }`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* X-Axis Labels */}
              <div className="min-w-[420px] flex items-center gap-1.5 sm:gap-2 px-1 pt-2">
                {series.map((item, idx) => (
                  <div
                    key={`${item.key}-lbl`}
                    className={`flex-1 text-center text-[9.5px] sm:text-[10px] truncate ${
                      hoveredIdx === idx
                        ? 'font-extrabold text-[#16627a]'
                        : 'font-semibold text-slate-400'
                    }`}
                  >
                    {item.label}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Top Performing Posts */}
        <div className="xl:col-span-5 rounded-xl border border-slate-200/80 bg-white p-4 flex flex-col">
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
            <h4 className="text-[13px] font-extrabold text-slate-900">
              Top Performing Posts
            </h4>
            <span className="text-[10.5px] font-bold text-slate-400">
              Views &amp; Likes
            </span>
          </div>

          {filteredTopPosts.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-[12px] text-slate-400 py-8">
              No posts found.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 overflow-y-auto max-h-[260px] pr-1">
              {filteredTopPosts.slice(0, 6).map((post, idx) => (
                <button
                  key={`${post.type}-${post.id}`}
                  type="button"
                  onClick={() => onNavigateSection?.(post.type === 'blog' ? 'blog' : 'news')}
                  className="w-full py-2.5 flex items-center justify-between gap-2.5 text-left hover:bg-slate-50 rounded-lg px-1.5 transition-colors"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span className="w-5 h-5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-extrabold flex items-center justify-center flex-shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="text-[12px] font-bold text-slate-800 truncate">
                        {post.title}
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span
                          className={`inline-flex items-center gap-1 text-[9.5px] font-extrabold px-1.5 py-0.5 rounded ${
                            post.type === 'blog'
                              ? 'bg-teal-50 text-teal-700'
                              : 'bg-[#e4eff3] text-[#16627a]'
                          }`}
                        >
                          {post.type === 'blog' ? <PenSquare size={9} /> : <Newspaper size={9} />}
                          {post.typeLabel}
                        </span>
                        <span className="text-[10px] text-slate-400 truncate">
                          {post.category}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 flex-shrink-0 text-[11px] font-bold">
                    <span className="inline-flex items-center gap-1 text-[#16627a]">
                      <Eye size={12} />
                      {formatCompact(post.viewsCount)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-rose-600">
                      <Heart size={12} />
                      {formatCompact(post.likesCount)}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
