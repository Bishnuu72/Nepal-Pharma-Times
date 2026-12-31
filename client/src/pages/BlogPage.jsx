import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calendar,
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Heart,
  History,
  MessageCircle,
  PenLine,
  Quote,
  Search,
  Share2,
  Sparkles,
  Tag,
  TrendingUp,
  X,
} from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { apiRequest, resolveAssetUrl } from '../services/api';
import AdSlot from '../components/AdSlot';
import BlogComments from '../components/BlogComments';
import SocialFollowCard from '../components/SocialFollowCard';
import { extractMarkdownHeadings, isHtmlContent, prepareArticleHtml, slugifyHeading } from '../utils/blogContent';
import { getVisitorId } from '../utils/visitor';

const DEFAULT_THEME = {
  chip: 'bg-npt-teal-ice text-npt-teal-dark dark:bg-[#16627a]/25 dark:text-[#9fe7d3]',
  dot: 'bg-[#16627a] dark:bg-[#8bd3e2]',
  text: 'text-[#16627a] dark:text-[#8bd3e2]',
  avatar: 'from-[#16627a] to-[#3b9bb5]',
};

const CATEGORY_THEMES = {
  'Industry Insights': DEFAULT_THEME,
  'Student & Career Guide': {
    chip: 'bg-npt-green-soft text-[#476b42] dark:bg-[#5d8557]/25 dark:text-[#b7e2b0]',
    dot: 'bg-[#5d8557] dark:bg-[#a7d49c]',
    text: 'text-[#4f7549] dark:text-[#b7e2b0]',
    avatar: 'from-[#5d8557] to-[#8ab97e]',
  },
  'Clinical & Public Health': {
    chip: 'bg-amber-50 text-amber-800 dark:bg-amber-400/15 dark:text-amber-200',
    dot: 'bg-amber-500 dark:bg-amber-300',
    text: 'text-amber-700 dark:text-amber-300',
    avatar: 'from-[#b45309] to-[#f59e0b]',
  },
};

function getCategoryTheme(category) {
  return CATEGORY_THEMES[category] || DEFAULT_THEME;
}

