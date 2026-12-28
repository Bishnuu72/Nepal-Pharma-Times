import { Fragment, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Newspaper,
  Search,
  ShieldAlert,
  Calendar,
  Building2,
  ArrowRight,
  Camera,
  Eye,
  Heart,
  MessageCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { resolveAssetUrl } from '../services/api';
import { getNewsFilterCategories, sortNewsLatest } from '../data/newsCategories';
import AdSlot from '../components/AdSlot';

const PAGE_SIZE = 15;
const INLINE_AD_AFTER_COUNT = 9;
const NEWS_AD_INQUIRY = 'News & Notice advertising inquiry — Nepal Pharma Times';

function getPaginationItems(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }
  const pages = [...new Set([1, totalPages, currentPage - 1, currentPage, currentPage + 1])]
    .filter((page) => page >= 1 && page <= totalPages)
    .sort((a, b) => a - b);
  const items = [];
  let previous = 0;
  for (const page of pages) {
    if (page - previous > 1) items.push(`ellipsis-${previous}`);
    items.push(page);
    previous = page;
  }
  return items;
}

function NewsPagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;
  const items = getPaginationItems(currentPage, totalPages);

  return (
    <nav
      aria-label="News & Notice pagination"
      className="mt-6 flex flex-col items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 sm:flex-row"
    >
      <p className="text-[11.5px] font-semibold text-slate-500">
        Page <span className="font-extrabold text-[#16627a]">{currentPage}</span> of{' '}
        <span className="font-extrabold text-slate-700">{totalPages}</span>
      </p>
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <button
          type="button"
          aria-label="Previous page"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-[11.5px] font-bold text-slate-600 transition hover:border-[#16627a]/40 hover:text-[#16627a] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft size={14} /> Prev
        </button>
        {items.map((item) =>
          typeof item === 'number' ? (
            <button
              key={item}
              type="button"
              aria-label={`Go to page ${item}`}
              aria-current={item === currentPage ? 'page' : undefined}
              onClick={() => onPageChange(item)}
              className={`h-8 min-w-8 rounded-md px-2 text-[11.5px] font-extrabold transition ${
                item === currentPage
                  ? 'bg-[#16627a] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-[#e4eff3] hover:text-[#16627a]'
              }`}
            >
              {item}
            </button>
          ) : (
            <span key={item} className="px-1 text-[12px] font-bold text-slate-400" aria-hidden="true">
              &hellip;
            </span>
          )
        )}
        <button
          type="button"
          aria-label="Next page"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-[11.5px] font-bold text-slate-600 transition hover:border-[#16627a]/40 hover:text-[#16627a] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next <ChevronRight size={14} />
        </button>
      </div>
    </nav>
  );
}

export default function NewsNoticePage({ onSelectNotice }) {
  const { data, refreshSiteData } = useSiteData();
  const [searchParams, setSearchParams] = useSearchParams();
  const allNewsAndNotices = useMemo(
    () => sortNewsLatest(data.newsNotices || []),
    [data.newsNotices]
  );
  const pages = data.siteContents?.pages || {};
  const newsAds = data.siteContents?.adBanners?.news || {};
  const editorialEmail =
    data.siteContents?.general?.footerEmail ||
    data.siteContents?.about?.contactInfo?.email ||
    'info@nepalpharmatimes.com.np';

  const searchQuery = searchParams.get('q') || '';
  const rawCategory = searchParams.get('category') || 'All';
  const parsedPage = Number.parseInt(searchParams.get('page') || '1', 10);
  const requestedPage = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  useEffect(() => {
    refreshSiteData?.();
  }, [refreshSiteData]);

  const categories = useMemo(
    () => ['All', ...getNewsFilterCategories(allNewsAndNotices)],
    [allNewsAndNotices]
  );
  const activeCategory = categories.includes(rawCategory) ? rawCategory : 'All';

  const filteredNotices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allNewsAndNotices.filter((item) => {
      const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
      const matchesSearch =
        !q ||
        (item.title || '').toLowerCase().includes(q) ||
        (item.excerpt || '').toLowerCase().includes(q) ||
        (item.category || '').toLowerCase().includes(q) ||
        (item.authority || '').toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [allNewsAndNotices, activeCategory, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredNotices.length / PAGE_SIZE));
  const currentPage = Math.min(requestedPage, totalPages);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const paginatedNotices = filteredNotices.slice(startIndex, startIndex + PAGE_SIZE);
  const inlineBannerIndex = Math.min(INLINE_AD_AFTER_COUNT, paginatedNotices.length) - 1;
  const rangeStart = filteredNotices.length === 0 ? 0 : startIndex + 1;
  const rangeEnd = Math.min(startIndex + PAGE_SIZE, filteredNotices.length);
  const hasActiveFilters = activeCategory !== 'All' || searchQuery.trim() !== '';

  const updateParams = (mutate, options = { replace: true }) => {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      mutate(next);
      return next;
    }, options);
  };

  const handleSearchChange = (value) => {
    updateParams((next) => {
      if (value) next.set('q', value);
      else next.delete('q');
      next.delete('page');
    });
  };

  const handleCategoryChange = (category) => {
    updateParams((next) => {
      if (category === 'All') next.delete('category');
      else next.set('category', category);
      next.delete('page');
    });
  };

  const handleResetFilters = () => {
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages || page === currentPage) return;
    updateParams(
      (next) => {
        if (page === 1) next.delete('page');
        else next.set('page', String(page));
      },
      { replace: false }
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="pb-8">
      {/* Page Hero Banner */}
      <div className="bg-gradient-to-r from-[#094454] to-[#16627a] rounded-xl p-6 md:p-8 mb-6 text-white">
        <div className="inline-flex items-center gap-2 bg-white/15 text-white/90 text-[11px] font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-3">
          <Newspaper size={13} />
          <span>{pages.newsBadge || 'Official Press & Gazette Desk'}</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-extrabold leading-tight mb-2">{pages.newsTitle || 'News & Regulatory Notices'}</h1>
        <p className="text-white/80 text-[13px] leading-relaxed max-w-2xl">
          {pages.newsDescription || 'Verified regulatory circulars from the Department of Drug Administration (DDA), Nepal Pharmacy Council (NPC), Ministry of Health and Population (MoHP), and pharmaceutical industry developments.'}
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row gap-3 mb-4">
        <div className="flex flex-wrap gap-1.5 flex-1">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`text-[11.5px] font-bold px-3 py-1.5 rounded-full transition-colors ${
                activeCategory === cat
                  ? 'bg-[#16627a] text-white shadow-xs'
                  : 'bg-[#e4eff3] text-[#16627a] hover:bg-[#bcd5de]'
              }`}
              onClick={() => handleCategoryChange(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="relative self-start w-full md:w-[300px] lg:w-[340px] md:flex-shrink-0">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            aria-label="Search news and notices"
            placeholder={pages.newsSearchPlaceholder || 'Search by title, category, or authority...'}
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="w-full border border-slate-200 bg-white rounded-lg pl-9 pr-3 py-2 text-[12.5px] text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#16627a] focus:ring-1 focus:ring-[#16627a]/20 transition-colors"
          />
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-slate-500">
        <p>
          Showing <span className="font-extrabold text-slate-700">{rangeStart}&ndash;{rangeEnd}</span> of{' '}
          <span className="font-extrabold text-slate-700">{filteredNotices.length}</span>{' '}
          {filteredNotices.length === 1 ? 'notice' : 'notices'} · Latest first
        </p>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleResetFilters}
            className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[10.5px] font-bold text-slate-600 transition hover:border-[#16627a]/40 hover:text-[#16627a]"
          >
            Reset filters
          </button>
        )}
      </div>

      <div className="mb-4">
        <AdSlot email={editorialEmail} ad={newsAds.banner} inquirySubject={NEWS_AD_INQUIRY} />
      </div>

      {/* Notice List Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {paginatedNotices.map((item, index) => (
          <Fragment key={item.id}>
            <article
              className="group bg-white rounded-lg border border-slate-200 hover:border-[#bcd5de] hover:shadow-md transition-all overflow-hidden cursor-pointer"
              onClick={() => onSelectNotice(item)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  onSelectNotice(item);
                }
              }}
              role="button"
              tabIndex={0}
            >
              {/* Image */}
              <div className="relative h-36 overflow-hidden bg-slate-100">
                {item.image ? (
                  <img
                    src={resolveAssetUrl(item.image)}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0f4c5c] via-[#16627a] to-[#3f7d6b]">
                    <Newspaper size={32} className="text-white/60" />
                  </div>
                )}
                {item.urgent && (
                  <span className="absolute top-2 left-2 flex items-center gap-1 bg-red-600 text-white text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full shadow-sm">
                    <ShieldAlert size={11} /> Urgent
                  </span>
                )}
                {Array.isArray(item.galleryImages) && item.galleryImages.length > 1 && (
                  <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-black/65 px-2 py-0.5 text-[10px] font-bold text-white">
                    <Camera size={11} /> {item.galleryImages.length}
                  </span>
                )}
              </div>

              {/* Body */}
              <div className="p-4 flex flex-col gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-bold text-[#5d8557] bg-[#eef5ea] px-2 py-0.5 rounded-full">{item.category}</span>
                </div>

                <h2 className="text-[13.5px] font-extrabold text-slate-900 group-hover:text-[#16627a] transition-colors leading-snug line-clamp-2">{item.title}</h2>

                <p className="text-[11.5px] text-slate-600 leading-relaxed line-clamp-3">{item.excerpt}</p>

                <div className="flex flex-wrap items-center gap-3 pt-1 text-[10.5px] font-semibold text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Eye size={12} className="text-[#16627a]" /> {item.viewsCount || 0} views
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Heart size={12} className="text-[#e2572b]" /> {item.likesCount || 0} likes
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MessageCircle size={12} className="text-[#5d8557]" /> {item.commentsCount ?? item.comments ?? 0} comments
                  </span>
                </div>

                <div className="flex items-center justify-between mt-1 pt-2 border-t border-slate-100">
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-1 text-[10.5px] text-slate-500">
                      <Building2 size={11} className="text-[#16627a]" />
                      <span className="truncate max-w-[140px]">{item.authority}</span>
                    </div>
                    <div className="flex items-center gap-1 text-[10.5px] text-slate-400">
                      <Calendar size={11} />
                      <span>{item.date}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] font-bold text-[#16627a] group-hover:gap-2 transition-all">
                    <span>Read</span>
                    <ArrowRight size={13} />
                  </div>
                </div>
              </div>
            </article>

            {index === inlineBannerIndex && (
              <div className="col-span-full">
                <AdSlot email={editorialEmail} ad={newsAds.inlineBanner} inquirySubject={NEWS_AD_INQUIRY} />
              </div>
            )}
          </Fragment>
        ))}

        {filteredNotices.length === 0 && (
          <div className="col-span-full text-center py-12 text-slate-500">
            <Search size={36} className="mx-auto mb-3 text-slate-300" />
            <p className="text-[14px] font-semibold">No notices matched your filter</p>
            <p className="text-[12px] text-slate-400 mt-1">
              {searchQuery ? <>&ldquo;{searchQuery}&rdquo; in category: {activeCategory}</> : `Category: ${activeCategory}`}
            </p>
          </div>
        )}
      </div>

      <NewsPagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={handlePageChange}
      />
    </div>
  );
}
