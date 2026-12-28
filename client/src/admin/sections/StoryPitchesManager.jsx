import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Edit2,
  ExternalLink,
  FileText,
  Inbox,
  Mail,
  RefreshCw,
  Search,
  XCircle,
} from 'lucide-react';
import { apiRequest } from '../../services/api';
import BlogEditor from '../components/BlogEditor';
import { toEditableHtml } from '../../utils/blogContent';

const STATUS_TABS = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'approved', label: 'Approved' },
  { id: 'rejected', label: 'Rejected' },
];

const STATUS_STYLES = {
  pending: 'border-amber-200 bg-amber-50 text-amber-700',
  approved: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  rejected: 'border-red-200 bg-red-50 text-red-700',
};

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

export default function StoryPitchesManager({ notify, onDataChanged }) {
  const [pitches, setPitches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [busyId, setBusyId] = useState(null);
  const [editorState, setEditorState] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/api/blog-pitches');
      setPitches(res.data || []);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    let cancelled = false;
    apiRequest('/api/blog-pitches')
      .then((res) => {
        if (!cancelled) setPitches(res.data || []);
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
  }, [notify]);

  const openEdit = (pitch) => {
    setEditorState({
      key: `pitch-${pitch.id}-${pitch.updatedAt || 'current'}`,
      editingId: pitch.id,
      initialForm: {
        title: pitch.title || '',
        slug: pitch.slug || '',
        author: pitch.author || '',
        authorRole: pitch.authorRole || '',
        date: pitch.date || '',
        readTime: pitch.readTime || '5 min read',
        coverImage: pitch.coverImage || '',
        excerpt: pitch.excerpt || '',
        content: toEditableHtml(pitch.content || ''),
        tagsText: (pitch.tags || []).join(', '),
        galleryImages: Array.isArray(pitch.galleryImages) ? pitch.galleryImages : [],
        isFeatured: Boolean(pitch.isFeatured),
        isPublished: Boolean(pitch.isPublished),
      },
    });
  };

  const handleEditorSave = async (payload, editingId) => {
    await apiRequest(`/api/blogs/${editingId}`, { method: 'PUT', body: payload });
    notify('Story pitch updated.');
    setEditorState(null);
    await load();
    onDataChanged?.();
  };

  const updateStatus = async (pitch, status) => {
    if (busyId) return;
    setBusyId(pitch.id);
    try {
      const res = await apiRequest(`/api/blog-pitches/${pitch.id}/status`, {
        method: 'PATCH',
        body: { status },
      });
      notify(res.message || 'Story pitch review updated.');
      await load();
      onDataChanged?.();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setBusyId(null);
    }
  };

  const counts = {
    all: pitches.length,
    pending: pitches.filter((item) => item.submissionStatus === 'pending').length,
    approved: pitches.filter((item) => item.submissionStatus === 'approved').length,
    rejected: pitches.filter((item) => item.submissionStatus === 'rejected').length,
  };

  const query = search.trim().toLowerCase();
  const filtered = pitches.filter((item) => {
    const matchesStatus = statusFilter === 'all' || item.submissionStatus === statusFilter;
    const matchesSearch =
      !query ||
      item.title?.toLowerCase().includes(query) ||
      item.author?.toLowerCase().includes(query) ||
      item.submitterEmail?.toLowerCase().includes(query) ||
      item.excerpt?.toLowerCase().includes(query) ||
      (item.tags || []).some((tag) => String(tag).toLowerCase().includes(query));
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Story Pitches</h2>
          <p className="text-[12.5px] text-slate-500">
            Review guest story submissions from readers, edit their drafts, then approve and publish or reject them.
          </p>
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
            placeholder="Search pitches by title, author, email, or tag..."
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
          Loading story pitches...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          {pitches.length === 0
            ? 'No guest story pitches yet. Submissions from the public blog pitch page will appear here.'
            : 'No story pitches match the current search or filter.'}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((pitch) => {
            const status = pitch.submissionStatus || 'pending';
            return (
              <article
                key={pitch.id}
                className={`rounded-xl border bg-white p-4 ${
                  status === 'pending' ? 'border-amber-200' : 'border-slate-200'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#16627a]/10 text-[#16627a]">
                      <Inbox size={18} />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide ${
                            STATUS_STYLES[status] || STATUS_STYLES.pending
                          }`}
                        >
                          {status}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
                          <Clock size={11} /> Submitted {formatDateTime(pitch.createdAt)}
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-[15px] font-extrabold leading-snug text-slate-900">
                        {pitch.title}
                      </h3>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-slate-500">
                        <span className="font-bold text-slate-700">
                          {pitch.author}
                          {pitch.authorRole ? ` · ${pitch.authorRole}` : ''}
                        </span>
                        <a
                          href={`mailto:${pitch.submitterEmail}`}
                          className="inline-flex items-center gap-1 hover:text-[#16627a]"
                        >
                          <Mail size={11} /> {pitch.submitterEmail}
                        </a>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(pitch)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-[11.5px] font-bold text-slate-700 transition hover:border-[#16627a]/40 hover:text-[#16627a]"
                    >
                      <Edit2 size={13} /> Edit Story
                    </button>
                    {status === 'approved' && (
                      <a
                        href={`/blog/${pitch.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-[11.5px] font-bold text-[#16627a] transition hover:bg-slate-50"
                      >
                        <ExternalLink size={13} /> View Live
                      </a>
                    )}
                  </div>
                </div>

                {pitch.excerpt && (
                  <p className="mt-3 rounded-lg border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-[12px] leading-relaxed text-slate-600">
                    {pitch.excerpt}
                  </p>
                )}

                {Array.isArray(pitch.tags) && pitch.tags.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {pitch.tags.map((tag, idx) => (
                      <span
                        key={`${tag}-${idx}`}
                        className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold text-slate-600"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                    <FileText size={12} /> /blog/{pitch.slug}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {status !== 'approved' && (
                      <button
                        type="button"
                        onClick={() => updateStatus(pitch, 'approved')}
                        disabled={busyId === pitch.id}
                        className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11.5px] font-bold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-60"
                      >
                        <CheckCircle2 size={13} /> Approve &amp; Publish
                      </button>
                    )}
                    {status !== 'rejected' && (
                      <button
                        type="button"
                        onClick={() => updateStatus(pitch, 'rejected')}
                        disabled={busyId === pitch.id}
                        className="inline-flex items-center gap-1.5 rounded-md border border-red-200 bg-red-50 px-3 py-1.5 text-[11.5px] font-bold text-red-600 transition hover:bg-red-100 disabled:opacity-60"
                      >
                        <XCircle size={13} /> Reject
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {editorState && (
        <BlogEditor
          key={editorState.key}
          initialForm={editorState.initialForm}
          editingId={editorState.editingId}
          onClose={() => setEditorState(null)}
          onSave={handleEditorSave}
          notify={notify}
        />
      )}
    </div>
  );
}
