import { Phone, Mail, MapPin, ArrowUp } from 'lucide-react';
import Logo from './Logo';
import NewsletterSignup from './NewsletterSignup';
import { useSiteData } from '../context/SiteDataContext';

const socialsConfig = [
  {
    key: 'facebook',
    name: 'Facebook',
    title: 'Nepal Pharma Times on Facebook',
    defaultHref: 'https://facebook.com',
    path: 'M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z',
  },
  {
    key: 'youtube',
    name: 'YouTube',
    title: 'Nepal Pharma Times on YouTube',
    defaultHref: 'https://youtube.com',
    path: 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z',
  },
  {
    key: 'linkedin',
    name: 'LinkedIn',
    title: 'Nepal Pharma Times on LinkedIn',
    defaultHref: 'https://linkedin.com',
    path: 'M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z M2 9h4v12H2z M4 4a2 2 0 1 1 0 4 2 2 0 0 1 0-4z',
  },
  {
    key: 'x',
    name: 'X',
    title: 'Nepal Pharma Times on X',
    defaultHref: 'https://twitter.com',
    path: 'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z',
  },
];

export default function Footer() {
  const { data } = useSiteData();
  const general = data.siteContents?.general || {};
  const footerSocials = {
    ...(general.headerSocials || {}),
    ...(general.footerSocials || {}),
    ...(general.socials || {}),
  };

  return (
    <footer className="mt-12 overflow-hidden border-t border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-[#0b1120] dark:text-slate-300">
      {/* Subtle accent line */}
      <div className="h-[2px] w-full bg-gradient-to-r from-[#16627a]/70 via-[#5d8557]/60 to-[#bcd5de]/80" />

      {/* ============ TOP: Brand + Contact ============ */}
      <div className="mx-auto max-w-[1140px] px-4 py-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Brand */}
          <div className="flex flex-col items-center gap-2.5 sm:flex-row sm:items-center sm:gap-3 lg:flex-shrink-0">
            <div className="inline-flex flex-shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
              <Logo size="large" />
            </div>

            <p className="max-w-[230px] text-center font-serif text-[11.5px] italic leading-snug text-slate-500 dark:text-slate-400 sm:text-left">
              {general.footerTagline ||
                "Trusted journalism on Nepal's pharmaceutical sector — from regulatory gazettes to industry milestones."}
            </p>
          </div>

          {/* Contact */}
          <div
            aria-label="Footer contact information"
            className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[10.5px] text-slate-600 dark:text-slate-400 lg:flex-nowrap lg:justify-end"
          >
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <MapPin size={12} className="flex-shrink-0 text-[#16627a] dark:text-[#8be8c4]" />
              <span>{general.footerAddress || 'Bijulibazar, Kathmandu, Nepal'}</span>
            </span>
            <a
              href={`mailto:${general.footerEmail || 'info@nepalpharmatimes.com.np'}`}
              className="inline-flex items-center gap-1 whitespace-nowrap transition-colors hover:text-[#16627a] dark:hover:text-[#8be8c4]"
            >
              <Mail size={12} className="flex-shrink-0 text-[#16627a] dark:text-[#8be8c4]" />
              <span>{general.footerEmail || 'info@nepalpharmatimes.com.np'}</span>
            </a>
            <a
              href={`tel:${general.footerPhone || '+977-1-4567890'}`}
              className="inline-flex items-center gap-1 whitespace-nowrap transition-colors hover:text-[#16627a] dark:hover:text-[#8be8c4]"
            >
              <Phone size={12} className="flex-shrink-0 text-[#16627a] dark:text-[#8be8c4]" />
              <span>{general.footerPhone || '+977-1-4567890'}</span>
            </a>
          </div>
        </div>
      </div>

      {/* ============ NEWSLETTER ============ */}
      <div className="border-t border-slate-100 dark:border-slate-800">
        <div className="mx-auto max-w-[1140px] px-4 py-4">
          <NewsletterSignup variant="footer" />
        </div>
      </div>

      {/* ============ BOTTOM: Pharma Still-Life Scene ============ */}
      <div className="relative">
        {/* Soft grounding glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[260px] bg-[radial-gradient(ellipse_at_bottom,rgba(22,98,122,0.10),transparent_68%)] dark:bg-[radial-gradient(ellipse_at_bottom,rgba(139,232,196,0.10),transparent_68%)]"
        />

        {/* Giant faded wordmark */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-0 select-none text-center leading-none"
        >
          <span className="block whitespace-nowrap pt-2 font-black tracking-tighter text-[clamp(1.9rem,9vw,7.25rem)] text-[#16627a]/[0.06] dark:text-white/[0.06]">
            Nepal Pharma Times
          </span>
        </div>

        <svg
          viewBox="0 0 1440 300"
          preserveAspectRatio="xMidYMax slice"
          className="relative z-10 block h-[230px] w-full sm:h-[270px] lg:h-[300px]"
          role="img"
          aria-label="Pharmaceutical still life with a newspaper, medicine bottle, blister pack, stethoscope, capsules and tablets"
        >
          <defs>
            <linearGradient id="nptBottleGlass" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f7fcfa" />
              <stop offset="55%" stopColor="#dcf0e9" />
              <stop offset="100%" stopColor="#b9ded4" />
            </linearGradient>
            <linearGradient id="nptBottleCap" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#2f8f9a" />
              <stop offset="100%" stopColor="#16627a" />
            </linearGradient>
            <linearGradient id="nptMetal" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#b9d4d0" />
            </linearGradient>
            <clipPath id="nptCapsuleClipA">
              <rect x="0" y="0" width="64" height="26" rx="13" />
            </clipPath>
            <clipPath id="nptCapsuleClipB">
              <rect x="0" y="0" width="58" height="24" rx="12" />
            </clipPath>
          </defs>

          {/* Soft background ring */}
          <circle
            cx="720"
            cy="166"
            r="206"
            fill="none"
            strokeWidth="1.5"
            className="stroke-[#16627a]/15 dark:stroke-white/10"
          />

          {/* Floating capsule - sage */}
          <g transform="translate(252 52) rotate(-20)">
            <rect width="64" height="26" rx="13" className="fill-[#5d8557]" />
            <g clipPath="url(#nptCapsuleClipA)">
              <rect x="32" width="32" height="26" className="fill-[#f7f5ea]" />
              <rect x="29" width="6" height="26" fill="#ffffff" opacity="0.6" />
            </g>
            <rect width="64" height="26" rx="13" fill="none" stroke="#a3bdc4" strokeOpacity="0.75" />
            <ellipse cx="16" cy="7" rx="9" ry="3.5" fill="#ffffff" opacity="0.35" />
          </g>

          {/* Floating tablet */}
          <g transform="translate(640 54) rotate(12)">
            <circle r="16" className="fill-[#f3ecd2]" stroke="#a3bdc4" strokeOpacity="0.9" />
            <path d="M-9 0 H9" className="stroke-[#cbbf9d]" strokeWidth="1.6" strokeLinecap="round" />
            <ellipse cx="-5" cy="-6" rx="4.5" ry="2.5" fill="#ffffff" opacity="0.7" />
          </g>

          {/* Floating capsule - amber */}
          <g transform="translate(986 58) rotate(24)">
            <rect width="58" height="24" rx="12" className="fill-[#e8a94e]" />
            <g clipPath="url(#nptCapsuleClipB)">
              <rect x="29" width="29" height="24" className="fill-[#fdf6e3]" />
              <rect x="26" width="5" height="24" fill="#ffffff" opacity="0.6" />
            </g>
            <rect width="58" height="24" rx="12" fill="none" stroke="#a3bdc4" strokeOpacity="0.75" />
            <ellipse cx="15" cy="6" rx="8" ry="3" fill="#ffffff" opacity="0.35" />
          </g>

          {/* Tiny accent pluses */}
          <g className="fill-[#5be0ad]/40">
            <path d="M0 -7 h2.5 v4.5 H7 v2.5 H2.5 V9 H0 V-2.5 h-4.5 V-5 H0 z" transform="translate(500 94)" />
            <path d="M0 -6 h2 v4 H6 v2 H2 v4 H0 V-2 h-4 v-2 h4 z" transform="translate(876 82)" />
          </g>

          {/* Stethoscope tubing */}
          <g fill="none" strokeLinecap="round">
            <path
              d="M 282 240 C 358 226, 420 236, 492 242 S 620 252, 700 242 S 830 214, 910 226 S 1030 246, 1090 238 L 1122 232"
              className="stroke-[#5be0ad]"
              strokeWidth="7"
            />
            <path
              d="M 282 240 C 358 226, 420 236, 492 242 S 620 252, 700 242 S 830 214, 910 226 S 1030 246, 1090 238 L 1122 232"
              className="stroke-[#eafff7]"
              strokeWidth="2.5"
              strokeOpacity="0.75"
            />
          </g>

          {/* Newspaper stack */}
          <g transform="translate(110 130)">
            <ellipse cx="95" cy="122" rx="105" ry="9" fill="#07272f" opacity="0.18" />
            <g transform="rotate(-4 95 60)">
              <rect x="10" y="8" width="190" height="120" rx="8" className="fill-[#0e586c]" />
            </g>
            <g transform="rotate(1 95 60)">
              <rect width="190" height="120" rx="8" className="fill-white dark:fill-[#d9ece7]" stroke="#cbd5e1" strokeOpacity="0.8" />
              <rect width="190" height="22" rx="8" className="fill-[#16627a] dark:fill-[#0f4c5c]" />
              <rect y="12" width="190" height="10" className="fill-[#16627a] dark:fill-[#0f4c5c]" />
              <text
                x="95"
                y="15.5"
                textAnchor="middle"
                fontFamily="'Plus Jakarta Sans', sans-serif"
                fontSize="11"
                fontWeight="800"
                letterSpacing="1.2"
                fill="#f7f5ea"
              >
                NEPAL PHARMA TIMES
              </text>

              <rect x="12" y="32" width="56" height="44" rx="4" className="fill-[#5d8557] dark:fill-[#3f6a46]" />
              <rect x="35" y="40" width="10" height="28" rx="2" fill="#f7f5ea" />
              <rect x="26" y="49" width="28" height="10" rx="2" fill="#f7f5ea" />

              <rect x="80" y="34" width="98" height="5" rx="2.5" fill="#143d33" />
              <rect x="80" y="44" width="82" height="4" rx="2" fill="#143d33" />
              <rect x="80" y="53" width="94" height="3.5" rx="1.75" fill="#7d918a" />
              <rect x="80" y="61" width="72" height="3.5" rx="1.75" fill="#7d918a" />
              <rect x="80" y="69" width="88" height="3.5" rx="1.75" fill="#7d918a" />

              <g fill="#9aa79e">
                <rect x="12" y="88" width="50" height="3.5" rx="1.75" />
                <rect x="12" y="97" width="42" height="3.5" rx="1.75" />
                <rect x="12" y="106" width="48" height="3.5" rx="1.75" />

                <rect x="76" y="88" width="50" height="3.5" rx="1.75" />
                <rect x="76" y="97" width="44" height="3.5" rx="1.75" />
                <rect x="76" y="106" width="38" height="3.5" rx="1.75" />

                <rect x="140" y="88" width="38" height="3.5" rx="1.75" />
                <rect x="140" y="97" width="34" height="3.5" rx="1.75" />
                <rect x="140" y="106" width="36" height="3.5" rx="1.75" />
              </g>

              <rect x="12" y="114" width="166" height="1.5" rx="0.75" className="fill-[#5d8557]" fillOpacity="0.45" />
            </g>
          </g>

          {/* Medicine bottle */}
          <g transform="translate(470 122)">
            <ellipse cx="52" cy="128" rx="56" ry="9" fill="#1c3a33" opacity="0.08" />
            <rect x="38" y="28" width="40" height="24" rx="5" className="fill-[#c9e8e0] dark:fill-[#8fc7bd]" />
            <rect x="32" y="8" width="52" height="24" rx="6" fill="url(#nptBottleCap)" />
            <path d="M41 11 V29 M51 11 V29 M61 11 V29 M71 11 V29" stroke="#0e586c" strokeOpacity="0.25" strokeWidth="1.5" />
            <rect x="8" y="48" width="96" height="80" rx="14" fill="url(#nptBottleGlass)" stroke="#a3bdc4" strokeOpacity="0.85" />
            <rect x="16" y="56" width="8" height="62" rx="4" fill="#ffffff" opacity="0.55" />
            <rect x="18" y="70" width="76" height="48" rx="6" className="fill-[#fbf9ef]" stroke="#e2ddc9" />
            <g className="fill-[#16627a] dark:fill-[#0f4c5c]">
              <rect x="50" y="77" width="12" height="34" rx="2.5" />
              <rect x="39" y="88" width="34" height="12" rx="2.5" />
            </g>
            <ellipse cx="40" cy="14" rx="7" ry="3" fill="#ffffff" opacity="0.35" />
          </g>

          {/* Blister pack */}
          <g transform="translate(620 160) rotate(-5)">
            <ellipse cx="105" cy="94" rx="116" ry="9" fill="#1c3a33" opacity="0.08" />
            <rect width="210" height="90" rx="14" className="fill-[#dcebef] dark:fill-[#1c4a52]" stroke="#a3bdc4" strokeOpacity="0.85" />
            <rect x="6" y="6" width="198" height="78" rx="10" fill="none" stroke="#b6cdd3" strokeOpacity="0.7" />
            <path d="M16 78 C 56 34, 130 16, 196 22" fill="none" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="8" strokeLinecap="round" />

            <g transform="translate(40 30)">
              <circle r="16" className="fill-[#f3ecd2]" stroke="#a3bdc4" strokeOpacity="0.9" />
              <path d="M-9 0 H9" className="stroke-[#cbbf9d]" strokeWidth="1.5" strokeLinecap="round" />
              <ellipse cx="-5" cy="-6" rx="4" ry="2.5" fill="#ffffff" opacity="0.65" />
            </g>
            <g transform="translate(105 30)">
              <circle r="16" className="fill-[#f3ecd2]" stroke="#a3bdc4" strokeOpacity="0.9" />
              <path d="M-9 0 H9" className="stroke-[#cbbf9d]" strokeWidth="1.5" strokeLinecap="round" />
              <ellipse cx="-5" cy="-6" rx="4" ry="2.5" fill="#ffffff" opacity="0.65" />
            </g>
            <g transform="translate(170 30)">
              <circle r="16" className="fill-[#f3ecd2]" stroke="#a3bdc4" strokeOpacity="0.9" />
              <path d="M-9 0 H9" className="stroke-[#cbbf9d]" strokeWidth="1.5" strokeLinecap="round" />
              <ellipse cx="-5" cy="-6" rx="4" ry="2.5" fill="#ffffff" opacity="0.65" />
            </g>
            <g transform="translate(40 62)">
              <circle r="16" className="fill-[#f3ecd2]" stroke="#a3bdc4" strokeOpacity="0.9" />
              <path d="M-9 0 H9" className="stroke-[#cbbf9d]" strokeWidth="1.5" strokeLinecap="round" />
              <ellipse cx="-5" cy="-6" rx="4" ry="2.5" fill="#ffffff" opacity="0.65" />
            </g>
            <g transform="translate(105 62)">
              <circle r="16" className="fill-[#f3ecd2]" stroke="#a3bdc4" strokeOpacity="0.9" />
              <path d="M-9 0 H9" className="stroke-[#cbbf9d]" strokeWidth="1.5" strokeLinecap="round" />
              <ellipse cx="-5" cy="-6" rx="4" ry="2.5" fill="#ffffff" opacity="0.65" />
            </g>
            <g transform="translate(170 62)">
              <circle r="16" className="fill-[#f3ecd2]" stroke="#a3bdc4" strokeOpacity="0.9" />
              <path d="M-9 0 H9" className="stroke-[#cbbf9d]" strokeWidth="1.5" strokeLinecap="round" />
              <ellipse cx="-5" cy="-6" rx="4" ry="2.5" fill="#ffffff" opacity="0.65" />
            </g>
          </g>

          {/* Loose tablet on the shelf */}
          <g transform="translate(870 240) rotate(-14)">
            <ellipse cx="0" cy="12" rx="14" ry="4" fill="#1c3a33" opacity="0.08" />
            <circle r="11" className="fill-[#f3ecd2]" stroke="#a3bdc4" strokeOpacity="0.9" />
            <path d="M-6 0 H6" className="stroke-[#cbbf9d]" strokeWidth="1.4" strokeLinecap="round" />
            <ellipse cx="-3" cy="-4" rx="3" ry="1.8" fill="#ffffff" opacity="0.7" />
          </g>

          {/* Stethoscope chest piece */}
          <g transform="translate(1148 224)">
            <ellipse cx="0" cy="30" rx="34" ry="7" fill="#1c3a33" opacity="0.08" />
            <circle r="30" fill="url(#nptMetal)" stroke="#a3bdc4" strokeOpacity="0.9" />
            <circle r="23" className="fill-[#d7e8ee] dark:fill-[#2a5a64]" />
            <circle r="16" className="fill-[#5d8557] dark:fill-[#8be8c4]" />
            <path d="M-10 -6 A 12 12 0 0 1 7 -10" fill="none" stroke="#ffffff" strokeOpacity="0.6" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        </svg>

        {/* Floating copyright pill */}
        <div className="relative z-20 -mt-12 px-4 pb-6 sm:-mt-14">
          <div className="mx-auto flex max-w-[1140px] flex-col items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/95 px-5 py-3.5 shadow-[0_12px_32px_rgba(15,23,42,0.08)] backdrop-blur dark:border-slate-700 dark:bg-slate-900/95 dark:shadow-[0_12px_32px_rgba(0,0,0,0.35)] sm:flex-row">
            <p className="text-[11.5px] text-slate-500 dark:text-slate-400">
              {general.copyrightText || '© 2026 Nepal Pharma Times. All rights reserved.'}
            </p>

            <div className="flex items-center gap-2" aria-label="Social Media">
              {socialsConfig.map((social) => (
                <a
                  key={social.name}
                  href={footerSocials[social.key] || social.defaultHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#16627a] hover:bg-[#16627a] hover:text-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-[#8be8c4] dark:hover:bg-[#8be8c4] dark:hover:text-[#0e3b47]"
                  title={social.title}
                  aria-label={social.name}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                    <path d={social.path} />
                  </svg>
                </a>
              ))}

              <span className="mx-1 h-5 w-px bg-slate-200 dark:bg-slate-700" aria-hidden="true" />

              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#16627a] hover:bg-[#16627a] hover:text-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-[#8be8c4] dark:hover:bg-[#8be8c4] dark:hover:text-[#0e3b47]"
                title="Back to top"
                aria-label="Back to top"
              >
                <ArrowUp size={15} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
