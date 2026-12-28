import { useMemo } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Calendar,
  Download,
  ExternalLink,
  FileText,
  FlaskConical,
  Loader2,
  Quote,
  User,
} from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { resolveAssetUrl } from '../services/api';
import { sortResearchLatest } from '../utils/contentDates';
import AdSlot from '../components/AdSlot';

function getResearchList(data) {
  const source =
    Array.isArray(data.allResearchPapers) && data.allResearchPapers.length > 0
      ? data.allResearchPapers
      : [...(data.researchPapersList || []), ...(data.featuredResearch || [])];
  return sortResearchLatest(source);
}

function renderInline(text) {
  const parts = String(text).split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, index) =>
    part.startsWith('**') && part.endsWith('**') ? (
      <strong key={index} className="font-extrabold text-slate-900 dark:text-white">
        {part.slice(2, -2)}
      </strong>
    ) : (
      part
    )
  );
}

function ResearchContent({ content }) {
  const blocks = useMemo(() => {
    const lines = String(content || '')
      .replace(/\r\n/g, '\n')
      .split('\n')
      .map((line) => line.trim());
    const output = [];
    let listItems = [];

    const flushList = () => {
      if (listItems.length === 0) return;
      output.push({ type: 'list', items: listItems });
      listItems = [];
    };

    for (const line of lines) {
      if (!line) {
        flushList();
        continue;
      }
      const headingMatch = line.match(/^#{2,3}\s+(.+)$/);
      if (headingMatch) {
        flushList();
        output.push({ type: 'heading', text: headingMatch[1] });
      } else if (/^[-*•]\s+/.test(line)) {
        listItems.push(line.replace(/^[-*•]\s+/, ''));
      } else {
        flushList();
        output.push({ type: 'paragraph', text: line });
      }
    }
    flushList();
    return output;
  }, [content]);

  if (blocks.length === 0) return null;

  return (
    <div className="space-y-4">
      {blocks.map((block, index) => {
        if (block.type === 'heading') {
          return (
            <h2
              key={`heading-${index}`}
              className="flex items-center gap-2.5 pt-2 font-serif text-[20px] font-bold leading-snug text-slate-900 dark:text-white sm:text-[22px]"
            >
              <span className="h-5 w-1 rounded-full bg-gradient-to-b from-[#16627a] to-[#5d8557]" />
              {block.text}
            </h2>
          );
        }
        if (block.type === 'list') {
          return (
            <ul key={`list-${index}`} className="space-y-2.5 rounded-2xl border border-slate-100 bg-[#f7fafb] p-4 dark:border-slate-800 dark:bg-slate-950/40">
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex} className="flex gap-2.5 text-[13.5px] leading-relaxed text-slate-700 dark:text-slate-300">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#5d8557]" />
                  <span>{renderInline(item)}</span>
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p
            key={`paragraph-${index}`}
            className="text-[14.5px] leading-[1.85] text-slate-700 dark:text-slate-300"
          >
            {renderInline(block.text)}
          </p>
        );
      })}
    </div>
  );
}

export default function ResearchDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { data, loading } = useSiteData();

  const papers = useMemo(() => getResearchList(data), [data]);
  const paper = useMemo(
    () => papers.find((item) => String(item.id) === String(id)),
    [papers, id]
  );
  const buildBackTarget = useMemo(() => {
    const from = location.state?.from;
    if (typeof from === 'string' && from.startsWith('/') && !/^\/research\/[^/]+/.test(from)) {
      return from;
    }
    return '/research';
  }, [location.state]);

  const goBack = () => {
    navigate(buildBackTarget);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openPaper = (nextPaper) => {
    if (!nextPaper || String(nextPaper.id) === String(id)) return;
    navigate(`/research/${encodeURIComponent(nextPaper.id)}`, {
      state: { from: location.pathname.startsWith('/research/') ? buildBackTarget : location.pathname + location.search },
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!paper && loading) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-slate-500">
        <Loader2 size={28} className="animate-spin text-[#16627a]" />
        <p className="text-[13px] font-semibold">Loading research paper...</p>
      </div>
    );
  }

  if (!paper) {
    return (
      <div className="mx-auto max-w-xl rounded-[28px] border border-slate-200 bg-white px-6 py-14 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#e4eff3] text-[#16627a] dark:bg-[#16627a]/25 dark:text-[#8be8c4]">
          <FileText size={26} />
        </div>
        <h1 className="mt-4 text-[24px] font-extrabold text-slate-900 dark:text-white">Research paper not found</h1>
        <p className="mx-auto mt-2 max-w-md text-[13px] leading-relaxed text-slate-500 dark:text-slate-400">
          This publication may have been removed, unpublished, or the link may be incorrect.
        </p>
        <button
          type="button"
          onClick={() => navigate('/research', { replace: true })}
          className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#16627a] px-5 py-2.5 text-[11.5px] font-extrabold text-white transition hover:bg-[#0e586c]"
        >
          <ArrowLeft size={14} /> Back to all research
        </button>
      </div>
    );
  }

  const image = paper.image ? resolveAssetUrl(paper.image) : '';
  const pdfHref = paper.pdfUrl ? resolveAssetUrl(paper.pdfUrl) : '';
  const pdfName = paper.pdfName || 'Research paper PDF';

  return (
    <div className="space-y-5 pb-8">
      <button
        type="button"
        onClick={goBack}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-[11.5px] font-extrabold text-slate-600 shadow-2xs transition hover:border-[#16627a] hover:text-[#16627a] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
      >
        <ArrowLeft size={13} /> Back to research library
      </button>

      <header className="relative overflow-hidden rounded-[28px] border border-slate-200/80 bg-white shadow-[0_26px_70px_-50px_rgba(9,68,84,0.55)] dark:border-slate-800 dark:bg-slate-900">
        <div className="grid gap-0 lg:grid-cols-[1.35fr_0.65fr]">
          <div className="p-5 sm:p-7 lg:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e4eff3] px-2.5 py-1 text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-[#16627a] dark:bg-[#16627a]/25 dark:text-[#8be8c4]">
                <FlaskConical size={11} /> {paper.category || 'Research Paper'}
              </span>
              {paper.isFeatured && (
                <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[9.5px] font-extrabold uppercase tracking-[0.12em] text-amber-800">
                  Featured Research
                </span>
              )}
              {paper.doi && (
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-wide text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  DOI: {paper.doi}
                </span>
              )}
            </div>

            <h1 className="mt-4 max-w-3xl text-[26px] font-black leading-[1.14] tracking-tight text-slate-900 dark:text-white sm:text-[33px] lg:text-[37px]">
              {paper.title}
            </h1>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-[11.5px] font-semibold text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#eef5ea] text-[#5d8557] dark:bg-[#5d8557]/25 dark:text-[#9fe0b0]">
                  <User size={13} />
                </span>
                {paper.author || 'Nepal Pharma Research Desk'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar size={13} className="text-[#16627a] dark:text-[#8be8c4]" />
                {paper.date || paper.published || 'Recently published'}
              </span>
              {paper.journal && (
                <span className="inline-flex items-center gap-1.5">
                  <BookOpen size={13} className="text-[#16627a] dark:text-[#8be8c4]" />
                  {paper.journal}
                </span>
              )}
              {paper.readTime && (
                <span className="text-slate-400">{paper.readTime}</span>
              )}
            </div>

            {paper.summary && (
              <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[#cfe2e8] bg-[#f2f8fa] p-4 dark:border-[#1c4b5a] dark:bg-[#0f2a33]">
                <Quote size={17} className="mt-0.5 shrink-0 text-[#16627a] dark:text-[#8be8c4]" />
                <p className="text-[13px] leading-relaxed text-[#234957] dark:text-[#bfe3ea] sm:text-[13.5px]">
                  {paper.summary}
                </p>
              </div>
            )}

            {pdfHref && (
              <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5 dark:border-emerald-500/30 dark:bg-emerald-500/10">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-red-600 shadow-xs dark:bg-slate-900">
                  <FileText size={20} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-extrabold text-slate-900 dark:text-white">{pdfName}</p>
                  <p className="mt-0.5 text-[10.5px] font-semibold text-slate-500 dark:text-slate-400">
                    {paper.pdfSize ? `${paper.pdfSize} · PDF document` : 'PDF document'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={pdfHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#16627a] px-3.5 py-2 text-[10.5px] font-extrabold text-white transition hover:bg-[#0e586c]"
                  >
                    <ExternalLink size={12} /> Open PDF
                  </a>
                  <a
                    href={pdfHref}
                    download={pdfName}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#bcd5de] bg-white px-3.5 py-2 text-[10.5px] font-extrabold text-[#16627a] transition hover:bg-[#e4eff3] dark:border-[#356b7c] dark:bg-slate-900 dark:text-[#8be8c4]"
                  >
                    <Download size={12} /> Download
                  </a>
                </div>
              </div>
            )}
          </div>

          <div className="relative min-h-[220px] overflow-hidden bg-gradient-to-br from-[#0e586c] via-[#16627a] to-[#5d8557] lg:min-h-full">
            {image ? (
              <img
                src={image}
                alt={paper.title}
                className="absolute inset-0 h-full w-full object-cover"
                onError={(event) => {
                  event.currentTarget.style.display = 'none';
                }}
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white/25">
                <FlaskConical size={64} />
                <span className="text-[10px] font-extrabold uppercase tracking-[0.2em]">Nepal Pharma Research</span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#071f27]/66 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-2 text-white">
              <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-white/75">
                Research Publication
              </span>
              <span className="rounded-full bg-white/15 px-2.5 py-1 text-[9.5px] font-extrabold uppercase tracking-[0.14em] backdrop-blur-sm">
                Nepal Pharma Times
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_336px] xl:grid-cols-[minmax(0,1fr)_360px]">
        <article className="rounded-[26px] border border-slate-200/80 bg-white p-5 shadow-[0_24px_60px_-48px_rgba(9,68,84,0.45)] dark:border-slate-800 dark:bg-slate-900 sm:p-7">
          <div className="mb-5 flex items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#16627a] dark:text-[#8be8c4]">
                Full Paper
              </p>
              <h2 className="mt-0.5 text-[19px] font-black tracking-tight text-slate-900 dark:text-white sm:text-[22px]">
                Abstract &amp; Findings
              </h2>
            </div>
            <span className="hidden rounded-full bg-slate-100 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-500 sm:inline-flex dark:bg-slate-800 dark:text-slate-400">
              {paper.date || 'Recent'}
            </span>
          </div>

          <ResearchContent content={paper.content || paper.summary} />

          {!paper.content && !paper.summary && (
            <p className="rounded-2xl border border-dashed border-slate-200 p-6 text-center text-[12.5px] text-slate-500 dark:border-slate-700 dark:text-slate-400">
              Full paper content has not been added yet.
            </p>
          )}

          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
            <div className="min-w-0">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-slate-400">Author</p>
              <p className="mt-0.5 text-[12.5px] font-extrabold text-slate-800 dark:text-slate-200">
                {paper.author || 'Nepal Pharma Research Desk'}
              </p>
              {paper.journal && (
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{paper.journal}</p>
              )}
            </div>
            <button
              type="button"
              onClick={goBack}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-1.5 text-[11px] font-extrabold text-[#16627a] transition hover:bg-[#e4eff3] dark:border-slate-700 dark:text-[#8be8c4] dark:hover:bg-[#16627a]/20"
            >
              <ArrowLeft size={13} /> All research
            </button>
          </div>
        </article>

        <aside className="flex flex-col gap-5 lg:sticky lg:top-4">
          <section
            aria-label="All research papers"
            className="overflow-hidden rounded-[24px] border border-slate-200/80 bg-white shadow-[0_22px_55px_-46px_rgba(9,68,84,0.5)] dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-3.5 dark:border-slate-800">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#16627a] dark:text-[#8be8c4]">
                  Research Library
                </p>
                <h2 className="mt-0.5 text-[15px] font-black tracking-tight text-slate-900 dark:text-white">
                  All Research Papers
                </h2>
              </div>
              <span className="rounded-full bg-[#e4eff3] px-2.5 py-1 text-[10px] font-extrabold text-[#16627a] dark:bg-[#16627a]/25 dark:text-[#8be8c4]">
                {papers.length}
              </span>
            </div>
            <ol className="max-h-[480px] divide-y divide-slate-100 overflow-y-auto p-2 dark:divide-slate-800">
              {papers.map((item, index) => {
                const active = String(item.id) === String(id);
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => openPaper(item)}
                      className={`group flex w-full cursor-pointer items-start gap-2.5 rounded-xl px-2.5 py-2.5 text-left transition ${
                        active
                          ? 'bg-[#eaf4f7] ring-1 ring-[#bcd5de] dark:bg-[#16627a]/25 dark:ring-[#2c6a7e]'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/70'
                      }`}
                    >
                      <span
                        className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[10px] font-black ${
                          active
                            ? 'bg-[#16627a] text-white'
                            : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                        }`}
                      >
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span
                          className={`block text-[12px] font-extrabold leading-snug line-clamp-2 ${
                            active
                              ? 'text-[#0e586c] dark:text-[#bdeee4]'
                              : 'text-slate-800 transition-colors group-hover:text-[#16627a] dark:text-slate-200 dark:group-hover:text-[#8be8c4]'
                          }`}
                        >
                          {item.title}
                        </span>
                        <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] font-medium text-slate-400">
                          <span>{item.date || item.published || 'Recent'}</span>
                          {item.pdfUrl && (
                            <span className="inline-flex items-center gap-0.5 font-bold text-emerald-600 dark:text-emerald-400">
                              <FileText size={9} /> PDF
                            </span>
                          )}
                          {active && (
                            <span className="font-extrabold text-[#16627a] dark:text-[#8be8c4]">Reading</span>
                          )}
                        </span>
                      </span>
                      {!active && (
                        <ArrowUpRight
                          size={13}
                          className="mt-0.5 shrink-0 text-slate-300 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#16627a] dark:text-slate-600"
                        />
                      )}
                    </button>
                  </li>
                );
              })}
            </ol>
          </section>

          <AdSlot
            variant="sidebar"
            ad={data.siteContents?.adBanners?.research?.sidebar}
            email={data.siteContents?.general?.footerEmail}
            inquirySubject="Research page advertising inquiry — Nepal Pharma Times"
          />
        </aside>
      </div>
    </div>
  );
}
