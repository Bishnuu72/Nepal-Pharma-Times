const SOCIAL_LINKS = [
  {
    key: 'facebook',
    label: 'Facebook',
    defaultHref: 'https://facebook.com',
    color: '#1877F2',
    path: 'M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z',
  },
  {
    key: 'tiktok',
    label: 'TikTok',
    defaultHref: 'https://tiktok.com',
    color: '#0b0b0b',
    path: 'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.27 1.76-.28 1.07.03 2.29.77 3.08.7.77 1.78 1.15 2.82 1.07 1.25-.03 2.4-1.01 2.59-2.26.06-1.45.03-2.9.03-4.35.01-4.52.01-9.04.01-13.56.02-.38.03-.76.03-1.14z',
  },
  {
    key: 'youtube',
    label: 'YouTube',
    defaultHref: 'https://youtube.com',
    color: '#FF0000',
    path: 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z',
  },
];

export default function SocialFollowCard({ socials = {} }) {
  return (
    <div className="rounded-xl bg-[#070b10] p-5 text-white shadow-[0_20px_50px_-30px_rgba(0,0,0,0.8)] ring-1 ring-white/10">
      <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#f0b35c]">Stay connected</p>
      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[14px] font-extrabold leading-snug">Follow Nepal Pharma Times</p>
        <div className="flex items-center gap-2">
          {SOCIAL_LINKS.map((item) => (
            <a
              key={item.key}
              href={socials[item.key] || item.defaultHref}
              target="_blank"
              rel="noopener noreferrer"
              title={`Follow on ${item.label}`}
              aria-label={item.label}
              style={{ backgroundColor: item.color }}
              className="flex h-9 w-9 items-center justify-center rounded-full text-white shadow-md transition-transform hover:-translate-y-0.5"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d={item.path} />
              </svg>
            </a>
          ))}
        </div>
      </div>
      <p className="mt-2 text-[11px] leading-relaxed text-white/55">
        Daily regulatory updates, career alerts and campus stories.
      </p>
    </div>
  );
}
