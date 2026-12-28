import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Clock,
  FileText,
  FlaskConical,
  GraduationCap,
  Newspaper,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { SEARCH_TYPES, searchSiteContent } from '../utils/searchContent';

const TYPE_STYLES = {
  news: {
    icon: Newspaper,
    badge: 'bg-[#e4eff3] text-[#16627a] dark:bg-[#16627a]/25 dark:text-[#8be8c4]',
    label: 'News & Notice',
  },
  blog: {
    icon: BookOpen,
    badge: 'bg-[#eef5ea] text-[#4f7549] dark:bg-[#5d8557]/25 dark:text-[#9fe0b0]',
    label: 'Blog',
  },
  study: {
    icon: GraduationCap,
    badge: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
    label: 'Study Material',
  },
  research: {
    icon: FlaskConical,
    badge: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300',
    label: 'Research Paper',
  },
  job: {
    icon: Briefcase,
    badge: 'bg-[#fff1ec] text-[#c24b25] dark:bg-[#e2572b]/20 dark:text-[#f3a98f]',
    label: 'Job Vacancy',
  },
};

const TRENDING_QUERIES = [
  'DDA Guidelines',
  'Price Cap Medicines',
  'QA/QC Jobs',
  'Bioequivalence',
  'Nepal Pharmacy Council',
  'Diploma Syllabus',
];

function getResultSubtitle(entry) {
  const { type, item } = entry;
  if (type === 'news') {
    return [item.category, item.authority || item.author, item.date].filter(Boolean).join(' · ');
  }
  if (type === 'blog') {
    return [item.category, item.author, item.date].filter(Boolean).join(' · ');
  }
  if (type === 'study') {
    return [item.tabLabel || item.title, item.tabSub || `${item.downloads?.length || 0} files`]
      .filter(Boolean)
      .join(' · ');
  }
  if (type === 'research') {
    return [item.category, item.author, item.date || item.published].filter(Boolean).join(' · ');
  }
  return [item.company, item.location, item.type].filter(Boolean).join(' · ');
}

function getResultSnippet(entry) {
  const { type, item } = entry;
  if (type === 'study') return item.overview || item.subtitle || '';
  if (type === 'job') return item.description || '';
  if (type === 'blog') return item.excerpt || '';
  if (type === 'research') return item.summary || '';
  return item.excerpt || item.fullContent || '';
}

