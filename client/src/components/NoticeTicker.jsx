import { useEffect, useRef } from 'react';
import { Bell } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';

const TICKER_SPEED_PX_PER_SECOND = 52;

export default function NoticeTicker({ onSelectNotice }) {
  const { data } = useSiteData();
  const notices = data.tickerNotices || [];
  const tickerLabel = data.siteContents?.home?.tickerLabel || 'Notice';
  const trackRef = useRef(null);

  // Duplicate for seamless infinite loop
  const duplicatedNotices = [...notices, ...notices];

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;

    let cancelled = false;
    const updateDuration = () => {
      if (cancelled) return;
      const travelDistance = track.scrollWidth / 2;
      if (!travelDistance) return;
      track.style.animationDuration = `${Math.max(8, travelDistance / TICKER_SPEED_PX_PER_SECOND)}s`;
    };

    updateDuration();

    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateDuration) : null;
    observer?.observe(track);
    if (document.fonts?.ready) {
      document.fonts.ready.then(updateDuration).catch(() => {});
    }

    return () => {
      cancelled = true;
      observer?.disconnect();
    };
  }, [notices.length]);

  if (notices.length === 0) return null;

  return (
    <div 
      className="my-3 w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs overflow-hidden flex items-stretch transition-colors duration-200"
      aria-label="Moving Live Regulatory Notice Ticker"
    >
      {/* Fixed Left Badge */}
      <div className="flex-shrink-0 bg-gradient-to-r from-[#16627a] to-[#0e586c] text-white px-3 sm:px-4 py-2.5 flex items-center gap-2 z-10 shadow-xs">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
        </span>
        <Bell size={14} className="text-[#8be8c4]" />
        <span className="text-[11px] sm:text-[12px] font-extrabold uppercase tracking-widest whitespace-nowrap">
          {tickerLabel}
        </span>
      </div>

      {/* Marquee Scrolling Track (Right to Left) */}
      <div className="flex-1 overflow-hidden relative flex items-center bg-[#fdfefe] dark:bg-slate-900/60 py-1 cursor-pointer">
        <div ref={trackRef} className="animate-marquee items-center gap-6 pl-4">
          {duplicatedNotices.map((item, idx) => (
            <div
              key={`${item.id}-${idx}`}
              className="inline-flex items-center gap-2 group/item whitespace-nowrap transition-colors"
              onClick={() => onSelectNotice?.({ ...item, contentType: 'notice' })}
              role="button"
              tabIndex={0}
            >
              {/* Category pill */}
              <span className={`text-[10px] font-extrabold text-white ${item.badgeColor} px-2 py-0.5 rounded shadow-2xs`}>
                {item.badge}
              </span>

              {/* Notice text */}
              <span className="text-[12px] sm:text-[12.5px] font-semibold text-slate-800 dark:text-slate-200 group-hover/item:text-[#16627a] dark:group-hover/item:text-[#8be8c4] group-hover/item:underline underline-offset-2 transition-colors">
                {item.title}
              </span>

              {/* Separator icon */}
              <span className="text-slate-300 dark:text-slate-600 font-bold px-2 select-none">
                ✦
              </span>
            </div>
          ))}
        </div>

        {/* Soft edge gradient fades */}
        <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-6 bg-gradient-to-r from-white dark:from-slate-900 to-transparent" />
        <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-white dark:from-slate-900 to-transparent" />
      </div>
    </div>
  );
}
