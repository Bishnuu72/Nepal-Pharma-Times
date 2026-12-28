import { useMemo } from 'react';
import { ArrowUpRight, BookOpen, Calendar, Clock, Newspaper } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { resolveAssetUrl } from '../services/api';
import { sortNewsLatest } from '../data/newsCategories';
import { sortByDateDesc } from '../utils/contentDates';

function getHeroBadgeTone(post) {
  if (post.contentType === 'blog' || post.sourceType === 'blog') {
    return 'bg-[#5d8557]/95 text-white';
  }
  return 'bg-[#e2572b] text-white';
}

function getHeroSourceLabel(post) {
  return post.contentType === 'blog' || post.sourceType === 'blog' ? 'Perspective' : 'News & Notice';
}

function HeroKeyboardHandler(onActivate) {
  return (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onActivate();
    }
  };
}

function HeroCover({ post, large = false }) {
  const image = post?.image ? resolveAssetUrl(post.image) : '';
  if (image) {
    return (
      <img
        src={image}
        alt={post.title}
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
        loading={large ? 'eager' : 'lazy'}
        onError={(event) => {
          event.currentTarget.style.display = 'none';
        }}
      />
    );
  }

  return (
    <div className="absolute inset-0 bg-gradient-to-br from-[#0d3f4e] via-[#16627a] to-[#5d8557]">
      <div className="absolute inset-0 opacity-30 [background-image:radial-gradient(circle_at_20%_20%,white_0,transparent_32%),radial-gradient(circle_at_80%_70%,#e2572b_0,transparent_36%)]" />
      <div className="absolute inset-0 flex items-center justify-center">
        {post.contentType === 'blog' || post.sourceType === 'blog' ? (
          <BookOpen size={large ? 80 : 44} className="text-white/20" />
        ) : (
          <Newspaper size={large ? 80 : 44} className="text-white/20" />
        )}
      </div>
    </div>
  );
}

