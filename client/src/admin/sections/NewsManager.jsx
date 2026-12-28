import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Edit2,
  Trash2,
  Search,
  ShieldAlert,
  Eye,
  EyeOff,
  Newspaper,
  Camera,
  Heart,
  MessageSquare,
} from 'lucide-react';
import { apiRequest, resolveAssetUrl } from '../../services/api';
import NewsEditor from '../components/NewsEditor';
import { toEditableHtml } from '../../utils/blogContent';
import { getNewsFilterCategories, sortNewsLatest } from '../../data/newsCategories';

const createEmptyNews = () => ({
  title: '',
  category: 'Pricing & Policy',
  authority: 'Department of Drug Administration (DDA)',
  date: new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }),
  urgent: false,
  excerpt: '',
  fullContent: '',
  author: 'Health Desk Nepal',
  showOnHome: true,
  isActive: true,
  galleryImages: [],
});

export default function NewsManager({ notify, onDataChanged }) {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('All');
  const [editorState, setEditorState] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/api/posts/news?all=true');
      setArticles(res.data || []);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    let cancelled = false;
    const fetchInitial = async () => {
      try {
        const res = await apiRequest('/api/posts/news?all=true');
        if (!cancelled) setArticles(res.data || []);
      } catch (err) {
        if (!cancelled) notify(err.message, 'error');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchInitial();
    return () => {
      cancelled = true;
    };
  }, [notify]);

  const openCreate = () => {
    setEditorState({
      key: 'new',
      editingId: null,
      initialForm: createEmptyNews(),
    });
  };

  const openEdit = (article) => {
    const galleryImages =
      Array.isArray(article.galleryImages) && article.galleryImages.length > 0
        ? article.galleryImages
        : article.image
          ? [article.image]
          : [];
    setEditorState({
      key: `edit-${article.id}`,
      editingId: article.id,
      initialForm: {
        title: article.title || '',
        category: article.category || 'Pricing & Policy',
        authority: article.authority || '',
        date: article.date || '',
        urgent: Boolean(article.urgent),
        excerpt: article.excerpt || '',
        fullContent: toEditableHtml(article.fullContent || ''),
        author: article.author || '',
        showOnHome: article.showOnHome !== false,
        isActive: article.isActive !== false,
        galleryImages,
      },
    });
  };

  const handleEditorSave = async (payload, editingId) => {
    if (editingId) {
      await apiRequest(`/api/posts/news/${editingId}`, { method: 'PUT', body: payload });
      notify('Post updated successfully.');
    } else {
      await apiRequest('/api/posts/news', { method: 'POST', body: payload });
      notify(payload.isActive ? 'New post published successfully.' : 'News draft saved.');
    }
    setEditorState(null);
    await load();
    onDataChanged();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this post permanently?')) return;
    try {
      await apiRequest(`/api/posts/news/${id}`, { method: 'DELETE' });
      notify('Post deleted.');
      await load();
      onDataChanged();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const toggleActive = async (article) => {
    try {
      await apiRequest(`/api/posts/news/${article.id}`, {
        method: 'PUT',
        body: { isActive: !article.isActive },
      });
      await load();
      onDataChanged();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const sortedArticles = useMemo(() => sortNewsLatest(articles), [articles]);
  const filterCategories = useMemo(
    () => ['All', ...getNewsFilterCategories(sortedArticles)],
    [sortedArticles]
  );
  const activeFilter = filterCategories.includes(filterCat) ? filterCat : 'All';

  const filtered = sortedArticles.filter((article) => {
    const matchesCat = activeFilter === 'All' || article.category === activeFilter;
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      (article.title || '').toLowerCase().includes(q) ||
      (article.excerpt || '').toLowerCase().includes(q) ||
      (article.category || '').toLowerCase().includes(q) ||
      (article.authority || '').toLowerCase().includes(q) ||
      (article.author || '').toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-xl p-4">
        <h2 className="text-[16px] font-extrabold text-slate-900">News & Notices</h2>
        <p className="mt-0.5 text-[11.5px] text-slate-500">
          Publish and manage news and notices. Ad banners are configured from the Ad Banners page.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-[16px] font-extrabold text-slate-900">News & Regulatory Notices</h2>
                <p className="text-[12px] text-slate-500">
                  Write news and notices in a full-page rich text editor with automatic cover photos. Latest posts are
                  listed first.
                </p>
              </div>
              <button
                type="button"
                onClick={openCreate}
                className="inline-flex items-center gap-1.5 bg-[#16627a] hover:bg-[#135265] text-white text-[12px] font-bold px-4 py-2 rounded-lg self-start sm:self-auto"
              >
                <Plus size={15} /> Create Post
              </button>
            </div>

            <div className="flex flex-col md:flex-row gap-3 pt-2 border-t border-slate-100">
              <div className="flex flex-wrap gap-1.5 flex-1">
                {filterCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFilterCat(cat)}
                    className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                      activeFilter === cat
                        ? 'bg-[#16627a] text-white'
                        : 'bg-[#e4eff3] text-[#16627a]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <div className="relative w-full md:w-64">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search title, category, or authority..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-[12px]"
                />
              </div>
            </div>
          </div>

          {loading ? (
            <div className="p-8 text-center text-slate-400 text-[13px]">Loading posts...</div>
          ) : filtered.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-[13px] text-slate-500">
              No news or notice posts match this view.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filtered.map((item) => (
                <div key={item.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between shadow-2xs">
                  <div>
                    <div className="relative h-36 bg-slate-100">
                      {item.image ? (
                        <img
                          src={resolveAssetUrl(item.image)}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0f4c5c] via-[#16627a] to-[#3f7d6b]">
                          <Newspaper size={30} className="text-white/60" />
                        </div>
                      )}
                      {item.urgent && (
                        <span className="absolute top-2 left-2 inline-flex items-center gap-1 bg-red-600 text-white text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full">
                          <ShieldAlert size={10} /> Urgent
                        </span>
                      )}
                      {Array.isArray(item.galleryImages) && item.galleryImages.length > 1 && (
                        <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 bg-black/65 text-white text-[10px] font-semibold px-2 py-0.5 rounded">
                          <Camera size={11} /> {item.galleryImages.length}
                        </span>
                      )}
                    </div>
                    <div className="p-4">
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-[10px] font-bold bg-[#eef5ea] text-[#5d8557] px-2 py-0.5 rounded-full truncate max-w-[70%]">
                          {item.category}
                        </span>
                        <span className="text-[10.5px] text-slate-400 shrink-0">{item.date}</span>
                      </div>
                      <h3 className="text-[13.5px] font-extrabold text-slate-900 line-clamp-2">{item.title}</h3>
                      <p className="text-[11.5px] text-slate-500 mt-1 line-clamp-2">{item.excerpt}</p>
                      <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[10.5px] font-semibold text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Eye size={12} className="text-[#16627a]" /> {item.viewsCount || 0} views
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Heart size={12} className="text-[#e2572b]" /> {item.likesCount || 0} likes
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MessageSquare size={12} className="text-[#5d8557]" /> {item.commentsCount || 0} comments
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between gap-2 bg-slate-50/50">
                    <button
                      type="button"
                      onClick={() => toggleActive(item)}
                      className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded ${
                        item.isActive ? 'bg-[#eef5ea] text-[#5d8557]' : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {item.isActive ? <Eye size={12} /> : <EyeOff size={12} />}
                      <span>{item.isActive ? 'Published' : 'Draft'}</span>
                    </button>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="inline-flex items-center gap-1 text-[11.5px] font-bold text-[#16627a] bg-[#e4eff3] px-3 py-1 rounded"
                      >
                        <Edit2 size={12} /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        className="inline-flex items-center gap-1 text-[11.5px] font-bold text-red-600 bg-red-50 px-2.5 py-1 rounded"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {editorState && (
            <NewsEditor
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
