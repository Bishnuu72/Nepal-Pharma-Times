import { useSiteData } from '../context/SiteDataContext';
import { resolveAssetUrl } from '../services/api';

export default function Logo({ size = 'medium', onClick }) {
  const { data } = useSiteData();
  const general = data.siteContents?.general || {};
  const siteName = general.siteName || 'Nepal Pharma Times';
  const logoSrc = resolveAssetUrl(general.logoUrl || '/Nepal Pharma Times Logo.png');
  const isLarge = size === 'large';
  const sizeClass = isLarge ? 'h-14 sm:h-16' : 'h-10 sm:h-11';

  return (
    <div
      className={`inline-flex select-none items-center transition-transform duration-200 hover:scale-[1.01] ${onClick ? 'cursor-pointer' : 'cursor-default'}`}
      onClick={onClick}
      title={siteName}
    >
      <span className={`relative inline-flex flex-shrink-0 items-center justify-center ${sizeClass}`}>
        <span className="absolute -inset-1 hidden rounded-md bg-white/95 shadow-sm dark:block" aria-hidden="true" />
        <img
          src={logoSrc}
          alt={siteName}
          width="1972"
          height="584"
          loading={isLarge ? 'lazy' : 'eager'}
          decoding="async"
          draggable="false"
          className="relative block h-full w-auto max-w-full select-none"
        />
      </span>
    </div>
  );
}
