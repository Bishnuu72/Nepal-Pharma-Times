import { useMemo } from 'react';
import { ArrowRight, ArrowUpRight, BookOpen, Calendar, Clock, PenLine } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { resolveAssetUrl } from '../services/api';
import { sortByDateDesc } from '../utils/contentDates';

function BlogCover({ post, className = '' }) {
  const image = post?.coverImage || post?.image;
  if (image) {
    return (
      <img
        src={resolveAssetUrl(image)}
        alt={post.title}
        loading="lazy"
        className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.05] ${className}`}
        onError={(event) => {
          event.currentTarget.style.display = 'none';
        }}
      />
    );
  }
  return (
    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0e586c] via-[#16627a] to-[#5d8557]">
      <BookOpen size={34} className="text-white/35" />
    </div>
  );
}

function BlogMeta({ post }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] font-semibold text-slate-500 dark:text-slate-400">
      <span className="inline-flex items-center gap-1">
        <Calendar size={11} className="text-[#5d8557] dark:text-[#9fe0b0]" />
        {post.date || 'Recently published'}
      </span>
      {post.readTime && (
        <span className="inline-flex items-center gap-1">
          <Clock size={11} className="text-[#5d8557] dark:text-[#9fe0b0]" />
          {post.readTime}
        </span>
      )}
    </div>
  );
}

export default function HomeBlogShowcase({ onSelectArticle, onViewAll }) {
  const { data } = useSiteData();

  const posts = useMemo(
    () => sortByDateDesc(data.blogs || []).filter((post) => post && post.isPublished !== false),
    [data.blogs]
  );

  if (posts.length === 0) return null;

  const [featured, ...rest] = posts;
  const secondary = rest.slice(0, 2);

  return (
    <section aria-label="Latest editorial perspectives" className="overflow-hidden rounded-[26px] border border-slate-200/80 bg-white p-5 shadow-[0_24px_60px_-48px_rgba(9,68,84,0.45)] dark:border-slate-800 dark:bg-slate-900 sm:p-6">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#5d8557] dark:text-[#9fe0b0]">
            <PenLine size={12} /> Editorial Perspectives
          </p>
          <h2 className="mt-1 text-[20px] font-black tracking-tight text-slate-900 dark:text-white sm:text-[23px]">
            Latest Blogs &amp; Insights
          </h2>
        </div>
        <button
          type="button"
          onClick={onViewAll}
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-[11px] font-extrabold text-[#16627a] transition hover:border-[#16627a] hover:bg-[#16627a] hover:text-white dark:border-slate-700 dark:bg-slate-900 dark:text-[#8bd3e2] dark:hover:bg-[#16627a]"
        >
          View all blogs <ArrowRight size={13} />
        </button>
      </div>

      <div className={`grid gap-4 ${secondary.length > 0 ? 'md:grid-cols-[1.08fr_0.92fr]' : ''}`}>
        <article
          role="button"
          tabIndex={0}
          onClick={() => onSelectArticle?.(featured)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              onSelectArticle?.(featured);
            }
          }}
          className="group cursor-pointer overflow-hidden rounded-2xl border border-slate-200/80 bg-[#f8fafc] outline-none transition hover:-translate-y-0.5 hover:border-[#bcd5de] hover:shadow-[0_22px_50px_-38px_rgba(9,68,84,0.55)] focus-visible:ring-2 focus-visible:ring-[#16627a] dark:border-slate-800 dark:bg-slate-950/40"
        >
          <div className="relative h-[188px] overflow-hidden bg-slate-100 dark:bg-slate-800">
            <BlogCover post={featured} />
            <div className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-[#16627a] shadow-sm backdrop-blur-sm">
              {featured.category || 'Featured Blog'}
            </div>
          </div>
          <div className="p-4 sm:p-5">
            <h3 className="text-[17px] font-extrabold leading-snug text-slate-900 transition-colors group-hover:text-[#16627a] dark:text-white dark:group-hover:text-[#8bd3e2] sm:text-[19px]">
              {featured.title}
            </h3>
            {featured.excerpt && (
              <p className="mt-2 text-[12.5px] leading-relaxed text-slate-600 line-clamp-2 dark:text-slate-400">
                {featured.excerpt}
              </p>
            )}
            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
              <BlogMeta post={featured} />
              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#16627a] dark:text-[#8bd3e2]">
                Read article <ArrowUpRight size={13} />
              </span>
            </div>
          </div>
        </article>

        {secondary.length > 0 && (
          <div className="flex flex-col gap-4">
            {secondary.map((post, index) => (
              <article
                key={post.id ?? post.slug}
                role="button"
                tabIndex={0}
                onClick={() => onSelectArticle?.(post)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onSelectArticle?.(post);
                  }
                }}
                className="group flex min-h-[128px] flex-1 cursor-pointer gap-3.5 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-3.5 outline-none transition hover:-translate-y-0.5 hover:border-[#bcd5de] hover:bg-[#f8fafc] focus-visible:ring-2 focus-visible:ring-[#16627a] dark:border-slate-800 dark:bg-slate-950/30 dark:hover:bg-slate-900"
              >
                <div className="relative hidden h-[108px] w-[118px] shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:block dark:bg-slate-800">
                  <BlogCover post={post} />
                  <span className="absolute left-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#0b2e36]/80 text-[9px] font-extrabold text-white backdrop-blur-sm">
                    {String(index + 2).padStart(2, '0')}
                  </span>
                </div>
                <div className="flex min-w-0 flex-1 flex-col justify-center">
                  <span className="text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-[#5d8557] dark:text-[#9fe0b0]">
                    {post.category || 'Perspective'}
                  </span>
                  <h3 className="mt-1 text-[13.5px] font-extrabold leading-snug text-slate-900 transition-colors group-hover:text-[#16627a] line-clamp-2 dark:text-white dark:group-hover:text-[#8bd3e2]">
                    {post.title}
                  </h3>
                  {post.excerpt && (
                    <p className="mt-1.5 text-[11.5px] leading-relaxed text-slate-500 line-clamp-2 dark:text-slate-400">
                      {post.excerpt}
                    </p>
                  )}
                  <div className="mt-2.5">
                    <BlogMeta post={post} />
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
