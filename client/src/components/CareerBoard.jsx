import { Briefcase, MapPin, ArrowRight } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';

export default function CareerBoard({ onSelectJob, onViewAllJobs }) {
  const { data } = useSiteData();
  const careerListings = data.careerListings || [];
  const home = data.siteContents?.home || {};

  return (
    <aside id="jobs" aria-label="Pharmaceutical Career Board">
      <div className="flex flex-col overflow-hidden rounded-lg border border-[#bcd5de]/80 bg-white shadow-[0_24px_55px_-44px_rgba(9,68,84,0.55)] transition-shadow hover:shadow-[0_28px_60px_-40px_rgba(9,68,84,0.62)] dark:border-slate-800 dark:bg-slate-900">
        <div className="relative overflow-hidden bg-gradient-to-br from-[#094454] via-[#0e586c] to-[#16627a] px-5 py-4 text-center text-white">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.14)_1px,transparent_1px)] bg-[size:12px_12px] opacity-30"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-14 h-32 w-32 rounded-full border border-white/10 bg-white/5"
          />
          <div className="relative">
            <h2 className="text-[14px] font-extrabold uppercase tracking-[0.18em] text-white">
              {home.careerBoardTitle || 'Career Board'}
            </h2>
            <p className="mt-1 text-[11px] font-medium leading-snug text-[#c8e6ef]">
              {home.careerBoardSubtitle || 'Pharma jobs & global announcements'}
            </p>
          </div>
        </div>

        <div className="flex flex-col divide-y divide-[#e4eff3] px-1.5 dark:divide-slate-800">
          {careerListings.length === 0 ? (
            <p className="px-3 py-7 text-center text-[12px] text-slate-500 dark:text-slate-400">
              No open vacancies right now.
            </p>
          ) : (
            careerListings.map((job) => (
              <button
                key={job.id}
                type="button"
                className="group flex w-full cursor-pointer items-start justify-between gap-2.5 rounded-xl px-3 py-3 text-left transition hover:bg-[#f2f8fb] dark:hover:bg-slate-800/70"
                onClick={() => onSelectJob?.(job)}
                title={`View ${job.title} at ${job.company}`}
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-[13.5px] font-extrabold leading-snug text-slate-900 transition-colors group-hover:text-[#16627a] line-clamp-2 dark:text-slate-100 dark:group-hover:text-[#8be8c4]">
                    {job.title}
                  </span>
                  <span className="mt-1.5 flex items-center gap-1.5 text-[11.5px] font-medium text-slate-600 dark:text-slate-400">
                    <Briefcase size={12} className="shrink-0 text-[#16627a] dark:text-[#8be8c4]" />
                    <span className="truncate">{job.company}</span>
                  </span>
                  {job.location && (
                    <span className="mt-1 flex items-center gap-1.5 text-[10.5px] text-slate-400 dark:text-slate-500">
                      <MapPin size={11} className="shrink-0" />
                      <span className="truncate">{job.location}</span>
                    </span>
                  )}
                </span>
                <ArrowRight
                  size={15}
                  className="mt-0.5 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-[#16627a] dark:text-slate-600 dark:group-hover:text-[#8be8c4]"
                />
              </button>
            ))
          )}
        </div>

        <div className="border-t border-[#dbeaf0] bg-[#f6fbfd] p-3 dark:border-slate-800 dark:bg-slate-900/60">
          <button
            type="button"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-gradient-to-r from-[#16627a] to-[#0e586c] px-3 py-2.5 text-[11.5px] font-extrabold uppercase tracking-wider text-white shadow-[0_12px_24px_-12px_rgba(22,98,122,0.85)] transition-colors hover:from-[#0f4c5c] hover:to-[#094454] hover:shadow-[0_14px_28px_-12px_rgba(9,68,84,0.9)]"
            onClick={onViewAllJobs}
          >
            {home.careerBoardButton || 'See All Jobs'} <ArrowRight size={13} />
          </button>
        </div>
      </div>
    </aside>
  );
}
