export const AD_PLACEMENT_KEYS = {
  home: ['banner', 'bottomBanner', 'sidebar'],
  blog: ['banner', 'sidebar'],
  news: ['banner', 'inlineBanner', 'sidebar'],
  research: ['sidebar'],
};

const DEFAULT_AD = {
  imageUrl: '',
  targetUrl: '',
  altText: 'Advertisement',
  isActive: false,
};

export function normalizeAd(value) {
  const source = value && typeof value === 'object' ? value : {};
  return {
    imageUrl: String(source.imageUrl || '').trim(),
    targetUrl: String(source.targetUrl || '').trim(),
    altText: String(source.altText || '').trim() || 'Advertisement',
    isActive: Boolean(source.isActive),
  };
}

export function createDefaultAdBanners() {
  return Object.fromEntries(
    Object.entries(AD_PLACEMENT_KEYS).map(([sectionKey, placementKeys]) => [
      sectionKey,
      Object.fromEntries(placementKeys.map((placementKey) => [placementKey, { ...DEFAULT_AD }])),
    ])
  );
}

export function normalizeAdBanners(value) {
  const source = value && typeof value === 'object' ? value : {};
  return Object.fromEntries(
    Object.entries(AD_PLACEMENT_KEYS).map(([sectionKey, placementKeys]) => {
      const section = source[sectionKey] && typeof source[sectionKey] === 'object' ? source[sectionKey] : {};
      return [
        sectionKey,
        Object.fromEntries(placementKeys.map((placementKey) => [placementKey, normalizeAd(section[placementKey])])),
      ];
    })
  );
}

export function buildAdBannersFromLegacy(ads, newsAds) {
  const general = ads && typeof ads === 'object' ? ads : {};
  const news = newsAds && typeof newsAds === 'object' ? newsAds : {};
  const generalBanner = normalizeAd(general.banner);
  const generalSidebar = normalizeAd(general.sidebar);
  const newsBanner = normalizeAd(news.banner);
  const newsInlineBanner =
    news.inlineBanner && typeof news.inlineBanner === 'object' ? news.inlineBanner : news.banner;

  return normalizeAdBanners({
    home: {
      banner: generalBanner,
      bottomBanner: generalBanner,
      sidebar: generalSidebar,
    },
    blog: {
      banner: generalBanner,
      sidebar: generalSidebar,
    },
    news: {
      banner: newsBanner,
      inlineBanner: newsInlineBanner,
      sidebar: news.sidebar,
    },
    research: {
      sidebar: generalSidebar,
    },
  });
}
