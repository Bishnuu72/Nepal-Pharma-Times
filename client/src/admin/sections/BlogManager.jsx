import { useCallback, useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, Search, Star, Eye, EyeOff, FileText } from 'lucide-react';
import { apiRequest, resolveAssetUrl } from '../../services/api';
import BlogEditor from '../components/BlogEditor';
import { toEditableHtml } from '../../utils/blogContent';

const emptyBlog = {
  title: '',
  slug: '',
  author: 'Kaushal Kumar Yadav',
  authorRole: 'Editor-in-Chief',
  date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
  readTime: '5 min read',
  coverImage: '',
  excerpt: '',
  content: '',
  galleryImages: [],
  tagsText: 'Pharma Nepal, DDA',
  isFeatured: false,
  isPublished: true,
};

export default function BlogManager({ notify, onDataChanged }) {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editorState, setEditorState] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/api/blogs?all=true&excludePitches=true');
      setBlogs(res.data || []);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    let cancelled = false;
    apiRequest('/api/blogs?all=true&excludePitches=true')
      .then((res) => {
        if (!cancelled) setBlogs(res.data || []);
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

  const openCreate = () => {
    setEditorState({
      key: 'new',
      editingId: null,
      initialForm: { ...emptyBlog },
    });
  };

  const openEdit = (blog) => {
    const nextForm = {
      ...emptyBlog,
      ...blog,
      content: toEditableHtml(blog.content || ''),
      tagsText: (blog.tags || []).join(', '),
      galleryImages: Array.isArray(blog.galleryImages) ? blog.galleryImages : [],
    };
    delete nextForm.category;
    delete nextForm.displayOrder;
    setEditorState({
      key: `edit-${blog.id}`,
      editingId: blog.id,
      initialForm: nextForm,
    });
  };

  const handleEditorSave = async (payload, editingId) => {
    if (editingId) {
      await apiRequest(`/api/blogs/${editingId}`, { method: 'PUT', body: payload });
      notify('Blog post updated.');
    } else {
      await apiRequest('/api/blogs', { method: 'POST', body: payload });
      notify(payload.isPublished ? 'Blog post published.' : 'Blog draft saved.');
    }
    setEditorState(null);
    await load();
    onDataChanged();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this blog post permanently?')) return;
    try {
      await apiRequest(`/api/blogs/${id}`, { method: 'DELETE' });
      notify('Blog post deleted.');
      await load();
      onDataChanged();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const togglePublished = async (blog) => {
    try {
      await apiRequest(`/api/blogs/${blog.id}`, {
        method: 'PUT',
        body: { ...blog, isPublished: !blog.isPublished },
      });
      await load();
      onDataChanged();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const filtered = blogs.filter((b) => {
    const q = search.toLowerCase();
    return (
      !q ||
      b.title?.toLowerCase().includes(q) ||
      b.author?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Blog Studio</h2>
          <p className="text-[12.5px] text-slate-500">
            Write, format, and publish long-form pharmaceutical blog articles with rich text and photo galleries.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 bg-[#16627a] hover:bg-[#135265] text-white text-[13px] font-bold px-4 py-2 rounded-lg transition-colors"
        >
          <Plus size={16} />
          Write New Blog
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-3 flex items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search blogs by title or author..."
            className="w-full pl-9 pr-3 py-1.5 text-[12.5px] border border-slate-200 rounded-md focus:outline-none focus:border-[#16627a]"
          />
        </div>
        <span className="text-[12px] font-semibold text-slate-500">
          {filtered.length} of {blogs.length} posts
        </span>
      </div>

      {loading ? (
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500 text-sm">
          Loading blogs...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-slate-500 text-sm">
          No blog articles found. Click &ldquo;Write New Blog&rdquo; to create one.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((blog) => (
            <div
              key={blog.id}
              className={`bg-white rounded-xl border p-4 flex flex-col gap-3 ${
                blog.isPublished ? 'border-slate-200' : 'border-slate-200 opacity-65'
              }`}
            >
              <div className="flex items-start gap-3">
                {blog.coverImage ? (
                  <img
                    src={resolveAssetUrl(blog.coverImage)}
                    alt={blog.title}
                    className="w-20 h-20 rounded-lg object-cover border border-slate-200 flex-shrink-0"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 flex-shrink-0">
                    <FileText size={22} />
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 mb-1">
                    {blog.isFeatured && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                        <Star size={10} /> Featured
                      </span>
                    )}
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ml-auto ${
                        blog.isPublished
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {blog.isPublished ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  <h3 className="text-[14.5px] font-extrabold text-slate-900 line-clamp-2">
                    {blog.title}
                  </h3>
                  <p className="text-[11.5px] text-slate-500 mt-0.5 truncate">
                    By {blog.author} • {blog.date} • {blog.readTime}
                  </p>
                </div>
              </div>

              <p className="text-[12px] text-slate-600 line-clamp-2">{blog.excerpt}</p>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11.5px]">
                <span className="text-slate-400 truncate max-w-[58%]">
                  /blog/{blog.slug} • {blog.viewsCount || 0} views
                  {blog.galleryImages?.length ? ` • ${blog.galleryImages.length} photos` : ''}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => togglePublished(blog)}
                    title={blog.isPublished ? 'Move to Draft' : 'Publish'}
                    className="p-1.5 rounded-md border border-slate-200 hover:bg-slate-50 text-slate-600"
                  >
                    {blog.isPublished ? <Eye size={14} /> : <EyeOff size={14} />}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(blog)}
                    title="Edit blog post"
                    className="p-1.5 rounded-md border border-slate-200 hover:bg-slate-50 text-[#16627a]"
                  >
                    <Edit2 size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(blog.id)}
                    title="Delete blog post"
                    className="p-1.5 rounded-md border border-slate-200 hover:bg-red-50 text-red-600"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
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
