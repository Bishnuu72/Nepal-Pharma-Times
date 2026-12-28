export const DEFAULT_AD = {
  imageUrl: '',
  targetUrl: '',
  altText: 'Advertisement',
  isActive: false,
};

export const AD_SECTIONS = [
  {
    key: 'home',
    label: 'Home Page',
    description: 'Independent banners for the public home page.',
    intro:
      'The home page has its own top banner, sidebar banner, and bottom banner. These settings never change blog, news, or research banners.',
    placements: [
      {
        key: 'banner',
        title: 'Top Home Banner',
        description: 'Shown below the Quick Access portals and above the blog showcase.',
        recommended: 'Recommended size: 1200 × 250 px (wide banner)',
      },
      {
        key: 'bottomBanner',
        title: 'Bottom Home Banner',
        description: 'Shown below the founder and about section at the bottom of the home page.',
        recommended: 'Recommended size: 1200 × 250 px (wide banner)',
        copyFrom: 'banner',
        copyLabel: 'Use top home banner settings',
      },
      {
        key: 'sidebar',
        title: 'Home Sidebar Banner',
        description: 'Shown in the home sidebar between Research Papers and Study Materials.',
        recommended: 'Recommended size: 600 × 500 px or 300 × 250 px',
      },
    ],
  },
  {
    key: 'blog',
    label: 'Blog',
    description: 'Independent banners for the blog listing and blog detail pages.',
    intro:
      'Blog banners are separate from the home page. The leaderboard banner appears on the listing and detail pages, while the sidebar banner appears beside the listing and article.',
    placements: [
      {
        key: 'banner',
        title: 'Blog Leaderboard Banner',
        description: 'Shown above the blog listing and between the article header and content.',
        recommended: 'Recommended size: 1200 × 250 px (wide banner)',
      },
      {
        key: 'sidebar',
        title: 'Blog Sidebar Banner',
        description: 'Shown in the blog sidebar on both the listing and detail pages.',
        recommended: 'Recommended size: 600 × 500 px or 300 × 250 px',
      },
    ],
  },
  {
    key: 'news',
    label: 'News & Notice',
    description: 'Independent banners for the news listing and news detail pages.',
    intro:
      'News & Notice banners are separate from every other section. The top and inline listing banners have independent settings, so they can run different ads or the same ad.',
    placements: [
      {
        key: 'banner',
        title: 'Top News Banner',
        description: 'Shown above the news listing and above the article content on news detail pages.',
        recommended: 'Recommended size: 1200 × 250 px (wide banner)',
      },
      {
        key: 'inlineBanner',
        title: 'Inline News Listing Banner',
        description: 'Shown after the ninth notice card on each News & Notice listing page.',
        recommended: 'Recommended size: 1200 × 250 px (wide banner)',
        copyFrom: 'banner',
        copyLabel: 'Use top news banner settings',
      },
      {
        key: 'sidebar',
        title: 'News Sidebar Banner',
        description: 'Shown in the right sidebar on news detail pages.',
        recommended: 'Recommended size: 600 × 500 px or 300 × 250 px',
      },
    ],
  },
  {
    key: 'research',
    label: 'Research Papers',
    description: 'Independent banners for the research archive and paper detail pages.',
    intro:
      'The research section has its own sidebar banner. Changing this does not affect the home, blog, or news sidebars.',
    placements: [
      {
        key: 'sidebar',
        title: 'Research Sidebar Banner',
        description: 'Shown in the right sidebar on the research archive and research paper detail pages.',
        recommended: 'Recommended size: 600 × 500 px or 300 × 250 px',
      },
    ],
  },
];

export const AD_PLACEMENT_KEYS = Object.fromEntries(
  AD_SECTIONS.map((section) => [section.key, section.placements.map((placement) => placement.key)])
);

export function normalizeAd(value) {
  return {
    ...DEFAULT_AD,
    ...(value && typeof value === 'object' ? value : {}),
    isActive: Boolean(value?.isActive),
  };
}

export function serializeAd(value) {
  const ad = normalizeAd(value);
  return {
    imageUrl: String(ad.imageUrl || '').trim(),
    targetUrl: String(ad.targetUrl || '').trim(),
    altText: String(ad.altText || '').trim() || 'Advertisement',
    isActive: ad.isActive,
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

export function resolveAdBanners(siteContents, previous = null) {
  if (siteContents?.adBanners && typeof siteContents.adBanners === 'object') {
    return normalizeAdBanners(siteContents.adBanners);
  }
  if (siteContents && ('ads' in siteContents || 'newsAds' in siteContents)) {
    return buildAdBannersFromLegacy(siteContents.ads, siteContents.newsAds);
  }
  return normalizeAdBanners(previous);
}
