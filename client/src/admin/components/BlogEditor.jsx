import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Camera,
  Clock,
  Eye,
  FileText,
  Image as ImageIcon,
  Loader2,
  PenSquare,
  Save,
  Settings2,
  Tag,
  UserRound,
  X,
} from 'lucide-react';
import ImageUploader from './ImageUploader';
import GalleryUploader from './GalleryUploader';
import RichTextEditor from './RichTextEditor';
import { prepareArticleHtml, stripHtml } from '../../utils/blogContent';
import { resolveAssetUrl } from '../../services/api';

const inputClass =
  'w-full rounded-lg border border-slate-200 bg-[#fbfcfd] px-3 py-2 text-[12.5px] text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#16627a] focus:ring-4 focus:ring-[#16627a]/10 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100';

function toDateInputValue(value = '') {
  if (!value) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '';
  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const day = String(parsed.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function fromDateInputValue(value = '') {
  if (!value) return '';
  const [year, month, day] = value.split('-').map(Number);
  if (!year || !month || !day) return '';
  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

function ToggleRow({ label, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-700 dark:bg-slate-800/50">
      <div className="min-w-0">
        <p className="text-[12px] font-bold text-slate-800 dark:text-slate-100">{label}</p>
        <p className="mt-0.5 text-[10.5px] leading-snug text-slate-400 dark:text-slate-400">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
          checked ? 'bg-[#16627a]' : 'bg-slate-300 dark:bg-slate-600'
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-[#ffffff] shadow-sm transition-all ${
            checked ? 'left-[22px]' : 'left-0.5'
          }`}
        />
      </button>
    </div>
  );
}

function SectionLabel({ icon: Icon, children }) {
  return (
    <div className="flex items-center gap-2 text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-slate-400 dark:text-slate-400">
      <Icon size={13} className="text-[#16627a] dark:text-[#8bd3e2]" />
      <span>{children}</span>
    </div>
  );
}

export default function BlogEditor({ initialForm, editingId = null, onClose, onSave, notify }) {
  const [form, setForm] = useState(() => ({
    title: '',
    slug: '',
    author: 'Kaushal Kumar Yadav',
    authorRole: 'Editor-in-Chief',
    date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
    readTime: '5 min read',
    coverImage: '',
    excerpt: '',
    content: '',
    ...initialForm,
    tagsText: initialForm?.tagsText ?? (initialForm?.tags || []).join(', '),
    galleryImages: Array.isArray(initialForm?.galleryImages) ? initialForm.galleryImages : [],
  }));
  const [activeTab, setActiveTab] = useState('write');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const tags = useMemo(
    () => Array.from(new Set(form.tagsText.split(',').map((tag) => tag.trim()).filter(Boolean))),
    [form.tagsText]
  );
  const plainContent = useMemo(() => stripHtml(form.content), [form.content]);
  const wordCount = useMemo(
    () => (plainContent ? plainContent.split(/\s+/).filter(Boolean).length : 0),
    [plainContent]
  );
  const previewHtml = useMemo(() => prepareArticleHtml(form.content).html, [form.content]);
  const hasBodyContent = Boolean(plainContent) || /<img\b/i.test(form.content);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const removeTag = (tagToRemove) => {
    updateField(
      'tagsText',
      tags.filter((tag) => tag !== tagToRemove).join(', ')
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (saving) return;

    if (!form.title.trim()) {
      setError('A blog title is required.');
      return;
    }
    if (!hasBodyContent) {
      setError('Blog content is required. Write your article in the editor.');
      setActiveTab('write');
      return;
    }

    setError('');
    setSaving(true);
    try {
      const payload = {
        ...form,
        title: form.title.trim(),
        slug: form.slug.trim(),
        author: form.author.trim() || 'Editorial Desk',
        authorRole: form.authorRole.trim() || 'Pharmaceutical Journalist',
        date:
          form.date.trim() ||
          new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
        readTime: form.readTime.trim() || '5 min read',
        coverImage: form.coverImage || '',
        excerpt: form.excerpt.trim() || plainContent.slice(0, 180),
        content: form.content,
        tags,
        galleryImages: Array.isArray(form.galleryImages) ? form.galleryImages : [],
        isFeatured: Boolean(form.isFeatured),
        isPublished: Boolean(form.isPublished),
      };
      delete payload.tagsText;
      await onSave(payload, editingId);
    } catch (err) {
      const message = err.message || 'Could not save the blog post.';
      setError(message);
      if (notify) notify(message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={editingId ? 'Edit blog post' : 'Write new blog post'}
      className="fixed inset-0 z-[200] bg-[#eef3f6] dark:bg-slate-950"
    >
      <form onSubmit={handleSubmit} className="flex h-full min-h-0 flex-col">
        <header className="flex shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 shadow-[0_8px_28px_-24px_rgba(9,68,84,0.55)] sm:px-6 dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            onClick={onClose}
            title="Back to Blog Studio"
            aria-label="Back to Blog Studio"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-[#16627a]/40 hover:bg-slate-50 hover:text-[#16627a] dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <ArrowLeft size={16} />
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h2 className="truncate text-[15px] font-extrabold tracking-tight text-slate-900 sm:text-[17px] dark:text-white">
                {editingId ? 'Edit Blog Post' : 'Write New Blog Post'}
              </h2>
              <span
                className={`hidden shrink-0 rounded-full px-2 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wide sm:inline-flex ${
                  form.isPublished
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                    : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {form.isPublished ? 'Published' : 'Draft'}
              </span>
            </div>
            <p className="mt-0.5 hidden truncate text-[11px] text-slate-400 sm:block">
              Full-screen editorial studio · {wordCount} {wordCount === 1 ? 'word' : 'words'} ·{' '}
              {form.readTime || '5 min read'}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-3 py-2 text-[12.5px] font-bold text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-[#16627a] px-3.5 py-2 text-[12.5px] font-bold text-white shadow-sm shadow-[#16627a]/25 transition hover:bg-[#135265] disabled:cursor-not-allowed disabled:opacity-60 sm:px-4"
            >
              {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
              <span className="hidden sm:inline">
                {saving ? 'Saving...' : editingId ? 'Update Blog' : form.isPublished ? 'Publish Blog' : 'Save Draft'}
              </span>
              <span className="sm:hidden">{saving ? 'Saving' : 'Save'}</span>
            </button>
          </div>
        </header>

        {error && (
          <div className="flex shrink-0 items-center gap-2 border-b border-red-200 bg-red-50 px-4 py-2.5 text-[12px] font-semibold text-red-700 sm:px-6 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200">
            <AlertCircle size={14} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto grid w-full max-w-[1440px] gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_370px]">
            <div className="min-w-0 space-y-6">
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_50px_-40px_rgba(9,68,84,0.5)] sm:p-6 dark:border-slate-800 dark:bg-slate-900">
                <SectionLabel icon={FileText}>Story Headline</SectionLabel>
                <label htmlFor="blog-title" className="sr-only">
                  Blog Title
                </label>
                <input
                  id="blog-title"
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  placeholder="Enter a compelling blog title..."
                  className="mt-3 w-full rounded-xl border border-slate-200 bg-[#fbfcfd] px-4 py-3 text-[20px] font-extrabold leading-snug tracking-tight text-slate-900 outline-none transition placeholder:font-semibold placeholder:text-slate-400 focus:border-[#16627a] focus:ring-4 focus:ring-[#16627a]/10 sm:text-[24px] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />

                <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                  <div className="relative flex-1">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-400">
                      /blog/
                    </span>
                    <input
                      type="text"
                      value={form.slug}
                      onChange={(e) => updateField('slug', e.target.value)}
                      placeholder="auto-generated-from-title"
                      aria-label="URL slug (optional)"
                      className={`${inputClass} pl-[47px]`}
                    />
                  </div>
                  <span className="text-[10.5px] leading-snug text-slate-400 sm:max-w-[210px]">
                    Optional custom URL slug. Leave blank to auto-generate from the title.
                  </span>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="blog-excerpt"
                      className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400"
                    >
                      Short Summary / Excerpt
                    </label>
                    <span
                      className={`text-[10.5px] font-semibold ${
                        form.excerpt.length > 220 ? 'text-amber-600 dark:text-amber-300' : 'text-slate-400'
                      }`}
                    >
                      {form.excerpt.length} chars
                    </span>
                  </div>
                  <textarea
                    id="blog-excerpt"
                    rows={3}
                    value={form.excerpt}
                    onChange={(e) => updateField('excerpt', e.target.value)}
                    placeholder="Write a compelling 1–2 sentence summary shown on blog cards and at the top of the article..."
                    className="mt-2 w-full resize-y rounded-xl border border-slate-200 bg-[#fbfcfd] px-3.5 py-3 text-[13px] leading-relaxed text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#16627a] focus:ring-4 focus:ring-[#16627a]/10 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                  <p className="mt-1.5 text-[10.5px] text-slate-400">
                    Leave blank to auto-generate from the first words of your content.
                  </p>
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white shadow-[0_18px_50px_-40px_rgba(9,68,84,0.5)] dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-wrap items-center justify-between gap-3 px-5 pb-4 pt-5 sm:px-6">
                  <div>
                    <SectionLabel icon={PenSquare}>
                      Blog Content <span className="text-red-500">*</span>
                    </SectionLabel>
                    <p className="mt-1 text-[11px] text-slate-400">
                      Design rich text with headings, bold, lists, quotes, links and dividers.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="hidden rounded-full bg-slate-100 px-2.5 py-1 text-[10.5px] font-bold text-slate-500 sm:inline-flex dark:bg-slate-800 dark:text-slate-300">
                      {wordCount} {wordCount === 1 ? 'word' : 'words'}
                    </span>
                    <div
                      role="tablist"
                      aria-label="Editor mode"
                      className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'write'}
                        onClick={() => setActiveTab('write')}
                        className={`rounded-md px-3 py-1.5 text-[11.5px] font-bold transition ${
                          activeTab === 'write'
                            ? 'bg-white text-[#16627a] shadow-sm dark:bg-slate-700 dark:text-[#8bd3e2]'
                            : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
                        }`}
                      >
                        Write
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'preview'}
                        onClick={() => setActiveTab('preview')}
                        className={`rounded-md px-3 py-1.5 text-[11.5px] font-bold transition ${
                          activeTab === 'preview'
                            ? 'bg-white text-[#16627a] shadow-sm dark:bg-slate-700 dark:text-[#8bd3e2]'
                            : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
                        }`}
                      >
                        Preview
                      </button>
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-5 sm:px-6 sm:pb-6">
                  {activeTab === 'write' ? (
                    <RichTextEditor
                      value={form.content}
                      onChange={(html) => updateField('content', html)}
                      placeholder="Tell the story... Use the toolbar to format headings, bold text, lists, quotes, and links."
                    />
                  ) : (
                    <div className="max-h-[68vh] min-h-[440px] overflow-y-auto rounded-xl border border-slate-200 bg-white p-5 sm:min-h-[520px] sm:p-7 dark:border-slate-700 dark:bg-slate-900">
                      {form.title.trim() || form.excerpt.trim() || hasBodyContent ? (
                        <article>
                          {form.coverImage && (
                            <img
                              src={resolveAssetUrl(form.coverImage)}
                              alt=""
                              className="mb-6 aspect-[16/9] w-full rounded-xl object-cover"
                            />
                          )}
                          <div className="flex flex-wrap items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#e2572b]">
                            <span>Perspective</span>
                            {form.isFeatured && (
                              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[9px] text-amber-800">
                                Featured
                              </span>
                            )}
                          </div>
                          <h1 className="mt-2.5 text-[24px] font-extrabold leading-[1.15] tracking-tight text-slate-900 sm:text-[32px] dark:text-white">
                            {form.title.trim() || 'Untitled Blog Post'}
                          </h1>
                          {form.excerpt.trim() && (
                            <p className="mt-3 text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-300">
                              {form.excerpt}
                            </p>
                          )}
                          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-y border-slate-100 py-3 text-[11px] font-semibold text-slate-500 dark:border-slate-800 dark:text-slate-400">
                            <span>
                              {form.author || 'Editorial Desk'}
                              {form.authorRole ? ` · ${form.authorRole}` : ''}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Calendar size={11} /> {form.date}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Clock size={11} /> {form.readTime}
                            </span>
                          </div>

                          <div className="mt-6">
                            {hasBodyContent ? (
                              <div
                                className="blog-article-html"
                                dangerouslySetInnerHTML={{ __html: previewHtml }}
                              />
                            ) : (
                              <div className="rounded-xl border border-dashed border-slate-200 px-5 py-12 text-center text-[12.5px] text-slate-400 dark:border-slate-700">
                                Nothing to preview yet. Switch to Write and start composing your article.
                              </div>
                            )}
                          </div>

                          {form.galleryImages.length > 0 && (
                            <div className="mt-8 border-t border-slate-100 pt-5 dark:border-slate-800">
                              <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
                                Photo Gallery · {form.galleryImages.length}{' '}
                                {form.galleryImages.length === 1 ? 'photo' : 'photos'}
                              </p>
                              <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                                {form.galleryImages.map((url, idx) => (
                                  <img
                                    key={`${url}-${idx}`}
                                    src={resolveAssetUrl(url)}
                                    alt={`Gallery preview ${idx + 1}`}
                                    className="aspect-[4/3] w-full rounded-lg object-cover"
                                  />
                                ))}
                              </div>
                            </div>
                          )}
                        </article>
                      ) : (
                        <div className="flex min-h-[380px] flex-col items-center justify-center text-center">
                          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#16627a]/10 text-[#16627a] dark:bg-[#16627a]/25 dark:text-[#8bd3e2]">
                            <Eye size={20} />
                          </div>
                          <p className="mt-3 text-[13px] font-bold text-slate-700 dark:text-slate-200">
                            Live preview
                          </p>
                          <p className="mt-1 max-w-xs text-[11.5px] leading-relaxed text-slate-400">
                            Add a headline, summary and rich content to preview how your article will read.
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </section>
            </div>

            <aside className="min-w-0 space-y-5">
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_50px_-40px_rgba(9,68,84,0.5)] dark:border-slate-800 dark:bg-slate-900">
                <SectionLabel icon={Settings2}>Publishing</SectionLabel>
                <div className="mt-4 space-y-2.5">
                  <ToggleRow
                    label="Published"
                    description="Visible to readers on the public blog"
                    checked={Boolean(form.isPublished)}
                    onChange={(value) => updateField('isPublished', value)}
                  />
                  <ToggleRow
                    label="Featured Story"
                    description="Highlight at the top of the blog page"
                    checked={Boolean(form.isFeatured)}
                    onChange={(value) => updateField('isFeatured', value)}
                  />
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_50px_-40px_rgba(9,68,84,0.5)] dark:border-slate-800 dark:bg-slate-900">
                <SectionLabel icon={UserRound}>Author &amp; Details</SectionLabel>
                <div className="mt-4 space-y-3.5">
                  <div>
                    <label htmlFor="blog-author" className="mb-1.5 block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                      Author
                    </label>
                    <input
                      id="blog-author"
                      type="text"
                      value={form.author}
                      onChange={(e) => updateField('author', e.target.value)}
                      placeholder="Author name"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="blog-author-role" className="mb-1.5 block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                      Author Role
                    </label>
                    <input
                      id="blog-author-role"
                      type="text"
                      value={form.authorRole}
                      onChange={(e) => updateField('authorRole', e.target.value)}
                      placeholder="e.g. Editor-in-Chief"
                      className={inputClass}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="blog-date" className="mb-1.5 block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                        Published Date
                      </label>
                      <input
                        id="blog-date"
                        type="date"
                        value={toDateInputValue(form.date)}
                        onChange={(e) => updateField('date', fromDateInputValue(e.target.value))}
                        className="w-full rounded-lg border border-slate-200 bg-[#fbfcfd] px-2.5 py-2 text-[11.5px] text-slate-800 outline-none transition focus:border-[#16627a] focus:ring-4 focus:ring-[#16627a]/10 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label htmlFor="blog-read-time" className="mb-1.5 block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                        Read Time
                      </label>
                      <input
                        id="blog-read-time"
                        type="text"
                        value={form.readTime}
                        onChange={(e) => updateField('readTime', e.target.value)}
                        placeholder="5 min read"
                        className={`${inputClass} px-2.5 text-[11.5px]`}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="blog-tags" className="mb-1.5 block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                      Tags
                    </label>
                    <div className="relative">
                      <Tag
                        size={13}
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        id="blog-tags"
                        type="text"
                        value={form.tagsText}
                        onChange={(e) => updateField('tagsText', e.target.value)}
                        placeholder="WHO-GMP, B.Pharm, DDA"
                        className={`${inputClass} pl-8`}
                      />
                    </div>
                    {tags.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {tags.map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => removeTag(tag)}
                            title={`Remove ${tag}`}
                            className="group inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[10.5px] font-semibold text-slate-600 transition hover:bg-red-50 hover:text-red-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-red-950/40 dark:hover:text-red-300"
                          >
                            #{tag}
                            <X size={10} className="opacity-50 group-hover:opacity-100" />
                          </button>
                        ))}
                      </div>
                    )}
                    <p className="mt-1.5 text-[10.5px] text-slate-400">Separate tags with commas.</p>
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_50px_-40px_rgba(9,68,84,0.5)] dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-3">
                  <SectionLabel icon={ImageIcon}>Blog Cover Page</SectionLabel>
                </div>
                <ImageUploader
                  label="Cover Image"
                  value={form.coverImage}
                  onChange={(url) => updateField('coverImage', url)}
                  largePreview
                  hint="Shown on blog cards, the featured story and the article header. Recommended 1600×900."
                />
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_50px_-40px_rgba(9,68,84,0.5)] dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-3">
                  <SectionLabel icon={Camera}>Article Photo Gallery</SectionLabel>
                </div>
                <GalleryUploader
                  label="Gallery Photos"
                  images={form.galleryImages}
                  onChange={(images) => updateField('galleryImages', images)}
                />
              </section>
            </aside>
          </div>
        </div>
      </form>
    </div>
  );
}