export default function SearchModal({
  isOpen,
  onClose,
  initialQuery = '',
  onSelectItem,
  onOpenStudyMaterial,
}) {
  const { data } = useSiteData();
  const [query, setQuery] = useState(initialQuery);
  const [activeType, setActiveType] = useState('all');

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const search = useMemo(() => searchSiteContent(data, query, { limit: 60 }), [data, query]);
  const cleanQuery = query.trim();
  const visibleResults = useMemo(
    () =>
      activeType === 'all'
        ? search.results
        : search.results.filter((entry) => entry.type === activeType),
    [search.results, activeType]
  );

  if (!isOpen) return null;

  const handlePick = (entry) => {
    const { type, item } = entry;
    if (type === 'study') {
      onClose?.();
      onOpenStudyMaterial?.(item.slug);
      return;
    }
    onClose?.();
    const contentType = type === 'job' ? 'job' : type;
    onSelectItem?.({ ...item, contentType, isJob: type === 'job' });
  };

  return (
    <div
      className="fixed inset-0 z-[200] flex items-start justify-center bg-[#051a22]/65 px-3 pt-[5vh] backdrop-blur-sm sm:px-4 sm:pt-[8vh]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search Nepal Pharma Times"
        className="flex max-h-[86vh] w-full max-w-[740px] flex-col overflow-hidden rounded-[24px] border border-white/40 bg-white shadow-[0_36px_100px_-30px_rgba(3,27,36,0.75)] dark:border-slate-700 dark:bg-slate-900"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3.5 dark:border-slate-800 sm:px-5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e4eff3] text-[#16627a] dark:bg-[#16627a]/25 dark:text-[#8be8c4]">
            <Search size={19} />
          </span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search news, blogs, study materials, research, jobs..."
            className="min-w-0 flex-1 bg-transparent text-[14px] font-semibold text-slate-800 outline-none placeholder:text-slate-400 dark:text-slate-100"
            autoFocus
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="hidden cursor-pointer rounded-lg px-2 py-1 text-[10.5px] font-bold text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 sm:inline-flex dark:hover:bg-slate-800"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200 hover:text-slate-800 dark:bg-slate-800 dark:text-slate-400"
          >
            <X size={16} />
          </button>
        </div>

        {cleanQuery && (
          <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-100 px-4 py-2.5 dark:border-slate-800 sm:px-5">
            <button
              type="button"
              onClick={() => setActiveType('all')}
              className={`cursor-pointer rounded-full px-3 py-1.5 text-[10.5px] font-extrabold transition ${
                activeType === 'all'
                  ? 'bg-[#0b3440] text-white'
                  : 'bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400'
              }`}
            >
              All {search.total > 0 ? `(${search.total})` : ''}
            </button>
            {Object.entries(SEARCH_TYPES).map(([type, meta]) => {
              const count = search.counts[type] || 0;
              if (count === 0) return null;
              const active = activeType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setActiveType(type)}
                  className={`cursor-pointer rounded-full px-3 py-1.5 text-[10.5px] font-extrabold transition ${
                    active
                      ? 'bg-[#16627a] text-white'
                      : 'bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {meta.label} ({count})
                </button>
              );
            })}
          </div>
        )}

        <div className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-4">
          {!cleanQuery && (
            <div className="space-y-5 p-1">
              <div>
                <p className="flex items-center gap-1.5 px-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-slate-400">
                  <Sparkles size={12} /> Trending searches
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {TRENDING_QUERIES.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setQuery(tag)}
                      className="cursor-pointer rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-bold text-slate-600 transition hover:border-[#16627a] hover:bg-[#16627a] hover:text-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose?.();
                    onOpenStudyMaterial?.('syllabus-diploma');
                  }}
                  className="group flex cursor-pointer items-center gap-3 rounded-2xl border border-slate-200 bg-[#f8fbfc] p-3 text-left transition hover:border-[#bcd5de] dark:border-slate-800 dark:bg-slate-950/40"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e4eff3] text-[#16627a] dark:bg-[#16627a]/25 dark:text-[#8be8c4]">
                    <GraduationCap size={18} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[12.5px] font-extrabold text-slate-900 dark:text-slate-100">
                      Study Materials
                    </span>
                    <span className="mt-0.5 block text-[10.5px] text-slate-500 dark:text-slate-400">
                      Syllabi, formulary, acts &amp; colleges
                    </span>
                  </span>
                  <ArrowRight size={14} className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-[#16627a]" />
                </button>
                <button
                  type="button"
                  onClick={() => setQuery('research')}
                  className="group flex cursor-pointer items-center gap-3 rounded-2xl border border-slate-200 bg-[#f8fbfc] p-3 text-left transition hover:border-[#bcd5de] dark:border-slate-800 dark:bg-slate-950/40"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300">
                    <FlaskConical size={18} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[12.5px] font-extrabold text-slate-900 dark:text-slate-100">
                      Research Library
                    </span>
                    <span className="mt-0.5 block text-[10.5px] text-slate-500 dark:text-slate-400">
                      Latest papers and PDFs
                    </span>
                  </span>
                  <ArrowRight size={14} className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-[#16627a]" />
                </button>
              </div>
            </div>
          )}

          {cleanQuery && (
            <>
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 px-1">
                <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  {search.total} result{search.total === 1 ? '' : 's'} for{' '}
                  <span className="text-slate-800 dark:text-slate-200">&ldquo;{cleanQuery}&rdquo;</span>
                </p>
                {search.limited && (
                  <span className="text-[10px] font-semibold text-slate-400">
                    Showing top {search.results.length}
                  </span>
                )}
              </div>

              {visibleResults.length > 0 ? (
                <div className="space-y-1.5">
                  {visibleResults.map((entry) => {
                    const style = TYPE_STYLES[entry.type] || TYPE_STYLES.news;
                    const Icon = style.icon;
                    const snippet = getResultSnippet(entry);
                    return (
                      <button
                        key={entry.key}
                        type="button"
                        onClick={() => handlePick(entry)}
                        className="group flex w-full cursor-pointer items-start gap-3 rounded-2xl border border-transparent p-2.5 text-left transition hover:border-[#cfe2e8] hover:bg-[#f4f9fb] dark:hover:border-slate-700 dark:hover:bg-slate-800/70"
                      >
                        <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${style.badge}`}>
                          <Icon size={16} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-center gap-1.5">
                            <span className={`rounded-md px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide ${style.badge}`}>
                              {style.label}
                            </span>
                            {entry.type === 'research' && entry.item.pdfUrl && (
                              <span className="inline-flex items-center gap-0.5 rounded-md bg-emerald-50 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                                <FileText size={9} /> PDF
                              </span>
                            )}
                          </span>
                          <span className="mt-1 block text-[13px] font-extrabold leading-snug text-slate-900 transition-colors group-hover:text-[#16627a] line-clamp-2 dark:text-slate-100 dark:group-hover:text-[#8be8c4]">
                            {entry.item.title}
                          </span>
                          {getResultSubtitle(entry) && (
                            <span className="mt-0.5 flex items-center gap-1 text-[10.5px] font-semibold text-slate-500 dark:text-slate-400">
                              {entry.type === 'study' ? null : <Clock size={10} className="shrink-0" />}
                              <span className="truncate">{getResultSubtitle(entry)}</span>
                            </span>
                          )}
                          {snippet && (
                            <span className="mt-1 block text-[11px] leading-relaxed text-slate-500 line-clamp-1 dark:text-slate-400">
                              {snippet.replace(/<[^>]+>/g, ' ')}
                            </span>
                          )}
                        </span>
                        <ArrowRight
                          size={14}
                          className="mt-2 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-[#16627a] dark:text-slate-600"
                        />
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-200 px-4 py-10 text-center dark:border-slate-700">
                  <Search size={28} className="mx-auto text-slate-300 dark:text-slate-600" />
                  <p className="mt-2.5 text-[13px] font-bold text-slate-600 dark:text-slate-300">
                    No results found for &ldquo;{cleanQuery}&rdquo;
                  </p>
                  <p className="mt-1 text-[11.5px] text-slate-400">
                    Try &ldquo;DDA&rdquo;, &ldquo;medicines&rdquo;, &ldquo;QA/QC&rdquo;, or &ldquo;Council&rdquo;.
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
