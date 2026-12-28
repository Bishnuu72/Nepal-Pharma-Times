import { useMemo } from 'react';
import { ArrowRight, ArrowUpRight, FileText, FlaskConical } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { sortResearchLatest } from '../utils/contentDates';

export default function HomeResearchPanel({ onSelectPaper, onViewAll }) {
  const { data } = useSiteData();

  const papers = useMemo(
    () =>
      sortResearchLatest(
        Array.isArray(data.allResearchPapers) && data.allResearchPapers.length > 0
          ? data.allResearchPapers
          : [...(data.researchPapersList || []), ...(data.featuredResearch || [])]
      ).slice(0, 5),
    [data.allResearchPapers, data.researchPapersList, data.featuredResearch]
  );

  return (
    <section
      aria-label="Latest research papers"
      className="overflow-hidden rounded-[24px] border border-slate-200/80 bg-white shadow-[0_22px_55px_-46px_rgba(9,68,84,0.5)] dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="relative overflow-hidden bg-gradient-to-br from-[#0e586c] via-[#16627a] to-[#0b3c4c] px-5 py-4 text-white">
        <div className="absolute -right-8 -top-10 h-28 w-28 rounded-full bg-white/10 blur-2xl" />
        <div className="relative flex items-start justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.18em] text-[#bdeee4] ring-1 ring-white/15">
              <FlaskConical size={11} /> Research Desk
            </span>
            <h2 className="mt-2 text-[17px] font-black tracking-tight">Latest Research</h2>
            <p className="mt-0.5 text-[11px] font-medium text-white/65">Newest papers, listed first</p>
          </div>
          <span className="rounded-lg bg-white/10 px-2 py-1 text-[10px] font-extrabold text-white/85 ring-1 ring-white/15">
            {papers.length} latest
          </span>
        </div>
      </div>

      <div className="p-2.5">
        {papers.length === 0 ? (
          <p className="px-2 py-6 text-center text-[12px] text-slate-500 dark:text-slate-400">
            No research publications available yet.
          </p>
        ) : (
          <ol className="divide-y divide-slate-100 dark:divide-slate-800">
            {papers.map((paper, index) => (
              <li key={paper.id ?? paper.slug}>
                <button
                  type="button"
                  onClick={() => onSelectPaper?.(paper)}
                  className="group flex w-full cursor-pointer items-start gap-2.5 rounded-xl px-2 py-2.5 text-left transition hover:bg-[#f2f8f8] dark:hover:bg-slate-800/70"
                >
                  <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#e4eff3] text-[10px] font-black text-[#16627a] dark:bg-[#16627a]/25 dark:text-[#8be8c4]">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[12.5px] font-extrabold leading-snug text-slate-900 transition-colors group-hover:text-[#16627a] line-clamp-2 dark:text-slate-100 dark:group-hover:text-[#8be8c4]">
                      {paper.title}
                    </span>
                    <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10.5px] font-medium text-slate-500 dark:text-slate-400">
                      <span>{paper.date || paper.published || 'Recent'}</span>
                      {paper.author && (
                        <>
                          <span className="h-0.5 w-0.5 rounded-full bg-slate-400" />
                          <span className="max-w-[145px] truncate">{paper.author}</span>
                        </>
                      )}
                      {paper.pdfUrl && (
                        <span className="inline-flex items-center gap-0.5 rounded bg-emerald-50 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                          <FileText size={9} /> PDF
                        </span>
                      )}
                    </span>
                  </span>
                  <ArrowUpRight
                    size={14}
                    className="mt-0.5 shrink-0 text-slate-300 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#16627a] dark:text-slate-600 dark:group-hover:text-[#8be8c4]"
                  />
                </button>
              </li>
            ))}
          </ol>
        )}
      </div>

      {papers.length > 0 && (
        <div className="border-t border-slate-100 p-3 dark:border-slate-800">
          <button
            type="button"
            onClick={onViewAll}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#eef5f8] px-3 py-2 text-[11.5px] font-extrabold text-[#16627a] transition hover:bg-[#16627a] hover:text-white dark:bg-[#16627a]/20 dark:text-[#8be8c4] dark:hover:bg-[#16627a] dark:hover:text-white"
          >
            View all research <ArrowRight size={13} />
          </button>
        </div>
      )}
    </section>
  );
}
