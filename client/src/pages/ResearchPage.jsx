import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Calendar,
  FileText,
  FlaskConical,
  Microscope,
  User,
} from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { resolveAssetUrl } from '../services/api';
import { sortResearchLatest } from '../utils/contentDates';
import AdSlot from '../components/AdSlot';

export default function ResearchPage() {
  const navigate = useNavigate();
  const { data } = useSiteData();

  const papers = useMemo(() => {
    const source =
      Array.isArray(data.allResearchPapers) && data.allResearchPapers.length > 0
        ? data.allResearchPapers
        : [...(data.researchPapersList || []), ...(data.featuredResearch || [])];
    return sortResearchLatest(source);
  }, [data.allResearchPapers, data.researchPapersList, data.featuredResearch]);

  const openPaper = (paper) => {
    navigate(`/research/${encodeURIComponent(paper.id)}`, { state: { from: '/research' } });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-5 pb-8">
      <header className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#0b3440] via-[#0f4b5d] to-[#1c5d53] px-5 py-8 text-white shadow-[0_30px_80px_-52px_rgba(7,45,57,0.9)] sm:px-8 sm:py-10">
        <div className="pointer-events-none absolute inset-0 opacity-40 [background-image:radial-gradient(circle_at_12%_20%,rgba(226,87,43,0.55),transparent_28%),radial-gradient(circle_at_88%_25%,rgba(93,133,87,0.65),transparent_34%)]" />
        <div className="relative max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[9.5px] font-extrabold uppercase tracking-[0.18em] text-[#bdeee4] ring-1 ring-white/15">
            <Microscope size={12} /> Research Library
          </span>
          <h1 className="mt-3 text-[28px] font-black leading-[1.1] tracking-tight sm:text-[38px]">
            Research &amp; Publications
          </h1>
          <p className="mt-3 max-w-2xl text-[12.5px] leading-relaxed text-white/70 sm:text-[13.5px]">
            Peer-reviewed pharmaceutical research, clinical studies, and industry findings from Nepal.
            Papers are listed newest first with full PDF access when available.
          </p>
          <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-bold text-white/85 ring-1 ring-white/10">
            <FlaskConical size={13} /> {papers.length} publication{papers.length === 1 ? '' : 's'} available
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4">
          {papers.length === 0 ? (
            <div className="rounded-[26px] border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
              <FlaskConical size={30} className="mx-auto text-slate-300" />
              <p className="mt-3 text-[13px] font-semibold text-slate-500 dark:text-slate-400">
                No research publications available yet.
              </p>
            </div>
          ) : (
            papers.map((paper, index) => {
              const image = paper.image ? resolveAssetUrl(paper.image) : '';
              return (
                <article
                  key={paper.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => openPaper(paper)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      openPaper(paper);
                    }
                  }}
                  className="group cursor-pointer overflow-hidden rounded-[24px] border border-slate-200/80 bg-white shadow-[0_20px_55px_-48px_rgba(9,68,84,0.5)] outline-none transition hover:-translate-y-0.5 hover:border-[#bcd5de] hover:shadow-[0_28px_65px_-46px_rgba(9,68,84,0.55)] focus-visible:ring-2 focus-visible:ring-[#16627a] dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="grid sm:grid-cols-[210px_minmax(0,1fr)]">
                    <div className="relative h-44 overflow-hidden bg-gradient-to-br from-[#0e586c] via-[#16627a] to-[#5d8557] sm:h-full sm:min-h-[190px]">
                      {image ? (
                        <img
                          src={image}
                          alt={paper.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <FlaskConical size={42} className="text-white/30" />
                        </div>
                      )}
                      <span className="absolute left-3 top-3 rounded-full bg-[#0b2e36]/80 px-2.5 py-1 text-[9.5px] font-extrabold uppercase tracking-[0.12em] text-white backdrop-blur-sm">
                        {String(index + 1).padStart(2, '0')} · {paper.category || 'Research'}
                      </span>
                    </div>

                    <div className="flex flex-col p-4 sm:p-5">
                      <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Calendar size={11} className="text-[#16627a] dark:text-[#8be8c4]" />
                          {paper.date || paper.published || 'Recent'}
                        </span>
                        {paper.isFeatured && (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-amber-800">
                            Featured
                          </span>
                        )}
                        {paper.pdfUrl && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                            <FileText size={9} /> PDF
                          </span>
                        )}
                      </div>

                      <h2 className="mt-1.5 text-[17px] font-black leading-snug text-slate-900 transition-colors group-hover:text-[#16627a] dark:text-white dark:group-hover:text-[#8be8c4] sm:text-[19px]">
                        {paper.title}
                      </h2>

                      {paper.summary && (
                        <p className="mt-2 text-[12px] leading-relaxed text-slate-600 line-clamp-2 dark:text-slate-400">
                          {paper.summary}
                        </p>
                      )}

                      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4">
                        <div className="min-w-0 text-[10.5px] font-semibold text-slate-500 dark:text-slate-400">
                          <span className="flex items-center gap-1 truncate">
                            <User size={11} className="shrink-0 text-[#5d8557] dark:text-[#9fe0b0]" />
                            {paper.author || 'NPT Research Desk'}
                          </span>
                          {paper.journal && (
                            <span className="mt-0.5 block truncate text-slate-400">{paper.journal}</span>
                          )}
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-extrabold text-[#16627a] dark:text-[#8be8c4]">
                          Read paper <ArrowUpRight size={13} />
                        </span>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>

        <aside className="space-y-5 lg:sticky lg:top-4">
          <AdSlot
            variant="sidebar"
            ad={data.siteContents?.adBanners?.research?.sidebar}
            email={data.siteContents?.general?.footerEmail}
            inquirySubject="Research library advertising inquiry — Nepal Pharma Times"
          />
          <div className="rounded-[24px] border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#5d8557] dark:text-[#9fe0b0]">
              About this library
            </p>
            <p className="mt-2 text-[12px] leading-relaxed text-slate-600 dark:text-slate-400">
              Nepal Pharma Times publishes research summaries and full papers covering pharmaceutics,
              clinical pharmacy, regulatory science, and public health. Newest publications are always
              shown first.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