function getInitials(name = '') {
  const words = String(name)
    .replace(/\b(Dr|Prof|Mr|Ms|Mrs)\.?\s+/gi, '')
    .replace(/[^a-zA-Z\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) return 'NP';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  if (words.length >= 3) {
    return `${words[0][0]}${words[1][0]}${words[words.length - 1][0]}`.toUpperCase();
  }
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function formatReadMinutes(readTime = '') {
  const match = String(readTime).match(/\d+/);
  return match ? match[0] : '5';
}

function getPostTimestamp(post) {
  const time = new Date(post?.date || 0).getTime();
  return Number.isNaN(time) ? 0 : time;
}

function getPostLabel(post) {
  const tag = Array.isArray(post?.tags) ? post.tags.find((item) => String(item || '').trim()) : '';
  if (tag) return `#${String(tag).trim()}`;
  return post?.isFeatured ? "Editor's Pick" : 'Insight';
}

function sortPostsByMode(posts = [], sortBy = 'recent') {
  const list = [...posts];
  const compareRecent = (a, b) =>
    getPostTimestamp(b) - getPostTimestamp(a) || Number(b.id) - Number(a.id);
  if (sortBy === 'popular') {
    return list.sort(
      (a, b) =>
        Number(b.viewsCount || 0) - Number(a.viewsCount || 0) ||
        Number(b.likesCount || 0) - Number(a.likesCount || 0) ||
        compareRecent(a, b)
    );
  }
  if (sortBy === 'oldest') {
    return list.sort(
      (a, b) => getPostTimestamp(a) - getPostTimestamp(b) || Number(a.id) - Number(b.id)
    );
  }
  return list.sort(compareRecent);
}

const BLOG_SORT_OPTIONS = [
  { id: 'recent', label: 'Recent', icon: Clock },
  { id: 'popular', label: 'Popular', icon: TrendingUp },
  { id: 'oldest', label: 'Oldest', icon: History },
];

const BLOG_SORT_COPY = {
  recent: {
    eyebrow: 'Fresh from the desk',
    title: 'Latest Perspectives',
    ariaLabel: 'Latest perspectives',
    helper: 'Newest articles first',
  },
  popular: {
    eyebrow: 'Most read by the community',
    title: 'Popular Perspectives',
    ariaLabel: 'Popular perspectives',
    helper: 'Sorted by views and likes',
  },
  oldest: {
    eyebrow: 'From the archive',
    title: 'Oldest Perspectives',
    ariaLabel: 'Oldest perspectives',
    helper: 'Published earliest first',
  },
};

function renderInlineFormatting(text) {
  const parts = String(text).split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-bold text-slate-900 dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

function renderArticleContent(content = '') {
  const lines = String(content).replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  const headingCounts = {};
  let paragraphLines = [];
  let listItems = [];
  let listType = null;
  let quoteLines = [];
  let firstParagraphDone = false;

  const flushParagraph = () => {
    if (paragraphLines.length === 0) return;
    const text = paragraphLines.join(' ').trim();
    paragraphLines = [];
    if (!text) return;
    const isFirst = !firstParagraphDone;
    if (isFirst) firstParagraphDone = true;
    blocks.push(
      <p
        key={`p-${blocks.length}`}
        className={`mb-5 text-[15px] leading-[1.85] text-slate-700 dark:text-slate-300 sm:text-[15.5px] ${
          isFirst
            ? 'first-letter:float-left first-letter:mr-2 first-letter:font-serif first-letter:text-[48px] first-letter:font-bold first-letter:leading-[0.86] first-letter:text-[#16627a] dark:first-letter:text-[#8be8c4]'
            : ''
        }`}
      >
        {renderInlineFormatting(text)}
      </p>
    );
  };

  const flushList = () => {
    if (listItems.length === 0) return;
    const items = listItems;
    const type = listType;
    listItems = [];
    listType = null;

    if (type === 'ol') {
      blocks.push(
        <ol key={`ol-${blocks.length}`} className="my-5 space-y-2.5">
          {items.map((item, idx) => (
            <li key={idx} className="flex gap-3 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-npt-teal-ice text-[10px] font-extrabold text-[#16627a] dark:bg-[#16627a]/30 dark:text-[#8be8c4]">
                {idx + 1}
              </span>
              <span>{renderInlineFormatting(item)}</span>
            </li>
          ))}
        </ol>
      );
    } else {
      blocks.push(
        <ul key={`ul-${blocks.length}`} className="my-5 space-y-2.5">
          {items.map((item, idx) => (
            <li key={idx} className="flex gap-3 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">
              <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#16627a] dark:bg-[#8be8c4]" />
              <span>{renderInlineFormatting(item)}</span>
            </li>
          ))}
        </ul>
      );
    }
  };

  const flushQuote = () => {
    if (quoteLines.length === 0) return;
    const text = quoteLines.join(' ').trim();
    quoteLines = [];
    if (!text) return;
    blocks.push(
      <blockquote
        key={`q-${blocks.length}`}
        className="my-6 rounded-r-2xl border-l-4 border-[#16627a] bg-[#eff7f9] px-5 py-4 font-serif text-[16px] italic leading-relaxed text-[#0f4f63] dark:border-[#5fb8cc] dark:bg-[#16627a]/20 dark:text-[#c8eef5]"
      >
        {renderInlineFormatting(text)}
      </blockquote>
    );
  };

  const flushAll = () => {
    flushParagraph();
    flushList();
    flushQuote();
  };

  lines.forEach((rawLine) => {
    const line = rawLine.trim();
    if (!line) {
      flushAll();
      return;
    }

    if (line.startsWith('### ')) {
      flushAll();
      const text = line.replace(/^###\s+/, '');
      blocks.push(
        <h3
          key={`h3-${blocks.length}`}
          className="mb-2 mt-7 font-serif text-[19px] font-bold text-slate-900 dark:text-white"
        >
          {renderInlineFormatting(text)}
        </h3>
      );
      return;
    }

    if (line.startsWith('## ')) {
      flushAll();
      const text = line.replace(/^##\s+/, '');
      const base = slugifyHeading(text) || 'section';
      const count = headingCounts[base] || 0;
      headingCounts[base] = count + 1;
      const id = count === 0 ? base : `${base}-${count}`;
      blocks.push(
        <h2
          key={`h2-${blocks.length}`}
          id={id}
          className="mb-3 mt-9 flex items-center gap-3 font-serif text-[22px] font-bold leading-snug text-slate-900 dark:text-white sm:text-[25px]"
        >
          <span className="hidden h-6 w-1 shrink-0 rounded-full bg-gradient-to-b from-[#16627a] to-[#5d8557] sm:block" aria-hidden="true" />
          <span>{renderInlineFormatting(text)}</span>
        </h2>
      );
      return;
    }

    if (line.startsWith('- ') || line.startsWith('* ')) {
      flushParagraph();
      flushQuote();
      if (listType === 'ol') flushList();
      listType = 'ul';
      listItems.push(line.replace(/^[-*]\s+/, ''));
      return;
    }

    const orderedMatch = line.match(/^\d+[.)]\s+(.*)$/);
    if (orderedMatch) {
      flushParagraph();
      flushQuote();
      if (listType === 'ul') flushList();
      listType = 'ol';
      listItems.push(orderedMatch[1]);
      return;
    }

    if (line.startsWith('> ')) {
      flushParagraph();
      flushList();
      quoteLines.push(line.replace(/^>\s?/, ''));
      return;
    }

    flushList();
    flushQuote();
    paragraphLines.push(line);
  });

  flushAll();
  return blocks;
}

function BlogCard({ post, index = 0 }) {
  const theme = getCategoryTheme(post.category);
  const initials = getInitials(post.author);

  return (
    <Link
      to={`/blog/${post.slug}`}
      style={{ animationDelay: `${Math.min(index, 5) * 65}ms` }}
      className="blog-rise group flex flex-col overflow-hidden rounded-xl border border-black/5 bg-white shadow-[0_18px_50px_-32px_rgba(0,0,0,0.55)] outline-none transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_26px_60px_-30px_rgba(0,0,0,0.65)] focus-visible:ring-2 focus-visible:ring-[#f0b35c] dark:border-white/10 dark:bg-slate-900"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-slate-100 dark:bg-slate-800">
        {post.coverImage ? (
          <img
            src={resolveAssetUrl(post.coverImage)}
            alt={post.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
          />
        ) : (
          <div className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${theme.avatar}`}>
            <BookOpen size={34} className="text-white/85" />
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-transparent" aria-hidden="true" />
        {post.galleryImages?.length > 0 && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-md bg-black/60 px-2 py-1 text-[9.5px] font-bold uppercase tracking-[0.08em] text-white backdrop-blur-sm">
            <Camera size={11} /> {post.galleryImages.length} Photos
          </span>
        )}
        {post.readTime && (
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-md bg-[#f7f4ec] px-2.5 py-1 text-[9.5px] font-extrabold uppercase tracking-wide text-slate-900 shadow-sm">
            <Clock size={11} className="text-[#e2572b]" /> {formatReadMinutes(post.readTime)} min
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <span
            title={getPostLabel(post)}
            className="min-w-0 truncate text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#e2572b]"
          >
            {getPostLabel(post)}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 text-[9.5px] font-bold uppercase tracking-wide text-slate-400 dark:text-slate-500">
            {post.isFeatured ? (
              <>
                <Sparkles size={10} className="text-amber-500" /> Featured
              </>
            ) : (
              post.date
            )}
          </span>
        </div>

        <h3 className="mt-2 text-[17.5px] font-extrabold leading-[1.25] tracking-tight text-slate-900 transition-colors group-hover:text-[#16627a] sm:text-[19px] dark:text-white dark:group-hover:text-[#8bd3e2]">
          <span className="line-clamp-2">{post.title}</span>
        </h3>

        <p className="mt-2.5 line-clamp-2 text-[12.5px] leading-relaxed text-slate-600 dark:text-slate-300">
          {post.excerpt}
        </p>

        <div className="mb-4 mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-bold text-slate-400 dark:text-slate-500">
          <span className="inline-flex items-center gap-1">
            <Eye size={11} /> {post.viewsCount || 0} views
          </span>
          <span className="inline-flex items-center gap-1">
            <Heart size={11} /> {post.likesCount || 0} likes
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${theme.avatar} text-[9.5px] font-extrabold text-white shadow-sm`}>
              {initials}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[11.5px] font-extrabold text-slate-800 dark:text-slate-100">
                {post.author}
              </span>
              {post.authorRole && (
                <span className="block truncate text-[10px] font-medium text-slate-400 dark:text-slate-500">
                  {post.authorRole}
                </span>
              )}
            </span>
          </div>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition-all duration-300 group-hover:border-[#16627a] group-hover:bg-[#16627a] group-hover:text-white dark:border-slate-700 dark:text-slate-300 dark:group-hover:border-[#3b9bb5] dark:group-hover:bg-[#16627a]">
            <ArrowUpRight size={14} />
          </span>
        </div>
      </div>
    </Link>
  );
}

function EditorialNoteCard({ index = 0, wide = false }) {
  return (
    <aside
      style={{ animationDelay: `${Math.min(index, 5) * 65}ms` }}
      className={`blog-rise relative flex flex-col justify-between overflow-hidden rounded-xl border border-black/5 bg-[#f5efe3] p-5 text-slate-900 shadow-[0_18px_50px_-32px_rgba(0,0,0,0.45)] sm:p-6 dark:border-white/10 dark:bg-[#15232c] dark:text-white ${
        wide ? 'sm:col-span-2' : ''
      }`}
    >
      <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-[#e2572b]/15 blur-2xl" aria-hidden="true" />
      <div className="relative">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e2572b] text-white shadow-sm">
          <Quote size={18} />
        </span>
        <p className="mt-4 font-serif text-[18px] font-bold leading-snug text-slate-900 dark:text-white">
          &ldquo;Independent, verified, and student-first — journalism that keeps Nepal&rsquo;s pharmacy community informed.&rdquo;
        </p>
      </div>
      <div className="relative mt-5">
        <p className="text-[9.5px] font-extrabold uppercase tracking-[0.18em] text-[#e2572b] dark:text-[#f0a884]">
          The Editorial Desk
        </p>
        <p className="mt-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">Nepal Pharma Times</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            to="/news"
            className="rounded-full border border-slate-900/15 bg-white/70 px-3 py-1.5 text-[10.5px] font-bold text-slate-800 transition hover:border-[#16627a]/50 hover:text-[#16627a] dark:border-white/15 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
          >
            Regulatory News
          </Link>
          <Link
            to="/study-materials"
            className="rounded-full border border-slate-900/15 bg-white/70 px-3 py-1.5 text-[10.5px] font-bold text-slate-800 transition hover:border-[#16627a]/50 hover:text-[#16627a] dark:border-white/15 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
          >
            Study Hub
          </Link>
        </div>
      </div>
    </aside>
  );
}

function SidebarEditorialCard({ logoUrl }) {
  return (
    <div className="overflow-hidden rounded-xl border border-black/5 bg-white shadow-[0_20px_55px_-35px_rgba(0,0,0,0.55)] dark:border-white/10 dark:bg-slate-900">
      <div className="relative overflow-hidden bg-gradient-to-br from-[#0d5265] via-[#16627a] to-[#0a3543] px-6 py-7">
        <div className="editorial-grid pointer-events-none absolute inset-0 opacity-80" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#8be8c4]/20 blur-2xl" aria-hidden="true" />
        <div className="relative flex min-h-[138px] items-center justify-center">
          <div className="rounded-xl bg-[#fbfcfa] px-5 py-4 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.55)] ring-1 ring-black/5">
            <img src={logoUrl} alt="Nepal Pharma Times" className="h-12 w-auto max-w-[190px] object-contain" />
          </div>
        </div>
      </div>
      <div className="p-5">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#e2572b]">The Editorial Desk</p>
        <h3 className="mt-2 font-serif text-[20px] font-bold leading-snug text-slate-900 dark:text-white">
          Independent journalism for Nepal&rsquo;s pharmacy community.
        </h3>
        <p className="mt-2.5 text-[12px] leading-relaxed text-slate-600 dark:text-slate-300">
          Verified regulatory tracking, student-first guides, and industry analysis — delivered with editorial
          independence.
        </p>
        <div className="mt-4 flex flex-col gap-2">
          <Link
            to="/about"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-900/15 px-3.5 py-2 text-[11px] font-extrabold text-slate-800 transition hover:border-[#16627a] hover:bg-[#16627a] hover:text-white dark:border-white/20 dark:text-white dark:hover:border-[#16627a] dark:hover:bg-[#16627a]"
          >
            Read our editorial standards <ArrowUpRight size={13} />
          </Link>
          <Link
            to="/blog/pitch"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-[11px] font-extrabold text-white transition hover:bg-[#16627a] dark:bg-white dark:text-slate-900 dark:hover:bg-[#8bd3e2]"
          >
            Pitch a story <PenLine size={12} />
          </Link>
        </div>
      </div>
    </div>
  );
}

function PostListCard({ eyebrow = 'Recent', title, icon: Icon = BookOpen, posts = [], meta = 'read' }) {
  if (posts.length === 0) return null;
  const items = posts.slice(0, 4);

  return (
    <div className="rounded-xl border border-black/5 bg-white p-5 shadow-[0_20px_55px_-35px_rgba(0,0,0,0.55)] dark:border-white/10 dark:bg-slate-900">
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#e2572b]">{eyebrow}</p>
          <h3 className="mt-0.5 font-serif text-[18px] font-bold text-slate-900 dark:text-white">{title}</h3>
        </div>
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300">
          <Icon size={14} />
        </span>
      </div>

      <div className="mt-2 divide-y divide-slate-100 dark:divide-slate-800">
        {items.map((post) => (
          <Link key={post.id} to={`/blog/${post.slug}`} className="group flex items-start gap-3 py-3 last:pb-0">
            <div className="relative h-[64px] w-[80px] shrink-0 overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">
              {post.coverImage ? (
                <img
                  src={resolveAssetUrl(post.coverImage)}
                  alt={post.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-slate-400">
                  <BookOpen size={18} />
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p
                title={getPostLabel(post)}
                className="truncate text-[9px] font-extrabold uppercase tracking-[0.14em] text-[#e2572b]"
              >
                {getPostLabel(post)}
              </p>
              <h4 className="mt-1 line-clamp-2 text-[12.5px] font-extrabold leading-snug text-slate-900 transition-colors group-hover:text-[#16627a] dark:text-slate-100 dark:group-hover:text-[#8bd3e2]">
                {post.title}
              </h4>
              {meta === 'views' ? (
                <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] font-semibold text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Eye size={10} /> {post.viewsCount || 0} views
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Heart size={10} /> {post.likesCount || 0} likes
                  </span>
                </p>
              ) : (
                <p className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-slate-400">
                  <Clock size={10} /> {post.readTime || '5 min read'}
                </p>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

function ArticleGallery({ images = [], title = '' }) {
  const [lightboxIndex, setLightboxIndex] = useState(null);

  useEffect(() => {
    if (lightboxIndex === null || images.length === 0) return undefined;
    const handleKey = (event) => {
      if (event.key === 'Escape') setLightboxIndex(null);
      if (event.key === 'ArrowRight') {
        setLightboxIndex((idx) => (idx === null ? idx : (idx + 1) % images.length));
      }
      if (event.key === 'ArrowLeft') {
        setLightboxIndex((idx) => (idx === null ? idx : (idx - 1 + images.length) % images.length));
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIndex, images.length]);

  if (images.length === 0) return null;
  const activeImage = lightboxIndex === null ? null : images[lightboxIndex] || null;

  return (
    <section className="mt-9 border-t border-slate-100 pt-7 dark:border-slate-800" aria-label="Photo gallery">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#e2572b]">
            <Camera size={12} /> Photo Gallery
          </p>
          <h2 className="mt-1 font-serif text-[21px] font-bold text-slate-900 dark:text-white">
            Inside this story
          </h2>
        </div>
        <span className="text-[11px] font-semibold text-slate-400">
          {images.length} {images.length === 1 ? 'photo' : 'photos'}
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {images.map((image, idx) => (
          <button
            key={`${image}-${idx}`}
            type="button"
            onClick={() => setLightboxIndex(idx)}
            aria-label={`Open gallery photo ${idx + 1}`}
            className={`group relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16627a] dark:border-slate-800 dark:bg-slate-800 ${
              idx === 0 && images.length > 1 ? 'sm:col-span-2' : ''
            }`}
          >
            <img
              src={resolveAssetUrl(image)}
              alt={`${title ? `${title} — ` : ''}photo ${idx + 1}`}
              loading="lazy"
              className={`w-full object-cover transition-transform duration-700 group-hover:scale-[1.03] ${
                idx === 0 && images.length > 1 ? 'aspect-[16/9] sm:aspect-[21/9]' : 'aspect-[4/3]'
              }`}
            />
            <span className="absolute left-3 top-3 flex h-6 min-w-6 items-center justify-center rounded-full bg-black/60 px-2 text-[9.5px] font-extrabold text-white backdrop-blur-sm">
              {String(idx + 1).padStart(2, '0')}
            </span>
            <span className="absolute bottom-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-800 opacity-0 shadow transition group-hover:opacity-100">
              <Camera size={14} />
            </span>
          </button>
        ))}
      </div>

      {activeImage && (
        <div
          className="fixed inset-0 z-[140] flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          onClick={() => setLightboxIndex(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="Close photo viewer"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/20"
          >
            <X size={18} />
          </button>

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  setLightboxIndex((idx) => (idx === null ? idx : (idx - 1 + images.length) % images.length));
                }}
                aria-label="Previous photo"
                className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/20 sm:left-6"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  setLightboxIndex((idx) => (idx === null ? idx : (idx + 1) % images.length));
                }}
                aria-label="Next photo"
                className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/20 sm:right-6"
              >
                <ChevronRight size={20} />
              </button>
            </>
          )}

          <figure className="max-h-[86vh] max-w-5xl" onClick={(event) => event.stopPropagation()}>
            <img
              src={resolveAssetUrl(activeImage)}
              alt={`${title ? `${title} — ` : ''}photo ${lightboxIndex + 1}`}
              className="max-h-[78vh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
            />
            <figcaption className="mt-3 flex items-center justify-center gap-2 text-[11.5px] font-semibold text-white/80">
              <span className="rounded-full bg-white/10 px-2.5 py-1">
                {lightboxIndex + 1} / {images.length}
              </span>
              <span className="truncate">{title}</span>
            </figcaption>
          </figure>
        </div>
      )}
    </section>
  );
}

function ReadingProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      const percent = scrollable > 0 ? Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100)) : 0;
      setProgress(percent);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  return (
    <div className="fixed inset-x-0 top-0 z-[70] h-[3px] bg-transparent" aria-hidden="true">
      <div
        className="h-full rounded-r-full bg-gradient-to-r from-[#16627a] via-[#2a98a8] to-[#5d8557] transition-[width] duration-150 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

export default function BlogPage() {
  const { slug } = useParams();
  const { data, refreshSiteData } = useSiteData();
  const blogs = data.blogs || [];
  const pages = data.siteContents?.pages || {};
  const general = data.siteContents?.general || {};
  const editorialEmail =
    general.footerEmail || data.siteContents?.about?.contactInfo?.email || 'info@nepalpharmatimes.com.np';
  const siteLogo = resolveAssetUrl(general.logoUrl || '/Nepal Pharma Times Logo.png');
  const socials = {
    ...(general.footerSocials || {}),
    ...(general.headerSocials || {}),
    ...(general.socials || {}),
  };
  const blogAds = data.siteContents?.adBanners?.blog || {};

  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const [visibleCount, setVisibleCount] = useState(6);
  const [copied, setCopied] = useState(false);
  const [fetchedBlog, setFetchedBlog] = useState(null);
  const [activeHeadingId, setActiveHeadingId] = useState('');
  const [engagement, setEngagement] = useState({ slug: null, liked: false, likesCount: 0, comments: [] });
  const [likeBusy, setLikeBusy] = useState(false);
  const [likeError, setLikeError] = useState('');

  const localMatch = slug ? blogs.find((b) => b.slug === slug || String(b.id) === slug) : null;
  const fetchedMatch = slug && fetchedBlog?.slug === slug ? fetchedBlog.data : undefined;
  const article = slug ? (fetchedMatch === undefined ? localMatch : fetchedMatch || localMatch) : null;
  const detailLoading = Boolean(slug) && !article && fetchedBlog?.slug !== slug;

  const currentEngagement =
    engagement.slug === slug
      ? engagement
      : {
          slug,
          liked: Boolean(article?.liked),
          likesCount: Number(article?.likesCount || 0),
          comments: Array.isArray(article?.comments) ? article.comments : [],
        };
  const liked = currentEngagement.liked;
  const likesCount = currentEngagement.likesCount;
  const comments = currentEngagement.comments;

  const articleIsHtml = article ? isHtmlContent(article.content) : false;
  const preparedArticle = useMemo(
    () => (article && articleIsHtml ? prepareArticleHtml(article.content) : { html: '', headings: [] }),
    [article, articleIsHtml]
  );
  const articleHeadings = useMemo(() => {
    if (!article) return [];
    return articleIsHtml ? preparedArticle.headings : extractMarkdownHeadings(article.content);
  }, [article, articleIsHtml, preparedArticle]);

  const activeHeading = articleHeadings.some((heading) => heading.id === activeHeadingId)
    ? activeHeadingId
    : articleHeadings[0]?.id || '';

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  useEffect(() => {
    if (!slug && typeof refreshSiteData === 'function') {
      refreshSiteData();
    }
  }, [slug, refreshSiteData]);

  useEffect(() => {
    if (!slug) return undefined;
    let cancelled = false;
    const visitorId = getVisitorId();
    apiRequest(`/api/blogs/${encodeURIComponent(slug)}?visitorId=${encodeURIComponent(visitorId)}`)
      .then((res) => {
        if (cancelled) return;
        const next = res?.data || null;
        setFetchedBlog({ slug, data: next });
        setLikeError('');
        if (next) {
          setEngagement({
            slug,
            liked: Boolean(next.liked),
            likesCount: Number(next.likesCount || 0),
            comments: Array.isArray(next.comments) ? next.comments : [],
          });
        }
      })
      .catch(() => {
        if (!cancelled) setFetchedBlog({ slug, data: null });
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  useEffect(() => {
    if (!slug || articleHeadings.length === 0) return undefined;
    if (typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveHeadingId(visible[0].target.id);
        }
      },
      { rootMargin: '-110px 0px -68% 0px', threshold: 0 }
    );

    articleHeadings.forEach((heading) => {
      const target = document.getElementById(heading.id);
      if (target) observer.observe(target);
    });

    return () => observer.disconnect();
  }, [slug, articleHeadings]);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleLike = async () => {
    if (!article || likeBusy) return;
    setLikeBusy(true);
    setLikeError('');
    try {
      const res = await apiRequest(`/api/blogs/${encodeURIComponent(article.slug || slug)}/like`, {
        method: 'POST',
        body: { visitorId: getVisitorId() },
      });
      setEngagement((prev) => {
        const base =
          prev.slug === slug
            ? prev
            : {
                slug,
                liked: Boolean(article?.liked),
                likesCount: Number(article?.likesCount || 0),
                comments: Array.isArray(article?.comments) ? article.comments : [],
              };
        return {
          ...base,
          slug,
          liked: Boolean(res.data?.liked),
          likesCount: Number(res.data?.likesCount || 0),
        };
      });
    } catch (err) {
      setLikeError(err.message || 'Could not update like. Please try again.');
    } finally {
      setLikeBusy(false);
    }
  };

  const handleCommentAdded = (newComment) => {
    setEngagement((prev) => {
      const base =
        prev.slug === slug
          ? prev
          : {
              slug,
              liked: Boolean(article?.liked),
              likesCount: Number(article?.likesCount || 0),
              comments: Array.isArray(article?.comments) ? article.comments : [],
            };
      return { ...base, slug, comments: [newComment, ...(base.comments || [])] };
    });
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSortBy('recent');
    setVisibleCount(6);
  };

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    setVisibleCount(6);
  };

  const handleSortChange = (value) => {
    if (value === sortBy) return;
    setSortBy(value);
    setVisibleCount(6);
  };

  const scrollToHeading = (id) => {
    const target = document.getElementById(id);
    if (!target) return;
    const top = target.getBoundingClientRect().top + window.scrollY - 28;
    window.scrollTo({ top, behavior: 'smooth' });
    setActiveHeadingId(id);
  };

  if (slug) {
    if (!article) {
      if (detailLoading) {
        return (
          <div className="pb-12">
            <div className="flex items-center justify-between">
              <div className="h-8 w-32 animate-pulse rounded-full bg-slate-200 dark:bg-slate-800" />
              <div className="h-8 w-28 animate-pulse rounded-full bg-slate-200 dark:bg-slate-800" />
            </div>
            <div className="mx-auto mt-8 max-w-3xl space-y-4">
              <div className="mx-auto h-6 w-40 animate-pulse rounded-full bg-slate-200 dark:bg-slate-800" />
              <div className="mx-auto h-10 w-11/12 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
              <div className="mx-auto h-10 w-3/4 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
              <div className="mx-auto h-4 w-2/3 animate-pulse rounded-full bg-slate-200/80 dark:bg-slate-800/80" />
            </div>
            <div className="mt-8 aspect-[21/9] w-full animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800" />
            <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_270px]">
              <div className="space-y-3 rounded-3xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900">
                {[100, 94, 88, 72, 96, 60].map((width, idx) => (
                  <div
                    key={idx}
                    className="h-4 animate-pulse rounded-full bg-slate-200 dark:bg-slate-800"
                    style={{ width: `${width}%` }}
                  />
                ))}
              </div>
              <div className="hidden h-40 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800 lg:block" />
            </div>
          </div>
        );
      }

      return (
        <div className="pb-12">
          <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white px-6 py-14 text-center shadow-[0_24px_60px_-46px_rgba(9,68,84,0.5)] dark:border-slate-800 dark:bg-slate-900">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-npt-teal-ice text-[#16627a] dark:bg-[#16627a]/25 dark:text-[#8be8c4]">
              <BookOpen size={26} />
            </div>
            <h1 className="mt-4 font-serif text-[26px] font-bold text-slate-900 dark:text-white">
              Perspective not found
            </h1>
            <p className="mx-auto mt-2 max-w-md text-[13px] leading-relaxed text-slate-500 dark:text-slate-400">
              The article you&rsquo;re looking for may have been moved, unpublished, or the link may be incorrect.
            </p>
            <Link
              to="/blog"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#16627a] px-5 py-2.5 text-[11.5px] font-extrabold text-white shadow-sm shadow-[#16627a]/25 transition hover:bg-[#0e586c]"
            >
              <ArrowLeft size={14} /> Back to all perspectives
            </Link>
          </div>
        </div>
      );
    }

    const theme = getCategoryTheme(article.category);
    const authorInitials = getInitials(article.author);
    const related = blogs
      .filter((b) => String(b.id) !== String(article.id) && b.slug !== article.slug)
      .slice(0, 3);
    const relatedShowFiller = related.length % 3 === 2;

    return (
      <div className="pb-12">
        <ReadingProgress key={slug} />

        <div className="mb-6 flex items-center justify-between gap-3">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-[11.5px] font-bold text-slate-700 shadow-xs transition hover:border-[#16627a]/40 hover:text-[#16627a] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-[#3b9bb5]/50 dark:hover:text-[#8bd3e2]"
          >
            <ArrowLeft size={14} /> All Perspectives
          </Link>
          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 text-[11px] font-semibold text-slate-400 sm:inline-flex dark:text-slate-500">
              <BookOpen size={12} /> Editorial · Nepal Pharma Times
            </span>
            <button
              type="button"
              onClick={handleLike}
              disabled={likeBusy}
              aria-pressed={liked}
              aria-label={liked ? 'Unlike this article' : 'Like this article'}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[11.5px] font-bold shadow-xs transition disabled:opacity-60 ${
                liked
                  ? 'border-[#e2572b]/40 bg-[#e2572b]/10 text-[#c9481f] dark:border-[#f59e77]/40 dark:bg-[#e2572b]/20 dark:text-[#ffb08f]'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-[#e2572b]/40 hover:text-[#c9481f] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-[#f59e77]/50 dark:hover:text-[#ffb08f]'
              }`}
            >
              <Heart size={14} className={liked ? 'fill-current' : ''} />
              <span>{likeBusy ? 'Saving' : liked ? 'Liked' : 'Like'}</span>
              <span className="tabular-nums">{likesCount}</span>
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-[11.5px] font-bold text-slate-700 shadow-xs transition hover:border-[#16627a]/40 hover:text-[#16627a] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-[#3b9bb5]/50 dark:hover:text-[#8bd3e2]"
            >
              {copied ? <Check size={14} className="text-emerald-600" /> : <Share2 size={14} />}
              {copied ? 'Link Copied' : 'Share Article'}
            </button>
          </div>
        </div>
        {likeError && (
          <p role="alert" className="-mt-3 mb-5 text-right text-[11px] font-semibold text-red-600 dark:text-red-400">
            {likeError}
          </p>
        )}

        <header className="mx-auto max-w-4xl text-center">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] ${theme.chip}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${theme.dot}`} />
              {getPostLabel(article)}
            </span>
            {article.isFeatured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-[10px] font-bold text-amber-800 dark:bg-amber-400/15 dark:text-amber-200">
                <Sparkles size={12} /> Featured Story
              </span>
            )}
          </div>

          <h1 className="mt-5 font-serif text-[29px] font-bold leading-[1.16] tracking-tight text-slate-900 dark:text-white sm:text-[38px] lg:text-[44px]">
            {article.title}
          </h1>

          {article.excerpt && (
            <p className="mx-auto mt-4 max-w-2xl text-[14px] leading-relaxed text-slate-600 dark:text-slate-300 sm:text-[15px]">
              {article.excerpt}
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-3 text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-2.5 text-left">
              <span className={`flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br ${theme.avatar} text-[10.5px] font-extrabold text-white shadow-sm`}>
                {authorInitials}
              </span>
              <span>
                <span className="block text-[12px] font-extrabold text-slate-900 dark:text-white">
                  {article.author}
                </span>
                {article.authorRole && (
                  <span className="block text-[10px] font-medium text-slate-500 dark:text-slate-400">
                    {article.authorRole}
                  </span>
                )}
              </span>
            </div>
            <span className="hidden h-8 w-px bg-slate-200 sm:block dark:bg-slate-700" />
            <span className="inline-flex items-center gap-1.5">
              <Calendar size={13} className="text-[#16627a] dark:text-[#8bd3e2]" /> {article.date}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock size={13} className="text-[#16627a] dark:text-[#8bd3e2]" /> {article.readTime}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Eye size={13} className="text-[#16627a] dark:text-[#8bd3e2]" /> {article.viewsCount || 0} views
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Heart size={13} className={liked ? 'fill-current text-[#e2572b]' : 'text-[#16627a] dark:text-[#8bd3e2]'} /> {likesCount} likes
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MessageCircle size={13} className="text-[#16627a] dark:text-[#8bd3e2]" /> {comments.length} comments
            </span>
          </div>
        </header>

        {article.coverImage && (
          <figure className="relative mt-8 overflow-hidden rounded-3xl border border-slate-200 bg-slate-100 shadow-[0_30px_75px_-45px_rgba(9,68,84,0.55)] dark:border-slate-800 dark:bg-slate-800">
            <div className="aspect-[16/9] max-h-[520px] w-full sm:aspect-[21/9]">
              <img
                src={resolveAssetUrl(article.coverImage)}
                alt={article.title}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#04222b]/55 via-transparent to-transparent" aria-hidden="true" />
            <figcaption className="absolute inset-x-4 bottom-4 flex flex-wrap items-center justify-between gap-2 text-white">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/35 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white/90 backdrop-blur-sm">
                <BookOpen size={11} /> Nepal Pharma Times · Blog
              </span>
              <span className="flex items-center gap-2">
                {(article.galleryImages || []).length > 0 && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/35 px-3 py-1 text-[10px] font-semibold text-white/90 backdrop-blur-sm">
                    <Camera size={11} /> {article.galleryImages.length}{' '}
                    {article.galleryImages.length === 1 ? 'Photo' : 'Photos'}
                  </span>
                )}
                <span className="rounded-full border border-white/20 bg-black/35 px-3 py-1 text-[10px] font-semibold text-white/90 backdrop-blur-sm">
                  {article.readTime}
                </span>
              </span>
            </figcaption>
          </figure>
        )}

        <div className="mt-8">
          <AdSlot email={editorialEmail} ad={blogAds.banner} />
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_270px] lg:items-start xl:gap-8">
          <article className="min-w-0 rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_24px_60px_-46px_rgba(9,68,84,0.5)] sm:p-8 md:p-10 dark:border-slate-800 dark:bg-slate-900">
            <div>
              {articleIsHtml ? (
                <div
                  className="blog-article-html"
                  dangerouslySetInnerHTML={{ __html: preparedArticle.html }}
                />
              ) : (
                renderArticleContent(article.content)
              )}
            </div>

            <ArticleGallery images={article.galleryImages || []} title={article.title} />

            {(article.tags || []).length > 0 && (
              <div className="mt-9 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-6 dark:border-slate-800">
                <span className="mr-1 inline-flex items-center gap-1.5 text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500">
                  <Tag size={13} /> Tags
                </span>
                {article.tags.map((tag, idx) => (
                  <span
                    key={`${tag}-${idx}`}
                    className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold text-slate-600 transition-colors hover:bg-npt-teal-ice hover:text-[#125468] dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-[#16627a]/25 dark:hover:text-[#9fe7d3]"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-7 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-800/40">
              <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${theme.avatar} text-[12.5px] font-extrabold text-white shadow-md`}>
                {authorInitials}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[9.5px] font-extrabold uppercase tracking-[0.18em] text-[#16627a] dark:text-[#8bd3e2]">
                  Written by
                </p>
                <p className="mt-0.5 text-[13.5px] font-extrabold text-slate-900 dark:text-white">
                  {article.author}
                  {article.authorRole ? (
                    <span className="font-medium text-slate-500 dark:text-slate-400"> · {article.authorRole}</span>
                  ) : null}
                </p>
                <p className="mt-1 text-[12px] leading-relaxed text-slate-500 dark:text-slate-400">
                  Reporting on Nepal&rsquo;s pharmaceutical sector for students, professionals, and healthcare stakeholders.
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={handleLike}
                  disabled={likeBusy}
                  aria-pressed={liked}
                  className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border px-4 py-2 text-[11px] font-bold transition disabled:opacity-60 ${
                    liked
                      ? 'border-[#e2572b]/40 bg-[#e2572b]/10 text-[#c9481f] dark:border-[#f59e77]/40 dark:bg-[#e2572b]/20 dark:text-[#ffb08f]'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-[#e2572b]/40 hover:text-[#c9481f] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                  }`}
                >
                  <Heart size={13} className={liked ? 'fill-current' : ''} />
                  {liked ? 'Liked' : 'Like'} · {likesCount}
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-[11px] font-bold text-slate-700 transition hover:border-[#16627a]/40 hover:text-[#16627a] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  {copied ? <Check size={13} className="text-emerald-600" /> : <Share2 size={13} />}
                  {copied ? 'Copied' : 'Share'}
                </button>
              </div>
            </div>

            <BlogComments slug={article.slug || slug} comments={comments} onCommentAdded={handleCommentAdded} />
          </article>

          <aside className="space-y-5 lg:sticky lg:top-6">
            {articleHeadings.length > 0 && (
              <nav
                aria-label="Table of contents"
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_20px_50px_-44px_rgba(9,68,84,0.55)] dark:border-slate-800 dark:bg-slate-900"
              >
                <p className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
                  <BookOpen size={12} /> In this article
                </p>
                <ul className="mt-3 border-l border-slate-200 dark:border-slate-800">
                  {articleHeadings.map((heading) => {
                    const isActive = activeHeading === heading.id;
                    return (
                      <li key={heading.id}>
                        <button
                          type="button"
                          onClick={() => scrollToHeading(heading.id)}
                          className={`-ml-px block w-full border-l-2 py-1.5 pl-3.5 pr-2 text-left text-[11.5px] leading-snug transition-all ${
                            isActive
                              ? 'border-[#16627a] font-extrabold text-[#16627a] dark:border-[#5fb8cc] dark:text-[#8bd3e2]'
                              : 'border-transparent font-medium text-slate-500 hover:border-slate-300 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                          }`}
                        >
                          {heading.text}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            )}

              <AdSlot variant="sidebar" email={editorialEmail} ad={blogAds.sidebar} />

            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#073d4b] via-[#0d5265] to-[#16627a] p-5 text-white shadow-[0_24px_55px_-35px_rgba(7,61,75,0.9)]">
              <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#8be8c4]/20 blur-2xl" aria-hidden="true" />
              <div className="relative">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.16em] text-[#b7f4dc]">
                  <Sparkles size={11} /> Editorial Desk
                </span>
                <p className="mt-3 font-serif text-[18px] font-bold leading-snug">
                  Stay informed with Nepal&rsquo;s pharma pulse.
                </p>
                <p className="mt-2 text-[11.5px] leading-relaxed text-white/70">
                  Verified DDA circulars, NPC updates, academic guides, and career leads — all in one credible place.
                </p>
                <div className="mt-4 flex flex-col gap-2">
                  {[
                    { label: 'News & Notices', to: '/news' },
                    { label: 'Study Materials', to: '/study-materials' },
                    { label: 'Job Vacancy', to: '/jobs' },
                  ].map((link) => (
                    <Link
                      key={link.to}
                      to={link.to}
                      className="inline-flex items-center justify-between rounded-xl bg-white/10 px-3 py-2 text-[11.5px] font-bold text-white transition hover:bg-white/20"
                    >
                      {link.label} <ArrowUpRight size={13} />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </div>

        {related.length > 0 && (
          <section className="mt-12" aria-label="Related perspectives">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[10.5px] font-extrabold uppercase tracking-[0.22em] text-[#16627a] dark:text-[#8bd3e2]">
                  Keep exploring
                </p>
                <h2 className="mt-1 font-serif text-[24px] font-bold leading-tight text-slate-900 dark:text-white sm:text-[28px]">
                  Related Perspectives
                </h2>
              </div>
              <Link
                to="/blog"
                className="inline-flex items-center gap-1.5 text-[11.5px] font-extrabold text-[#16627a] hover:underline dark:text-[#8bd3e2]"
              >
                View all articles <ArrowRight size={14} />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {related.map((post, idx) => (
                <BlogCard key={post.id} post={post} index={idx} />
              ))}
              {relatedShowFiller && <EditorialNoteCard index={related.length} />}
            </div>
          </section>
        )}
      </div>
    );
  }

  const hasActiveFilters = searchQuery.trim() !== '' || sortBy !== 'recent';
  const filtered = blogs.filter((b) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (b.title || '').toLowerCase().includes(q) ||
      (b.excerpt || '').toLowerCase().includes(q) ||
      (b.author || '').toLowerCase().includes(q) ||
      (b.tags || []).some((tag) => String(tag).toLowerCase().includes(q));
    return matchesSearch;
  });

  const sortedFiltered = sortPostsByMode(filtered, sortBy);
  const featuredMatch = filtered.find((b) => b.isFeatured) || null;
  const featuredPost = featuredMatch || sortedFiltered[0] || null;
  const remainingPosts = featuredPost
    ? sortedFiltered.filter((b) => String(b.id) !== String(featuredPost.id))
    : [];
  const visiblePosts = remainingPosts.slice(0, visibleCount);
  const showFiller = visiblePosts.length > 0 && visiblePosts.length % 3 === 2;
  const featuredTheme = featuredPost ? getCategoryTheme(featuredPost.category) : DEFAULT_THEME;
  const sortCopy = BLOG_SORT_COPY[sortBy] || BLOG_SORT_COPY.recent;

  const sidebarPosts = featuredPost
    ? filtered.filter((b) => String(b.id) !== String(featuredPost.id))
    : filtered;
  const recentPosts = sortPostsByMode(sidebarPosts, 'recent').slice(0, 4);
  const popularPosts = sortPostsByMode(sidebarPosts, 'popular').slice(0, 4);

  const heroPosts = [...blogs]
    .sort((a, b) => Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)))
    .slice(0, 2);
  const blogStats = [
    { label: 'Articles', value: blogs.length },
    { label: 'Topics', value: new Set(blogs.flatMap((b) => b.tags || []).filter(Boolean)).size },
    { label: 'Contributors', value: new Set(blogs.map((b) => b.author).filter(Boolean)).size },
  ];

  return (
    <div className="pb-4">
      <section className="blog-rise relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#062a36] via-[#0c4a5e] to-[#16627a] px-6 py-9 text-white shadow-[0_30px_80px_-42px_rgba(6,42,54,0.85)] sm:px-10 sm:py-12">
        <div className="pointer-events-none absolute -left-24 -top-28 h-72 w-72 rounded-full bg-[#5fe0c0]/20 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-32 right-1/4 h-80 w-80 rounded-full bg-[#e8c97a]/15 blur-3xl" aria-hidden="true" />
        <div className="editorial-grid pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
        <span
          className="pointer-events-none absolute -right-2 -top-10 hidden select-none font-serif text-[190px] font-bold leading-none text-white opacity-[0.04] lg:block"
          aria-hidden="true"
        >
          &rdquo;
        </span>

        <div className="relative grid gap-10 lg:grid-cols-[1.25fr_0.75fr] lg:items-center">
          <div>
            <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-[10px] font-bold uppercase leading-snug tracking-[0.14em] text-[#d7f7ee] backdrop-blur-sm sm:text-[10.5px] sm:tracking-[0.18em]">
              <BookOpen size={13} className="shrink-0" />
              <span>{pages.blogBadge || 'Editorial Perspectives & Deep Dives'}</span>
            </div>
            <h1 className="mt-5 bg-gradient-to-r from-white via-white to-[#a7f3d0] bg-clip-text pb-1 font-serif text-[32px] font-bold leading-[1.1] tracking-tight text-transparent sm:text-[42px] lg:text-[48px]">
              {pages.blogTitle || 'Nepal Pharma Times Blog'}
            </h1>
            <p className="mt-4 max-w-2xl text-[13.5px] leading-relaxed text-white/75 sm:text-[14.5px]">
              {pages.blogDescription ||
                'In-depth commentary, career guidance for pharmacy students, regulatory analysis, and perspectives from Nepal’s pharmaceutical leaders.'}
            </p>

            <div className="mt-7 grid max-w-md grid-cols-3 divide-x divide-white/10 overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm">
              {blogStats.map((stat) => (
                <div key={stat.label} className="min-w-0 px-2.5 py-3.5 sm:px-5 sm:py-4">
                  <p className="font-serif text-[21px] font-bold leading-none text-white sm:text-[26px]">
                    {String(stat.value).padStart(2, '0')}
                  </p>
                  <p className="mt-2 break-words text-[8px] font-bold uppercase tracking-[0.1em] text-white/55 sm:text-[9.5px] sm:tracking-[0.16em]">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {heroPosts.length > 0 && (
            <div className="relative hidden h-[330px] lg:block" aria-hidden="true">
              <div className="absolute -bottom-6 right-0 h-28 w-28 rounded-full border border-dashed border-white/20" />
              {[...heroPosts].reverse().map((post, idx) => {
                const isFront = idx === heroPosts.length - 1;
                const isSingle = heroPosts.length === 1;
                const isFeaturedHero = isFront && post.isFeatured;

                if (!isFront && !isSingle) {
                  return (
                    <div
                      key={post.id ?? idx}
                      className="absolute right-8 top-0 w-[224px] rotate-[6deg] overflow-hidden rounded-2xl border border-white/25 bg-[#0b3a49] shadow-2xl shadow-black/40"
                    >
                      <div className="h-[158px] w-full bg-white/10">
                        {post.coverImage ? (
                          <img
                            src={resolveAssetUrl(post.coverImage)}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-white/60">
                            <BookOpen size={28} />
                          </div>
                        )}
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={post.id ?? idx}
                    className={`absolute overflow-hidden rounded-2xl border border-white/20 bg-[#0a3543]/95 p-2 shadow-2xl shadow-black/45 backdrop-blur-md ${
                      isSingle
                        ? 'left-1/2 top-1/2 w-[250px] -translate-x-1/2 -translate-y-1/2 -rotate-2'
                        : 'bottom-0 left-0 z-10 w-[252px] -rotate-[4deg]'
                    }`}
                  >
                    <div className="h-[142px] w-full overflow-hidden rounded-xl bg-white/10">
                      {post.coverImage ? (
                        <img
                          src={resolveAssetUrl(post.coverImage)}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-white/60">
                          <BookOpen size={28} />
                        </div>
                      )}
                    </div>
                    <div className="flex items-start justify-between gap-2 px-1.5 pb-1 pt-2.5">
                      <div className="min-w-0">
                        <p
                          className={`truncate text-[8.5px] font-extrabold uppercase tracking-[0.16em] ${
                            isFeaturedHero ? 'text-[#f3d58a]' : 'text-[#8be8c4]'
                          }`}
                        >
                          {isFeaturedHero ? "Editor's Pick" : getPostLabel(post)}
                        </p>
                        <p className="mt-1 line-clamp-2 font-serif text-[12.5px] font-bold leading-snug text-white">
                          {post.title}
                        </p>
                      </div>
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/15 text-white">
                        <ArrowUpRight size={13} />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section
        style={{ animationDelay: '70ms' }}
        className="blog-rise mt-6 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-[0_14px_40px_-30px_rgba(9,68,84,0.55)] dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-[11.5px] font-extrabold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              <BookOpen size={14} className="text-[#16627a] dark:text-[#8bd3e2]" />
              All Perspectives
            </div>

            <div className="relative w-full sm:max-w-[340px]">
              <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search articles, authors, tags..."
                aria-label="Search blog articles"
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-10 text-[12.5px] text-slate-800 placeholder:text-slate-400 transition focus:border-[#16627a] focus:outline-none focus:ring-2 focus:ring-[#16627a]/15 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => handleSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200 hover:text-slate-700 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600"
                >
                  <X size={11} />
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-2.5 border-t border-slate-100 pt-3 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[10px] font-extrabold uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500">
                Filter
              </span>
              {BLOG_SORT_OPTIONS.map((option) => {
                const Icon = option.icon;
                const active = sortBy === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => handleSortChange(option.id)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-extrabold transition ${
                      active
                        ? 'border-[#16627a] bg-[#16627a] text-white shadow-sm shadow-[#16627a]/25'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-[#16627a]/40 hover:text-[#16627a] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-[#3b9bb5]/50 dark:hover:text-[#8bd3e2]'
                    }`}
                  >
                    <Icon size={12} /> {option.label}
                  </button>
                );
              })}
            </div>
            <p className="text-[10.5px] font-semibold text-slate-400 dark:text-slate-500">
              {sortCopy.helper}
            </p>
          </div>
        </div>
      </section>

      <div className="mb-5 mt-5 flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-slate-500 dark:text-slate-400">
        <p>
          Showing <span className="font-extrabold text-slate-700 dark:text-slate-200">{filtered.length}</span> of{' '}
          <span className="font-extrabold text-slate-700 dark:text-slate-200">{blogs.length}</span>{' '}
          {blogs.length === 1 ? 'perspective' : 'perspectives'}
        </p>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-[10.5px] font-bold text-slate-600 transition hover:border-[#16627a]/40 hover:text-[#16627a] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-[#3b9bb5]/50 dark:hover:text-[#8bd3e2]"
          >
            Reset filters <X size={11} />
          </button>
        )}
      </div>

      <div className="mb-6">
        <AdSlot email={editorialEmail} ad={blogAds.banner} />
      </div>

      {filtered.length === 0 ? (
        <div className="blog-rise rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center dark:border-slate-700 dark:bg-slate-900">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-npt-teal-ice text-[#16627a] dark:bg-[#16627a]/25 dark:text-[#8be8c4]">
            <Search size={26} />
          </div>
          <h3 className="mt-4 font-serif text-[22px] font-bold text-slate-900 dark:text-white">
            {blogs.length === 0 ? 'Perspectives coming soon' : 'No perspectives found'}
          </h3>
          <p className="mx-auto mt-2 max-w-md text-[13px] leading-relaxed text-slate-500 dark:text-slate-400">
            {blogs.length === 0
              ? 'The editorial desk is preparing its first set of in-depth perspectives. Please check back soon.'
              : `No article matches “${searchQuery.trim()}”. Try a different keyword or browse all perspectives.`}
          </p>
          {blogs.length > 0 && (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#16627a] px-5 py-2.5 text-[11.5px] font-extrabold text-white shadow-sm shadow-[#16627a]/25 transition hover:bg-[#0e586c]"
            >
              Show all articles <ArrowRight size={14} />
            </button>
          )}
        </div>
      ) : (
        <div className="blog-rise relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0a1f29] via-[#081a22] to-[#06151c] p-4 shadow-[0_36px_95px_-52px_rgba(0,0,0,0.95)] sm:p-6 lg:p-8">
          <div className="editorial-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
          <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#16627a]/35 blur-3xl" aria-hidden="true" />
          <div className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-[#e2572b]/10 blur-3xl" aria-hidden="true" />

          <div className="relative grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start xl:grid-cols-[minmax(0,1fr)_345px]">
            <div className="min-w-0 space-y-7">
              {featuredPost && (
                <article
                  style={{ animationDelay: '130ms' }}
                  className="blog-rise group overflow-hidden rounded-xl bg-white shadow-[0_30px_70px_-35px_rgba(0,0,0,0.85)] ring-1 ring-black/5 dark:bg-[#0e1c24] dark:ring-white/10"
                >
                  <Link to={`/blog/${featuredPost.slug}`} className="block">
                    <div className="relative aspect-[16/9] overflow-hidden bg-slate-100 dark:bg-slate-800">
                      {featuredPost.coverImage ? (
                        <img
                          src={resolveAssetUrl(featuredPost.coverImage)}
                          alt={featuredPost.title}
                          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                        />
                      ) : (
                        <div className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${featuredTheme.avatar}`}>
                          <BookOpen size={46} className="text-white/80" />
                        </div>
                      )}
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" aria-hidden="true" />

                      <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-md bg-[#f7f4ec] px-2.5 py-1 text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-[#0f172a] shadow-sm sm:left-5 sm:top-5">
                        {featuredPost.isFeatured && <Sparkles size={11} className="text-[#e2572b]" />}
                        {featuredPost.isFeatured ? 'Featured Story' : getPostLabel(featuredPost)}
                      </span>

                      {featuredPost.galleryImages?.length > 0 && (
                        <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-md bg-black/60 px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-wide text-white backdrop-blur-sm sm:right-5 sm:top-5">
                          <Camera size={11} /> {featuredPost.galleryImages.length} Photos
                        </span>
                      )}

                      {featuredPost.readTime && (
                        <span className="absolute bottom-4 right-4 flex flex-col items-center rounded-lg bg-[#f7f4ec] px-3.5 py-2 text-center shadow-[0_14px_35px_-12px_rgba(0,0,0,0.7)] sm:bottom-5 sm:right-5 sm:px-4 sm:py-2.5">
                          <span className="text-[20px] font-black leading-none tracking-tight text-[#0f172a] sm:text-[24px]">
                            {formatReadMinutes(featuredPost.readTime)}
                          </span>
                          <span className="mt-0.5 text-[8px] font-extrabold uppercase tracking-[0.2em] text-[#64748b]">
                            Min Read
                          </span>
                        </span>
                      )}
                    </div>

                    <div className="p-5 sm:p-7 lg:p-8">
                      <div className="flex flex-wrap items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#e2572b]">
                        <span>{featuredPost.isFeatured ? "Editor's Pick" : getPostLabel(featuredPost)}</span>
                      </div>

                      <h2 className="mt-2.5 text-[25px] font-black leading-[1.12] tracking-[-0.02em] text-slate-900 transition-colors group-hover:text-[#16627a] sm:text-[31px] lg:text-[35px] dark:text-white dark:group-hover:text-[#8bd3e2]">
                        {featuredPost.title}
                      </h2>

                      <p className="mt-3 line-clamp-2 max-w-2xl text-[13px] leading-relaxed text-slate-600 sm:text-[14px] dark:text-slate-300">
                        {featuredPost.excerpt}
                      </p>

                      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        <span className="flex items-center gap-2">
                          <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${featuredTheme.avatar} text-[9px] font-extrabold text-white`}>
                            {getInitials(featuredPost.author)}
                          </span>
                          <span className="text-[11.5px] font-extrabold text-slate-900 dark:text-white">
                            {featuredPost.author}
                          </span>
                          {featuredPost.authorRole && (
                            <span className="hidden text-[10.5px] font-medium text-slate-400 sm:inline">
                              · {featuredPost.authorRole}
                            </span>
                          )}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar size={12} className="text-[#e2572b]" /> {featuredPost.date}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Clock size={12} className="text-[#e2572b]" /> {featuredPost.readTime || '5 min read'}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Eye size={12} className="text-[#e2572b]" /> {featuredPost.viewsCount || 0} views
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Heart size={12} className="text-[#e2572b]" /> {featuredPost.likesCount || 0} likes
                        </span>
                      </div>

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4 dark:border-slate-800">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {(featuredPost.tags || []).slice(0, 4).map((tag, idx) => (
                            <span
                              key={`${tag}-${idx}`}
                              className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[10px] font-bold text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e2572b] px-4 py-2 text-[11px] font-extrabold text-white shadow-sm shadow-[#e2572b]/25 transition-all duration-300 group-hover:gap-2.5 group-hover:bg-[#c9481f]">
                          Read Article <ArrowUpRight size={14} />
                        </span>
                      </div>
                    </div>
                  </Link>
                </article>
              )}

              {remainingPosts.length > 0 && (
                <section aria-label={sortCopy.ariaLabel}>
                  <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#f0b35c]">
                        {sortCopy.eyebrow}
                      </p>
                      <h2 className="mt-1 text-[22px] font-black leading-tight tracking-tight text-white sm:text-[25px]">
                        {sortCopy.title}
                      </h2>
                    </div>
                    <p className="text-[11px] font-semibold text-white/50">
                      {remainingPosts.length} {remainingPosts.length === 1 ? 'article' : 'articles'} in this selection
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    {visiblePosts.map((post, idx) => (
                      <BlogCard key={post.id} post={post} index={idx} />
                    ))}
                    {showFiller && <EditorialNoteCard index={visiblePosts.length} wide />}
                  </div>

                  {remainingPosts.length > visibleCount && (
                    <div className="mt-6 flex justify-center">
                      <button
                        type="button"
                        onClick={() => setVisibleCount((count) => count + 6)}
                        className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-5 py-2.5 text-[11.5px] font-extrabold text-white shadow-sm backdrop-blur-sm transition hover:-translate-y-0.5 hover:bg-white/20"
                      >
                        Load more perspectives <ChevronDown size={14} />
                      </button>
                    </div>
                  )}
                </section>
              )}
            </div>

            <aside className="space-y-5" aria-label="Blog sidebar">
              <SidebarEditorialCard logoUrl={siteLogo} />
            <AdSlot variant="sidebar" email={editorialEmail} ad={blogAds.sidebar} />
              <SocialFollowCard socials={socials} />
              <PostListCard eyebrow="Fresh" title="Recent Posts" icon={Clock} posts={recentPosts} meta="read" />
              <PostListCard eyebrow="Most Read" title="Popular Posts" icon={TrendingUp} posts={popularPosts} meta="views" />
            </aside>
          </div>
        </div>
      )}

      <section
        style={{ animationDelay: '200ms' }}
        className="blog-rise relative mt-12 overflow-hidden rounded-3xl border border-[#cfe3dc] bg-gradient-to-br from-[#f2f9f6] via-white to-[#edf5fa] p-6 shadow-[0_22px_55px_-45px_rgba(9,68,84,0.55)] dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-slate-900 sm:p-9"
      >
        <div className="pointer-events-none absolute -right-16 -top-20 h-52 w-52 rounded-full bg-[#8be8c4]/25 blur-3xl dark:bg-[#16627a]/20" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-24 -left-12 h-56 w-56 rounded-full bg-[#e8c97a]/20 blur-3xl dark:bg-[#5d8557]/15" aria-hidden="true" />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#16627a]/10 px-3 py-1 text-[9.5px] font-extrabold uppercase tracking-[0.18em] text-[#16627a] dark:bg-[#16627a]/25 dark:text-[#9fe7d3]">
              <PenLine size={12} /> Guest Perspectives
            </span>
            <h2 className="mt-3 font-serif text-[24px] font-bold leading-snug text-slate-900 dark:text-white sm:text-[28px]">
              Have a perspective worth sharing?
            </h2>
            <p className="mt-2 text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">
              Regulatory analysis, student guides, industry observations, or clinical insights — the editorial desk
              welcomes well-researched contributions from Nepal&rsquo;s pharmacy community.
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row md:flex-col lg:flex-row">
            <Link
              to="/blog/pitch"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#16627a] px-5 py-2.5 text-[11.5px] font-extrabold text-white shadow-lg shadow-[#16627a]/25 transition hover:-translate-y-0.5 hover:bg-[#0e586c]"
            >
              <PenLine size={14} /> Pitch to the Editorial Desk
            </Link>
            <Link
              to="/about"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-[11.5px] font-extrabold text-slate-700 transition hover:-translate-y-0.5 hover:border-[#16627a]/40 hover:text-[#16627a] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-[#3b9bb5]/50 dark:hover:text-[#8bd3e2]"
            >
              Our editorial standards <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
