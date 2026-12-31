import { ArrowUpRight, Megaphone } from 'lucide-react';
import { resolveAssetUrl } from '../services/api';

function getAdHref(value = '') {
  const raw = String(value || '').trim();
  if (!raw) return '';
  if (/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(raw)) return raw;
  return `https://${raw}`;
}

export default function AdSlot({
  variant = 'banner',
  email = 'info@nepalpharmatimes.com.np',
  ad = null,
  inquirySubject = 'Blog advertising inquiry — Nepal Pharma Times',
}) {
  const isSidebar = variant === 'sidebar';
  const mailto = `mailto:${email}?subject=${encodeURIComponent(inquirySubject)}`;
  const imageSource = ad?.isActive && String(ad.imageUrl || '').trim() ? resolveAssetUrl(String(ad.imageUrl).trim()) : '';
  const targetHref = ad?.isActive ? getAdHref(ad.targetUrl) : '';
  const altText = String(ad?.altText || '').trim() || 'Advertisement';

  if (imageSource) {
    const image = (
      <img
        src={imageSource}
        alt={altText}
        loading="lazy"
        className={
          isSidebar
            ? 'block h-auto w-full object-contain transition-transform duration-500 group-hover:scale-[1.02]'
            : 'mx-auto block h-auto max-h-[220px] w-full object-contain transition-transform duration-500 group-hover:scale-[1.01]'
        }
      />
    );
    const label = (
      <span className="pointer-events-none absolute left-3 top-3 rounded-md bg-black/55 px-2 py-0.5 text-[8.5px] font-extrabold uppercase tracking-[0.18em] text-white backdrop-blur-sm">
        {isSidebar ? 'Ads' : 'Advertisement'}
      </span>
    );
    const external = /^https?:\/\//i.test(targetHref);

    return (
      <aside
        aria-label="Advertisement"
        className={`overflow-hidden border border-slate-200 bg-white shadow-[0_18px_50px_-38px_rgba(9,68,84,0.55)] dark:border-slate-700 dark:bg-slate-900 ${
          isSidebar ? 'rounded-xl' : 'rounded-2xl'
        }`}
      >
        {targetHref ? (
          <a
            href={targetHref}
            target={external ? '_blank' : undefined}
            rel={external ? 'noopener noreferrer sponsored' : undefined}
            aria-label={`${altText} — open advertiser link`}
            className="group relative block cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#16627a]"
          >
            {image}
            {label}
            <span className="pointer-events-none absolute bottom-2.5 right-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/55 text-white opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
              <ArrowUpRight size={13} />
            </span>
          </a>
        ) : (
          <div className="relative">
            {image}
            {label}
          </div>
        )}
      </aside>
    );
  }

  if (isSidebar) {
    return (
      <aside
        aria-label="Advertisement"
        className="flex min-h-[270px] flex-col overflow-hidden rounded-xl border border-dashed border-slate-300 bg-gradient-to-br from-[#f7f5ef] via-white to-[#eef5f7] p-5 text-center shadow-[0_18px_50px_-35px_rgba(9,68,84,0.45)] dark:border-slate-700 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800"
      >
        <span className="mx-auto rounded-full border border-slate-200 bg-white/80 px-2.5 py-1 text-[8.5px] font-extrabold uppercase tracking-[0.2em] text-slate-400 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-500">
          Ads
        </span>
        <div className="my-auto flex flex-col items-center py-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#16627a]/10 text-[#16627a] dark:bg-[#16627a]/25 dark:text-[#8bd3e2]">
            <Megaphone size={22} />
          </span>
          <p className="mt-3 font-serif text-[18px] font-bold leading-snug text-slate-900 dark:text-white">
            Ad Space Available
          </p>
          <p className="mt-1.5 max-w-[210px] text-[11.5px] leading-relaxed text-slate-500 dark:text-slate-400">
            Reach pharmacy students, educators, and industry professionals across Nepal.
          </p>
          <a
            href={mailto}
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#16627a] px-4 py-2 text-[11px] font-extrabold text-white shadow-sm shadow-[#16627a]/25 transition hover:bg-[#0e586c]"
          >
            Book this ad <ArrowUpRight size={13} />
          </a>
        </div>
        <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-slate-300 dark:text-slate-600">
          300 × 250 Ad Slot
        </span>
      </aside>
    );
  }

  return (
    <aside
      aria-label="Advertisement"
      className="relative overflow-hidden rounded-2xl border border-dashed border-slate-300 bg-gradient-to-r from-[#f7f5ef] via-white to-[#eef5f7] px-5 py-5 shadow-[0_14px_40px_-32px_rgba(9,68,84,0.45)] dark:border-slate-700 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800"
    >
      <span className="absolute left-1/2 top-2 -translate-x-1/2 rounded-full border border-slate-200 bg-white/90 px-2.5 py-0.5 text-[8px] font-extrabold uppercase tracking-[0.2em] text-slate-400 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-500">
        Advertisement
      </span>
      <div className="flex flex-col items-center justify-between gap-4 pt-3 sm:flex-row">
        <div className="flex items-center gap-3 text-center sm:text-left">
          <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e2572b]/10 text-[#e2572b] sm:flex dark:bg-[#e2572b]/20">
            <Megaphone size={20} />
          </span>
          <div>
            <p className="text-[14.5px] font-extrabold text-slate-900 dark:text-white">
              Advertise with Nepal Pharma Times
            </p>
            <p className="mt-0.5 text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
              Leaderboard ad placement • 970 × 90 recommended
            </p>
          </div>
        </div>
        <a
          href={mailto}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#16627a]/25 bg-white px-4 py-2 text-[11px] font-extrabold text-[#16627a] transition hover:bg-[#16627a] hover:text-white dark:border-[#3b9bb5]/40 dark:bg-slate-900 dark:text-[#8bd3e2] dark:hover:bg-[#16627a]"
        >
          Book this slot <ArrowUpRight size={13} />
        </a>
      </div>
    </aside>
  );
}
