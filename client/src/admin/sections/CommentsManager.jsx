import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Mail,
  MessageSquare,
  RefreshCw,
  Search,
  Trash2,
  XCircle,
} from 'lucide-react';
import { apiRequest } from '../../services/api';

const STATUS_TABS = [
  { id: 'all', label: 'All' },
  { id: 'approved', label: 'Approved' },
  { id: 'pending', label: 'Pending' },
];

function formatDateTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function getCommentPostTitle(item, isNews) {
  return String((isNews ? item.newsTitle : item.blogTitle) || '');
}

function getCommentPostHref(item, isNews) {
  return isNews ? '/news' : `/blog/${item.blogSlug}`;
}

export default function CommentsManager({ notify, kind = 'blog' }) {
  const isNews = kind === 'news';
  const apiBase = isNews ? '/api/news-comments' : '/api/comments';
  const pageTitle = isNews ? 'News Comments' : 'Blog Comments';
  const pageDescription = isNews
    ? 'Review reader comments on news and notice posts, approve or hide them from public articles, and remove spam.'
    : 'Review reader comments, approve or hide them from public articles, and remove spam.';
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest(apiBase);
      setComments(res.data || []);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [apiBase, notify]);

  useEffect(() => {
    let cancelled = false;
    apiRequest(apiBase)
      .then((res) => {
        if (!cancelled) setComments(res.data || []);
      })
      .catch((err) => {
        if (!cancelled) notify(err.message, 'error');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [apiBase, notify]);

  const toggleApproved = async (item) => {
    if (busyId) return;
    setBusyId(item.id);
    try {
      const res = await apiRequest(`${apiBase}/${item.id}`, {
        method: 'PATCH',
        body: { isApproved: !item.isApproved },
      });
      setComments((prev) => prev.map((row) => (row.id === item.id ? res.data : row)));
      notify(res.data.isApproved ? 'Comment approved and visible to readers.' : 'Comment hidden from readers.');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (item) => {
    if (busyId) return;
    if (!window.confirm(`Delete the comment from ${item.name} permanently?`)) return;
    setBusyId(item.id);
    try {
      await apiRequest(`${apiBase}/${item.id}`, { method: 'DELETE' });
      setComments((prev) => prev.filter((row) => row.id !== item.id));
      notify('Comment deleted.');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setBusyId(null);
    }
  };

  const counts = {
    all: comments.length,
    approved: comments.filter((item) => item.isApproved).length,
    pending: comments.filter((item) => !item.isApproved).length,
  };

  const query = search.trim().toLowerCase();
  const filtered = comments.filter((item) => {
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'approved' && item.isApproved) ||
      (statusFilter === 'pending' && !item.isApproved);
    const matchesSearch =
      !query ||
      item.name?.toLowerCase().includes(query) ||
      item.email?.toLowerCase().includes(query) ||
      item.comment?.toLowerCase().includes(query) ||
      getCommentPostTitle(item, isNews).toLowerCase().includes(query);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">{pageTitle}</h2>
          <p className="text-[12.5px] text-slate-500">{pageDescription}</p>
        </div>
        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-[13px] font-bold text-slate-700 transition hover:border-[#16627a]/40 hover:text-[#16627a] disabled:opacity-60"
        >
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3">
        <div className="relative min-w-[220px] flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isNews ? 'Search comments, readers, emails, or news posts...' : 'Search comments, readers, emails, or articles...'}
            className="w-full rounded-md border border-slate-200 py-1.5 pl-9 pr-3 text-[12.5px] focus:border-[#16627a] focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`rounded-full px-3 py-1.5 text-[11.5px] font-bold transition ${
                statusFilter === tab.id
                  ? 'bg-[#16627a] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label} ({counts[tab.id]})
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading comments...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          {comments.length === 0
            ? isNews
              ? 'No comments yet. Reader comments from news and notice posts will appear here.'
              : 'No comments yet. Reader comments from blog articles will appear here.'
            : 'No comments match the current search or filter.'}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <article key={item.id} className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#16627a]/10 text-[12px] font-extrabold text-[#16627a]">
                    {item.name?.trim()?.charAt(0)?.toUpperCase() || 'U'}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-[13px] font-extrabold text-slate-900">{item.name}</p>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          item.isApproved
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {item.isApproved ? 'Approved' : 'Pending'}
                      </span>
                    </div>
                    <a
                      href={`mailto:${item.email}`}
                      className="mt-0.5 inline-flex items-center gap-1 text-[11.5px] text-slate-500 hover:text-[#16627a]"
                    >
                      <Mail size={11} /> {item.email}
                    </a>
                  </div>
                </div>
                <span className="text-[11px] font-medium text-slate-400">{formatDateTime(item.createdAt)}</span>
              </div>

              <p className="mt-3 whitespace-pre-line break-words rounded-lg border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-[12.5px] leading-relaxed text-slate-700">
                {item.comment}
              </p>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                <a
                  href={getCommentPostHref(item, isNews)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-w-0 items-center gap-1.5 text-[11.5px] font-bold text-[#16627a] hover:underline"
                >
                  <MessageSquare size={13} />
                  <span className="truncate">
                    {getCommentPostTitle(item, isNews) || (isNews ? 'News & Notices' : item.blogSlug)}
                  </span>
                  <ExternalLink size={12} className="shrink-0" />
                </a>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleApproved(item)}
                    disabled={busyId === item.id}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-[11.5px] font-bold transition disabled:opacity-60 ${
                      item.isApproved
                        ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                        : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                    }`}
                  >
                    {item.isApproved ? <XCircle size={13} /> : <CheckCircle2 size={13} />}
                    {item.isApproved ? 'Hide' : 'Approve'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    disabled={busyId === item.id}
                    className="inline-flex items-center gap-1.5 rounded-md border border-red-200 bg-red-50 px-3 py-1.5 text-[11.5px] font-bold text-red-600 transition hover:bg-red-100 disabled:opacity-60"
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
