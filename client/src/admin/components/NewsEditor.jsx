import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Calendar,
  Camera,
  Eye,
  FileText,
  Loader2,
  PenSquare,
  Save,
  Settings2,
  ShieldAlert,
  UserRound,
} from 'lucide-react';
import GalleryUploader from './GalleryUploader';
import RichTextEditor from './RichTextEditor';
import { prepareArticleHtml, stripHtml, toEditableHtml } from '../../utils/blogContent';
import { resolveAssetUrl } from '../../services/api';
import {
  NEWS_CATEGORIES,
  NEWS_CATEGORY_OPTIONS,
  NEWS_OTHER_CATEGORY,
} from '../../data/newsCategories';

const inputClass =
  'w-full rounded-lg border border-slate-200 bg-[#fbfcfd] px-3 py-2 text-[12.5px] text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#16627a] focus:ring-4 focus:ring-[#16627a]/10 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100';

function todayLabel() {
  return new Date().toLocaleDateString('en-US', {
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
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-all ${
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

export default function NewsEditor({ initialForm, editingId = null, onClose, onSave, notify }) {
  const initialCategory = String(initialForm?.category || '').trim();
  const initialCategoryIsFixed = NEWS_CATEGORIES.includes(initialCategory);
  const initialCategoryIsCustom =
    Boolean(initialCategory) &&
    !initialCategoryIsFixed &&
    initialCategory !== NEWS_OTHER_CATEGORY;

  const [form, setForm] = useState(() => ({
    title: '',
    category: initialCategory || 'Pricing & Policy',
    authority: 'Department of Drug Administration (DDA)',
    date: todayLabel(),
    urgent: false,
    excerpt: '',
    fullContent: '',
    author: 'Health Desk Nepal',
    showOnHome: true,
    isActive: true,
    ...initialForm,
    galleryImages: Array.isArray(initialForm?.galleryImages) ? initialForm.galleryImages : [],
  }));
  const [categoryChoice, setCategoryChoice] = useState(() => {
    if (!initialCategory) return 'Pricing & Policy';
    return initialCategoryIsFixed ? initialCategory : NEWS_OTHER_CATEGORY;
  });
  const [customCategory, setCustomCategory] = useState(() =>
    initialCategoryIsCustom ? initialCategory : ''
  );
  const [activeTab, setActiveTab] = useState('write');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const plainContent = useMemo(() => stripHtml(toEditableHtml(form.fullContent)), [form.fullContent]);
  const wordCount = useMemo(
    () => (plainContent ? plainContent.split(/\s+/).filter(Boolean).length : 0),
    [plainContent]
  );
  const previewHtml = useMemo(
    () => prepareArticleHtml(toEditableHtml(form.fullContent)).html,
    [form.fullContent]
  );
  const hasBodyContent = Boolean(plainContent) || /<img\b/i.test(form.fullContent);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleCategoryChange = (value) => {
    setCategoryChoice(value);
    if (value !== NEWS_OTHER_CATEGORY) setCustomCategory('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (saving) return;

    const title = form.title.trim();
    const excerpt = form.excerpt.trim();
    const date = form.date.trim();
    const category =
      categoryChoice === NEWS_OTHER_CATEGORY
        ? customCategory.trim() || NEWS_OTHER_CATEGORY
        : categoryChoice;

    if (!title) {
      setError('A headline title is required.');
      return;
    }
    if (!category) {
      setError('Select a category for this news or notice post.');
      return;
    }
    if (!date) {
      setError('A publish date is required.');
      return;
    }
    if (!excerpt) {
      setError('A short excerpt is required.');
      return;
    }
    if (!hasBodyContent) {
      setError('Full article content is required. Write it in the rich text editor.');
      setActiveTab('write');
      return;
    }

    setError('');
    setSaving(true);
    try {
      const payload = {
        title,
        category,
        authority: form.authority.trim() || 'Nepal Pharma Times Desk',
        date,
        urgent: Boolean(form.urgent),
        excerpt,
        fullContent: form.fullContent,
        author: form.author.trim() || 'Health Desk Nepal',
        showOnHome: Boolean(form.showOnHome),
        isActive: Boolean(form.isActive),
        galleryImages: Array.isArray(form.galleryImages) ? form.galleryImages : [],
      };
      await onSave(payload, editingId);
    } catch (err) {
      const message = err.message || 'Could not save the news post.';
      setError(message);
      if (notify) notify(message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const coverImage = form.galleryImages[0] || '';
  const extraPhotos = form.galleryImages.slice(1);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={editingId ? 'Edit news or notice post' : 'Write new news or notice post'}
      className="fixed inset-0 z-[200] bg-[#eef3f6] dark:bg-slate-950"
    >
      <form onSubmit={handleSubmit} className="flex h-full min-h-0 flex-col" noValidate>
        <header className="flex shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 shadow-[0_8px_28px_-24px_rgba(9,68,84,0.55)] sm:px-6 dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            onClick={onClose}
            title="Back to News & Notices"
            aria-label="Back to News & Notices"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-[#16627a]/40 hover:bg-slate-50 hover:text-[#16627a] dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <ArrowLeft size={16} />
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h2 className="truncate text-[15px] font-extrabold tracking-tight text-slate-900 sm:text-[17px] dark:text-white">
                {editingId ? 'Edit News / Notice Post' : 'Write News / Notice Post'}
              </h2>
              <span
                className={`hidden shrink-0 rounded-full px-2 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wide sm:inline-flex ${
                  form.isActive
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                    : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {form.isActive ? 'Published' : 'Draft'}
              </span>
            </div>
            <p className="mt-0.5 hidden truncate text-[11px] text-slate-400 sm:block">
              Full-page editorial composer · {wordCount} {wordCount === 1 ? 'word' : 'words'}
              {form.urgent ? ' · Urgent notice' : ''}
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
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Update Post'
                    : form.isActive
                      ? 'Publish Post'
                      : 'Save Draft'}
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
                <SectionLabel icon={FileText}>Headline &amp; Summary</SectionLabel>
                <label htmlFor="news-title" className="sr-only">
                  Headline Title
                </label>
                <input
                  id="news-title"
                  type="text"
                  value={form.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  placeholder="Enter the headline title..."
                  className="mt-3 w-full rounded-xl border border-slate-200 bg-[#fbfcfd] px-4 py-3 text-[20px] font-extrabold leading-snug tracking-tight text-slate-900 outline-none transition placeholder:font-semibold placeholder:text-slate-400 focus:border-[#16627a] focus:ring-4 focus:ring-[#16627a]/10 sm:text-[24px] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />

                <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="news-excerpt"
                      className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400"
                    >
                      Short Excerpt <span className="text-red-500">*</span>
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
                    id="news-excerpt"
                    rows={3}
                    value={form.excerpt}
                    onChange={(e) => updateField('excerpt', e.target.value)}
                    placeholder="Write a 1–2 sentence summary shown on news cards and search results..."
                    className="mt-2 w-full resize-y rounded-xl border border-slate-200 bg-[#fbfcfd] px-3.5 py-3 text-[13px] leading-relaxed text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#16627a] focus:ring-4 focus:ring-[#16627a]/10 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white shadow-[0_18px_50px_-40px_rgba(9,68,84,0.5)] dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-wrap items-center justify-between gap-3 px-5 pb-4 pt-5 sm:px-6">
                  <div>
                    <SectionLabel icon={PenSquare}>
                      Full Article Content <span className="text-red-500">*</span>
                    </SectionLabel>
                    <p className="mt-1 text-[11px] text-slate-400">
                      Use the rich text toolbar for headings, bold, lists, quotes, links, and dividers.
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
                      value={form.fullContent}
                      onChange={(html) => updateField('fullContent', html)}
                      placeholder="Write the full news story or notice content here..."
                      ariaLabel="News and notice content editor"
                    />
                  ) : (
                    <div className="max-h-[68vh] min-h-[440px] overflow-y-auto rounded-xl border border-slate-200 bg-white p-5 sm:min-h-[520px] sm:p-7 dark:border-slate-700 dark:bg-slate-900">
                      {form.title.trim() || form.excerpt.trim() || hasBodyContent ? (
                        <article>
                          {coverImage && (
                            <img
                              src={resolveAssetUrl(coverImage)}
                              alt=""
                              className="mb-6 aspect-[16/9] w-full rounded-xl object-cover"
                            />
                          )}
                          <div className="flex flex-wrap items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#e2572b]">
                            <span>News &amp; Notice</span>
                            <span className="rounded-full bg-[#e4eff3] px-2 py-0.5 text-[9px] text-[#16627a]">
                              {categoryChoice === NEWS_OTHER_CATEGORY
                                ? customCategory.trim() || NEWS_OTHER_CATEGORY
                                : categoryChoice}
                            </span>
                            {form.urgent && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[9px] text-red-700">
                                <ShieldAlert size={10} /> Urgent
                              </span>
                            )}
                          </div>
                          <h1 className="mt-2.5 text-[24px] font-extrabold leading-[1.15] tracking-tight text-slate-900 sm:text-[32px] dark:text-white">
                            {form.title.trim() || 'Untitled News Post'}
                          </h1>
                          {form.excerpt.trim() && (
                            <p className="mt-3 text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-300">
                              {form.excerpt}
                            </p>
                          )}
                          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-y border-slate-100 py-3 text-[11px] font-semibold text-slate-500 dark:border-slate-800 dark:text-slate-400">
                            <span>{form.author || 'Health Desk Nepal'}</span>
                            {form.authority && <span>{form.authority}</span>}
                            <span className="inline-flex items-center gap-1">
                              <Calendar size={11} /> {form.date}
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
                                Nothing to preview yet. Switch to Write and start composing the full article.
                              </div>
                            )}
                          </div>

                          {extraPhotos.length > 0 && (
                            <div className="mt-8 border-t border-slate-100 pt-5 dark:border-slate-800">
                              <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
                                Photo Gallery · {extraPhotos.length}{' '}
                                {extraPhotos.length === 1 ? 'photo' : 'photos'}
                              </p>
                              <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                                {extraPhotos.map((url, idx) => (
                                  <img
                                    key={`${url}-${idx}`}
                                    src={resolveAssetUrl(url)}
                                    alt={`Gallery preview ${idx + 2}`}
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
                            Add a headline, summary, and rich content to preview how the post will read.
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
                    description="Visible to readers on the public news page"
                    checked={Boolean(form.isActive)}
                    onChange={(value) => updateField('isActive', value)}
                  />
                  <ToggleRow
                    label="Show on Homepage News Feed"
                    description="Include this post in the homepage news sections"
                    checked={Boolean(form.showOnHome)}
                    onChange={(value) => updateField('showOnHome', value)}
                  />
                  <ToggleRow
                    label="Mark as Urgent Notice"
                    description="Highlight the card with an urgent badge"
                    checked={Boolean(form.urgent)}
                    onChange={(value) => updateField('urgent', value)}
                  />
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_50px_-40px_rgba(9,68,84,0.5)] dark:border-slate-800 dark:bg-slate-900">
                <SectionLabel icon={UserRound}>Post Details</SectionLabel>
                <div className="mt-4 space-y-3.5">
                  <div>
                    <label
                      htmlFor="news-category"
                      className="mb-1.5 block text-[11px] font-bold text-slate-600 dark:text-slate-300"
                    >
                      Category <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="news-category"
                      value={categoryChoice}
                      onChange={(e) => handleCategoryChange(e.target.value)}
                      className={inputClass}
                    >
                      <option value="">Select category</option>
                      {NEWS_CATEGORY_OPTIONS.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                    {categoryChoice === NEWS_OTHER_CATEGORY && (
                      <div className="mt-2">
                        <label htmlFor="news-custom-category" className="sr-only">
                          Custom category
                        </label>
                        <input
                          id="news-custom-category"
                          type="text"
                          value={customCategory}
                          onChange={(e) => setCustomCategory(e.target.value)}
                          placeholder="Type a custom category name..."
                          className={inputClass}
                        />
                      </div>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="news-date"
                      className="mb-1.5 block text-[11px] font-bold text-slate-600 dark:text-slate-300"
                    >
                      Publish Date <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Calendar
                        size={13}
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        id="news-date"
                        type="text"
                        value={form.date}
                        onChange={(e) => updateField('date', e.target.value)}
                        placeholder="e.g. October 24, 2026"
                        className={`${inputClass} pl-8`}
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="news-authority"
                      className="mb-1.5 block text-[11px] font-bold text-slate-600 dark:text-slate-300"
                    >
                      Issuing Authority
                    </label>
                    <div className="relative">
                      <Building2
                        size={13}
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        id="news-authority"
                        type="text"
                        value={form.authority}
                        onChange={(e) => updateField('authority', e.target.value)}
                        placeholder="e.g. Department of Drug Administration (DDA)"
                        className={`${inputClass} pl-8`}
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="news-author"
                      className="mb-1.5 block text-[11px] font-bold text-slate-600 dark:text-slate-300"
                    >
                      Author
                    </label>
                    <div className="relative">
                      <UserRound
                        size={13}
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        id="news-author"
                        type="text"
                        value={form.author}
                        onChange={(e) => updateField('author', e.target.value)}
                        placeholder="Health Desk Nepal"
                        className={`${inputClass} pl-8`}
                      />
                    </div>
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_50px_-40px_rgba(9,68,84,0.5)] dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-3">
                  <SectionLabel icon={Camera}>Photos &amp; Auto Cover</SectionLabel>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
                    No cover upload needed. The first attached photo is set as cover automatically; leave
                    empty to publish without a cover.
                  </p>
                </div>
                <GalleryUploader
                  label="Article Photos"
                  images={form.galleryImages}
                  onChange={(images) => updateField('galleryImages', images)}
                  firstIsCover
                />
              </section>
            </aside>
          </div>
        </div>
      </form>
    </div>
  );
}