export default function HeroSlider({ onSelectArticle }) {
  const { data } = useSiteData();

  const posts = useMemo(() => {
    const selected = Array.isArray(data.heroPosts) ? data.heroPosts.filter(Boolean) : [];
    if (selected.length > 0) return selected.slice(0, 3);

    const news = sortNewsLatest(data.newsNotices || []).slice(0, 2).map((item) => ({
      ...item,
      sourceType: 'news',
      contentType: 'news',
      badge: item.category || 'News & Notice',
      excerpt: item.excerpt || '',
      image: item.image || '',
      commentsLabel: `${item.commentsCount ?? item.comments ?? 0} comments`,
    }));
    const blogs = sortByDateDesc(data.blogs || []).slice(0, 1).map((item) => ({
      ...item,
      sourceType: 'blog',
      contentType: 'blog',
      badge: item.category || 'Blog',
      excerpt: item.excerpt || '',
      image: item.coverImage || '',
      commentsLabel: item.readTime || 'Blog',
    }));
    return [...news, ...blogs].slice(0, 3);
  }, [data.heroPosts, data.newsNotices, data.blogs]);

  const handleSelect = (post) => {
    if (!post) return;
    onSelectArticle?.({
      ...post,
      contentType: post.contentType || post.sourceType,
      sourceType: post.sourceType || post.contentType,
    });
  };

  if (posts.length === 0) return null;

  const [mainPost, ...sidePosts] = posts;
  const hasSidePosts = sidePosts.length > 0;

  return (
    <section className="relative my-2" aria-label="Top stories selected by the editorial desk">
      <div
        className={`grid grid-cols-1 gap-4 ${
          hasSidePosts ? 'lg:grid-cols-12' : 'grid-cols-1'
        }`}
      >
        <article
          onClick={() => handleSelect(mainPost)}
          onKeyDown={HeroKeyboardHandler(() => handleSelect(mainPost))}
          role="button"
          tabIndex={0}
          className={`group relative overflow-hidden rounded-[26px] bg-[#0b2e36] shadow-[0_28px_70px_-42px_rgba(7,59,75,0.8)] outline-none transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_36px_90px_-44px_rgba(7,59,75,0.9)] focus-visible:ring-2 focus-visible:ring-[#16627a] focus-visible:ring-offset-2 ${
            hasSidePosts
              ? 'h-[390px] sm:h-[430px] lg:col-span-7 lg:h-[448px] xl:col-span-8'
              : 'h-[360px] sm:h-[420px] xl:h-[450px]'
          }`}
        >
          <HeroCover post={mainPost} large />
          <div className="absolute inset-0 bg-gradient-to-t from-[#051a22]/95 via-[#051a22]/40 to-black/5 transition-colors duration-300 group-hover:via-[#051a22]/36" />
          <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col items-start p-5 text-white sm:p-7 lg:p-8">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[9.5px] font-extrabold uppercase tracking-[0.16em] text-white/90 backdrop-blur-md ring-1 ring-white/15">
                {mainPost.contentType === 'blog' ? <BookOpen size={11} /> : <Newspaper size={11} />}
                {getHeroSourceLabel(mainPost)}
              </span>
              <span
                className={`rounded-full px-2.5 py-1 text-[9.5px] font-extrabold uppercase tracking-[0.14em] shadow-sm ${getHeroBadgeTone(mainPost)}`}
              >
                {mainPost.badge || mainPost.category || 'Featured'}
              </span>
            </div>

            <h2 className="max-w-3xl text-[23px] font-black leading-[1.12] tracking-tight text-white drop-shadow-sm transition-colors group-hover:text-[#c7f3e3] sm:text-[30px] lg:text-[35px]">
              {mainPost.title}
            </h2>

            {mainPost.excerpt && (
              <p className="mt-3 max-w-2xl text-[12.5px] leading-relaxed text-white/80 line-clamp-2 sm:text-[13.5px]">
                {mainPost.excerpt}
              </p>
            )}

            <div className="mt-5 flex w-full flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] font-semibold text-white/75">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar size={12} className="text-[#9de7d5]" />
                  {mainPost.date || 'Recently published'}
                </span>
                {mainPost.author && (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1 w-1 rounded-full bg-white/45" />
                    {mainPost.author}
                  </span>
                )}
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-[10.5px] font-extrabold text-[#0b3c4c] shadow-sm transition-transform duration-300 group-hover:translate-x-0.5">
                Read story <ArrowUpRight size={13} />
              </span>
            </div>
          </div>
        </article>

        {hasSidePosts && (
          <div
            className={`grid gap-4 lg:col-span-5 xl:col-span-4 ${
              sidePosts.length === 1 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-1'
            }`}
          >
            {sidePosts.map((post) => (
              <article
                key={`${post.sourceType || post.contentType}-${post.id}`}
                onClick={() => handleSelect(post)}
                onKeyDown={HeroKeyboardHandler(() => handleSelect(post))}
                role="button"
                tabIndex={0}
                className="group relative h-[200px] cursor-pointer overflow-hidden rounded-[22px] bg-[#0b2e36] shadow-[0_20px_50px_-36px_rgba(7,59,75,0.75)] outline-none transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_26px_60px_-36px_rgba(7,59,75,0.85)] focus-visible:ring-2 focus-visible:ring-[#16627a] focus-visible:ring-offset-2 sm:h-[210px] lg:h-[216px]"
              >
                <HeroCover post={post} />
                <div className="absolute inset-0 bg-gradient-to-t from-[#051a22]/95 via-[#051a22]/45 to-transparent transition-colors group-hover:via-[#051a22]/38" />
                <div className="absolute inset-0 z-10 flex flex-col justify-end p-5 text-white sm:p-5">
                  <div className="mb-2 flex flex-wrap items-center gap-1.5">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.12em] ${getHeroBadgeTone(post)}`}
                    >
                      {post.badge || post.category || 'Featured'}
                    </span>
                    {post.contentType === 'blog' && (
                      <span className="rounded-full bg-white/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-white/85 backdrop-blur-sm">
                        Blog
                      </span>
                    )}
                  </div>
                  <h3 className="text-[15px] font-extrabold leading-snug text-white transition-colors group-hover:text-[#c7f3e3] line-clamp-2 sm:text-[16px]">
                    {post.title}
                  </h3>
                  <div className="mt-2 flex items-center justify-between gap-2 text-[10.5px] font-semibold text-white/75">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock size={11} className="text-[#9de7d5]" />
                      {post.date || 'Recently published'}
                    </span>
                    <ArrowUpRight
                      size={15}
                      className="text-white/70 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white"
                    />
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
