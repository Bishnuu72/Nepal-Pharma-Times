import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Camera,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  Image as ImageIcon,
  Loader2,
  Mail,
  PenLine,
  Send,
  ShieldCheck,
  Tag,
  UserRound,
  X,
} from 'lucide-react';
import RichTextEditor from '../admin/components/RichTextEditor';
import ImageUploader from '../admin/components/ImageUploader';
import GalleryUploader from '../admin/components/GalleryUploader';
import { apiRequest, resolveAssetUrl } from '../services/api';
import { prepareArticleHtml, stripHtml } from '../utils/blogContent';

const inputClass =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[12.5px] text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#16627a] focus:ring-4 focus:ring-[#16627a]/10 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100';

const EMPTY_FORM = {
  title: '',
  author: '',
  authorRole: '',
  email: '',
  excerpt: '',
  content: '',
  tagsText: '',
  readTime: '',
  coverImage: '',
  galleryImages: [],
};

function SectionLabel({ icon: Icon, children }) {
  return (
    <div className="flex items-center gap-2 text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-slate-400 dark:text-slate-400">
      <Icon size={13} className="text-[#16627a] dark:text-[#8bd3e2]" />
      <span>{children}</span>
    </div>
  );
}

export default function BlogPitchPage() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [activeTab, setActiveTab] = useState('write');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(null);

  const tags = useMemo(
    () =>
      Array.from(
        new Set(
          form.tagsText
            .split(',')
            .map((tag) => tag.trim())
            .filter(Boolean)
        )
      ),
    [form.tagsText]
  );
  const plainContent = useMemo(() => stripHtml(form.content), [form.content]);
  const wordCount = useMemo(
    () => (plainContent ? plainContent.split(/\s+/).filter(Boolean).length : 0),
    [plainContent]
  );
  const previewHtml = useMemo(() => prepareArticleHtml(form.content).html, [form.content]);
  const hasBodyContent = Boolean(plainContent) || /<img\b/i.test(form.content);
  const estimatedRead = Math.max(1, Math.ceil(wordCount / 200));
  const previewLabel = tags[0] ? `#${tags[0]}` : 'Guest Story';

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const removeTag = (tagToRemove) => {
    updateField(
      'tagsText',
      tags.filter((tag) => tag !== tagToRemove).join(', ')
    );
  };

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setActiveTab('write');
    setError('');
    setSubmitted(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    if (!form.title.trim()) {
      setError('Please add a story headline.');
      return;
    }
    if (!form.author.trim()) {
      setError('Please add your name as the author.');
      return;
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address so the editorial desk can contact you.');
      return;
    }
    if (!hasBodyContent) {
      setError('Please write your story in the rich text editor before submitting.');
      setActiveTab('write');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const res = await apiRequest('/api/blog-pitches', {
        method: 'POST',
        token: '',
        body: {
          title: form.title.trim(),
          author: form.author.trim(),
          authorRole: form.authorRole.trim(),
          email: form.email.trim(),
          excerpt: form.excerpt.trim(),
          content: form.content,
          tags,
          readTime: form.readTime.trim(),
          coverImage: form.coverImage || '',
          galleryImages: Array.isArray(form.galleryImages) ? form.galleryImages : [],
        },
      });
      setSubmitted({
        title: form.title.trim(),
        email: form.email.trim(),
        id: res?.data?.id,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err.message || 'Could not submit your story pitch. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="mx-auto max-w-2xl pb-12">
        <div className="overflow-hidden rounded-3xl border border-[#cfe3dc] bg-white shadow-[0_24px_60px_-42px_rgba(9,68,84,0.55)] dark:border-slate-800 dark:bg-slate-900">
          <div className="relative overflow-hidden bg-gradient-to-br from-[#073d4b] via-[#0d5265] to-[#16627a] px-6 py-9 text-center text-white">
            <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-[#8be8c4]/20 blur-2xl" aria-hidden="true" />
            <div className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 text-[#b7f4dc]">
              <CheckCircle2 size={30} />
            </div>
            <h1 className="relative mt-4 font-serif text-[28px] font-bold leading-tight">
              Your story pitch is in!
            </h1>
            <p className="relative mx-auto mt-2 max-w-md text-[13px] leading-relaxed text-white/75">
              Thank you for sharing your perspective. Our editorial desk will review your submission and contact you at{' '}
              <span className="font-bold text-white">{submitted.email}</span>.
            </p>
          </div>
          <div className="space-y-5 px-6 py-7 text-center sm:px-8">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-left dark:border-slate-700 dark:bg-slate-800/60">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
                Submitted for review
              </p>
              <p className="mt-1 font-serif text-[18px] font-bold text-slate-900 dark:text-white">
                {submitted.title}
              </p>
              <p className="mt-1 text-[11.5px] text-slate-500 dark:text-slate-400">
                Status: Pending editorial review
              </p>
            </div>
            <p className="text-[12px] leading-relaxed text-slate-500 dark:text-slate-400">
              Approved guest stories are published on the Nepal Pharma Times blog with full credit to the author.
            </p>
            <div className="flex flex-col justify-center gap-2.5 sm:flex-row">
              <Link
                to="/blog"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#16627a] px-5 py-2.5 text-[12px] font-extrabold text-white transition hover:bg-[#0e586c]"
              >
                <ArrowLeft size={14} /> Back to Blog
              </Link>
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-[12px] font-extrabold text-slate-700 transition hover:border-[#16627a]/40 hover:text-[#16627a] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-[#3b9bb5]/50 dark:hover:text-[#8bd3e2]"
              >
                <PenLine size={14} /> Write another story
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/blog"
          className="inline-flex items-center gap-1.5 text-[11.5px] font-extrabold text-[#16627a] transition hover:underline dark:text-[#8bd3e2]"
        >
          <ArrowLeft size={14} /> Back to Blog
        </Link>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#cfe3dc] bg-[#f2f9f6] px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#16627a] dark:border-slate-700 dark:bg-slate-900 dark:text-[#8bd3e2]">
          <PenLine size={11} /> Guest story submission
        </span>
      </div>

      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#073d4b] via-[#0d5265] to-[#16627a] px-6 py-8 text-white shadow-[0_28px_65px_-42px_rgba(7,61,75,0.85)] sm:px-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[#8be8c4]/20 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-[#e8c97a]/10 blur-3xl" aria-hidden="true" />
        <div className="relative max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[9.5px] font-extrabold uppercase tracking-[0.18em] text-[#b7f4dc]">
            <PenLine size={12} /> Pitch to the Editorial Desk
          </span>
          <h1 className="mt-3 font-serif text-[28px] font-bold leading-tight tracking-tight sm:text-[34px]">
            Share a story with Nepal&rsquo;s pharmacy community
          </h1>
          <p className="mt-2.5 max-w-2xl text-[13px] leading-relaxed text-white/75">
            Write regulatory analysis, student guides, industry observations, or clinical insights using the same
            rich-text studio as our editorial team. Submitted stories go to the admin dashboard for review and
            approval before publishing.
          </p>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[12px] font-semibold text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
        >
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 shadow-[0_14px_35px_-30px_rgba(9,68,84,0.5)] dark:border-slate-800 dark:bg-slate-900 sm:px-5">
          <div>
            <p className="text-[13.5px] font-extrabold text-slate-900 dark:text-white">Write Your Guest Story</p>
            <p className="mt-0.5 text-[11px] text-slate-400">
              All fields marked with * are required. Submissions are saved as pending review.
            </p>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-lg bg-[#16627a] px-4 py-2.5 text-[12.5px] font-extrabold text-white shadow-sm shadow-[#16627a]/25 transition hover:bg-[#135265] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
            {submitting ? 'Submitting...' : 'Submit for Review'}
          </button>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_330px] lg:items-start">
          <div className="min-w-0 space-y-6">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_50px_-40px_rgba(9,68,84,0.5)] dark:border-slate-800 dark:bg-slate-900 sm:p-6">
              <SectionLabel icon={FileText}>Story Headline</SectionLabel>
              <label htmlFor="pitch-title" className="sr-only">
                Story Headline
              </label>
              <input
                id="pitch-title"
                type="text"
                required
                maxLength={300}
                value={form.title}
                onChange={(e) => updateField('title', e.target.value)}
                placeholder="Enter a compelling story headline..."
                className="mt-3 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-[20px] font-extrabold leading-snug tracking-tight text-slate-900 outline-none transition placeholder:font-semibold placeholder:text-slate-400 focus:border-[#16627a] focus:ring-4 focus:ring-[#16627a]/10 dark:border-slate-700 dark:bg-slate-800 dark:text-white sm:text-[24px]"
              />

              <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="pitch-excerpt"
                    className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400"
                  >
                    Short Summary / Excerpt
                  </label>
                  <span
                    className={`text-[10.5px] font-semibold ${
                      form.excerpt.length > 1000 ? 'text-amber-600 dark:text-amber-300' : 'text-slate-400'
                    }`}
                  >
                    {form.excerpt.length} chars
                  </span>
                </div>
                <textarea
                  id="pitch-excerpt"
                  rows={3}
                  maxLength={1000}
                  value={form.excerpt}
                  onChange={(e) => updateField('excerpt', e.target.value)}
                  placeholder="Write a compelling 1–2 sentence summary shown on blog cards and at the top of the article..."
                  className="mt-2 w-full resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-[13px] leading-relaxed text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#16627a] focus:ring-4 focus:ring-[#16627a]/10 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
                <p className="mt-1.5 text-[10.5px] text-slate-400">
                  Leave blank and we will generate a short summary from your story.
                </p>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white shadow-[0_18px_50px_-40px_rgba(9,68,84,0.5)] dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-wrap items-center justify-between gap-3 px-5 pb-4 pt-5 sm:px-6">
                <div>
                  <SectionLabel icon={PenLine}>
                    Story Content <span className="text-red-500">*</span>
                  </SectionLabel>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Use the rich text toolbar for headings, bold, lists, quotes, links, and dividers.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="hidden rounded-full bg-slate-100 px-2.5 py-1 text-[10.5px] font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-300 sm:inline-flex">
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
                    placeholder="Tell your story... Use the toolbar to format headings, bold text, lists, quotes, and links."
                    allowImageUpload={false}
                  />
                ) : (
                  <div className="max-h-[68vh] min-h-[440px] overflow-y-auto rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900 sm:min-h-[520px] sm:p-7">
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
                          <span>{previewLabel}</span>
                        </div>
                        <h1 className="mt-2.5 text-[24px] font-extrabold leading-[1.15] tracking-tight text-slate-900 dark:text-white sm:text-[32px]">
                          {form.title.trim() || 'Untitled Story'}
                        </h1>
                        {form.excerpt.trim() && (
                          <p className="mt-3 text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-300">
                            {form.excerpt}
                          </p>
                        )}
                        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-y border-slate-100 py-3 text-[11px] font-semibold text-slate-500 dark:border-slate-800 dark:text-slate-400">
                          <span>
                            {form.author.trim() || 'Your Name'}
                            {form.authorRole.trim() ? ` · ${form.authorRole.trim()}` : ''}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Calendar size={11} /> {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock size={11} /> {form.readTime.trim() || `${estimatedRead} min read`}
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
                              Nothing to preview yet. Switch to Write and start composing your story.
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
                          Add a headline, summary, and rich content to preview how your story will read.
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
              <SectionLabel icon={UserRound}>Author &amp; Contact</SectionLabel>
              <div className="mt-4 space-y-3.5">
                <div>
                  <label htmlFor="pitch-author" className="mb-1.5 block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="pitch-author"
                    type="text"
                    required
                    maxLength={150}
                    value={form.author}
                    onChange={(e) => updateField('author', e.target.value)}
                    placeholder="Your name as it should appear"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="pitch-email" className="mb-1.5 block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail size={13} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      id="pitch-email"
                      type="email"
                      required
                      maxLength={190}
                      value={form.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      placeholder="you@example.com"
                      className={`${inputClass} pl-8`}
                    />
                  </div>
                  <p className="mt-1.5 text-[10.5px] text-slate-400">
                    Used only for editorial correspondence about this story.
                  </p>
                </div>
                <div>
                  <label htmlFor="pitch-author-role" className="mb-1.5 block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                    Role / Designation
                  </label>
                  <input
                    id="pitch-author-role"
                    type="text"
                    maxLength={150}
                    value={form.authorRole}
                    onChange={(e) => updateField('authorRole', e.target.value)}
                    placeholder="e.g. Clinical Pharmacist, B.Pharm Student"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="pitch-read-time" className="mb-1.5 block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                    Read Time
                  </label>
                  <input
                    id="pitch-read-time"
                    type="text"
                    maxLength={50}
                    value={form.readTime}
                    onChange={(e) => updateField('readTime', e.target.value)}
                    placeholder={`Auto (${estimatedRead} min read)`}
                    className={inputClass}
                  />
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_50px_-40px_rgba(9,68,84,0.5)] dark:border-slate-800 dark:bg-slate-900">
              <SectionLabel icon={Tag}>Tags</SectionLabel>
              <div className="relative mt-4">
                <Tag
                  size={13}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="pitch-tags"
                  type="text"
                  value={form.tagsText}
                  onChange={(e) => updateField('tagsText', e.target.value)}
                  placeholder="WHO-GMP, DDA, Career"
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
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_50px_-40px_rgba(9,68,84,0.5)] dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-3">
                <SectionLabel icon={ImageIcon}>Cover Image</SectionLabel>
              </div>
              <ImageUploader
                label="Story Cover"
                value={form.coverImage}
                onChange={(url) => updateField('coverImage', url)}
                uploadEndpoint="/api/blog-pitches/upload-image"
                showLibrary={false}
                largePreview
                hint="Optional. Recommended 1600×900. Upload an image or paste an image URL."
              />
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_50px_-40px_rgba(9,68,84,0.5)] dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-3">
                <SectionLabel icon={Camera}>Photo Gallery</SectionLabel>
              </div>
              <GalleryUploader
                label="Gallery Photos"
                images={form.galleryImages}
                onChange={(images) => updateField('galleryImages', images)}
                uploadEndpoint="/api/blog-pitches/upload-image"
                max={8}
              />
            </section>

            <section className="rounded-2xl border border-[#cfe3dc] bg-[#f2f9f6] p-5 text-[#125468] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
              <p className="flex items-center gap-2 text-[10.5px] font-extrabold uppercase tracking-[0.16em]">
                <ShieldCheck size={14} /> Editorial Review
              </p>
              <ul className="mt-3 space-y-2 text-[11.5px] leading-relaxed">
                <li className="flex gap-2">
                  <CheckCircle2 size={13} className="mt-0.5 shrink-0 text-[#16627a] dark:text-[#8bd3e2]" />
                  Your story is sent privately to the admin editorial dashboard.
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 size={13} className="mt-0.5 shrink-0 text-[#16627a] dark:text-[#8bd3e2]" />
                  Editors may edit, approve, or decline the submission before publishing.
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 size={13} className="mt-0.5 shrink-0 text-[#16627a] dark:text-[#8bd3e2]" />
                  Only approved stories appear publicly on the blog.
                </li>
              </ul>
            </section>
          </aside>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-4 dark:border-slate-800 dark:bg-slate-900 sm:px-5">
          <p className="text-[11.5px] leading-relaxed text-slate-500 dark:text-slate-400">
            By submitting, you confirm this story is your original work and grant Nepal Pharma Times permission to
            edit and publish it with author credit.
          </p>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-lg bg-[#16627a] px-5 py-2.5 text-[12.5px] font-extrabold text-white shadow-sm shadow-[#16627a]/25 transition hover:bg-[#135265] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
            {submitting ? 'Submitting...' : 'Submit Story for Review'}
          </button>
        </div>
      </form>
    </div>
  );
}
