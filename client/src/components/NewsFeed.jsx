import { useMemo } from 'react';
import { ArrowRight, Clock, User, Eye, Heart, MessageCircle, Newspaper } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { resolveAssetUrl } from '../services/api';
import { NEWS_CATEGORIES, sortNewsLatest } from '../data/newsCategories';

const DEFAULT_CATEGORY_ORDER = NEWS_CATEGORIES;

function NewsCover({ image, title, iconSize = 28 }) {
  if (!image) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0f4c5c] via-[#16627a] to-[#3f7d6b]">
        <Newspaper size={iconSize} className="text-white/60" />
      </div>
    );
  }
  return (
    <img
      src={resolveAssetUrl(image)}
      alt={title}
      loading="lazy"
      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
    />
  );
}

function ArticleMeta({ article }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] text-slate-500">
      <span className="inline-flex items-center gap-1">
        <Clock size={11} className="text-[#ea580c]" />
        {article.date}
      </span>
      <span className="inline-flex items-center gap-1 min-w-0">
        <User size={11} className="text-[#ea580c] flex-shrink-0" />
        <span className="truncate">{article.authority}</span>
      </span>
      <span className="inline-flex items-center gap-1">
        <Eye size={11} className="text-[#ea580c]" />
        {article.viewsCount || 0} views
      </span>
      <span className="inline-flex items-center gap-1">
        <Heart size={11} className="text-[#ea580c]" />
        {article.likesCount || 0} likes
      </span>
      <span className="inline-flex items-center gap-1">
        <MessageCircle size={11} className="text-[#ea580c]" />
        {article.commentsCount ?? article.comments ?? 0} comments
      </span>
    </div>
  );
}

function CategorySection({ category, articles, onSelectArticle, onViewAll }) {
  const [featured, ...rest] = articles.slice(0, 3);

  return (
    <section className="py-5 border-b border-slate-100 last:border-b-0 first:pt-0 last:pb-0">
      {/* Category Header */}
      <div className="flex items-center gap-1.5 min-[360px]:gap-2 sm:gap-3 mb-4">
        <h2 className="text-[14px] min-[360px]:text-[15px] sm:text-[17px] font-extrabold text-slate-900 whitespace-nowrap">{category}</h2>
        <div className="flex-1 h-px bg-slate-200 min-w-0" />
        <button
          type="button"
          onClick={onViewAll}
          className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#16627a] border border-[#bcd5de] hover:bg-[#e4eff3] px-2 min-[360px]:px-2.5 sm:px-3 py-1.5 sm:py-1 rounded-md transition-colors flex-shrink-0"
        >
          See More <ArrowRight size={12} />
        </button>
      </div>

      {/* Featured Article */}
      {featured && (
        <article
          onClick={() => onSelectArticle(featured)}
          role="button"
          tabIndex={0}
          className="group grid grid-cols-1 sm:grid-cols-[42%_1fr] rounded-lg overflow-hidden border border-slate-200/70 bg-[#f6f9ee] dark:bg-[#14201a] cursor-pointer"
        >
          <div className="h-48 sm:h-auto min-h-[180px] overflow-hidden bg-slate-100">
            <NewsCover image={featured.image} title={featured.title} />
          </div>
          <div className="p-4 flex flex-col justify-center">
            <span className="self-start text-[9.5px] font-extrabold uppercase tracking-wider text-white bg-[#16627a] px-2.5 py-1 rounded-full mb-2">
              {featured.category}
            </span>
            <h3 className="text-[15px] font-extrabold text-slate-900 group-hover:text-[#16627a] leading-snug transition-colors">
              {featured.title}
            </h3>
            <div className="mt-2">
              <ArticleMeta article={featured} />
            </div>
            <p className="text-[11.5px] text-slate-600 mt-2 leading-relaxed line-clamp-2">
              {featured.excerpt}
            </p>
            <span className="inline-flex items-center gap-1 text-[10.5px] font-extrabold uppercase tracking-wide text-[#16627a] mt-2.5">
              Read More <ArrowRight size={12} />
            </span>
          </div>
        </article>
      )}

      {/* Remaining Articles in this Category */}
      {rest.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4 mt-4">
          {rest.map((article) => (
            <article
              key={article.id}
              onClick={() => onSelectArticle(article)}
              role="button"
              tabIndex={0}
              className="group flex gap-3 cursor-pointer"
            >
              <div className="w-[120px] h-[86px] flex-shrink-0 rounded-md overflow-hidden bg-slate-100">
                <NewsCover image={article.image} title={article.title} iconSize={20} />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-[12.5px] font-bold text-slate-900 group-hover:text-[#16627a] leading-snug line-clamp-2 transition-colors">
                  {article.title}
                </h4>
                <div className="mt-1.5">
                  <ArticleMeta article={article} />
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default function NewsFeed({ onSelectArticle, onViewAll }) {
  const { data } = useSiteData();
  const allNewsAndNotices = useMemo(() => sortNewsLatest(data.newsNotices || []), [data.newsNotices]);
  const categoryOrder = data.siteContents?.home?.categoryOrder || DEFAULT_CATEGORY_ORDER;
  const customCategories = Array.from(
    new Set(
      allNewsAndNotices
        .map((article) => String(article.category || '').trim())
        .filter((category) => category && !categoryOrder.includes(category))
    )
  );
  const groups = [...categoryOrder, ...customCategories]
    .map((category) => ({
      category,
      articles: allNewsAndNotices.filter((article) => article.category === category),
    }))
    .filter((group) => group.articles.length > 0);

  return (
    <section id="news" aria-label="Nepal Pharma News Feed" className="divide-y divide-slate-100">
      {groups.map((group) => (
        <CategorySection
          key={group.category}
          category={group.category}
          articles={group.articles}
          onSelectArticle={onSelectArticle}
          onViewAll={onViewAll}
        />
      ))}
    </section>
  );
}
