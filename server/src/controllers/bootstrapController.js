import { query, testConnection } from '../config/db.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  parseJsonField,
  formatHeroSlide,
  formatTickerNotice,
  formatUpdateCard,
  formatResearchPaper,
  formatNewsNotice,
  formatJob,
  formatStudyMaterial,
  formatCollege,
  formatBlog,
  formatPublicBlog,
  sortBlogsForListing,
  sortResearchLatest,
} from '../utils/parseJson.js';
import { getHeroPosts } from '../utils/heroPosts.js';
import { normalizeAdBanners } from '../utils/adBanners.js';
import { isSmtpConfigured } from '../services/emailService.js';

export const healthCheck = asyncHandler(async (_req, res) => {
  await testConnection();
  res.json({
    success: true,
    status: 'ok',
    database: 'connected',
    timestamp: new Date().toISOString(),
  });
});

export const getBootstrapData = asyncHandler(async (_req, res) => {
  const [
    heroRows,
    tickerRows,
    updateRows,
    researchRows,
    newsRows,
    jobRows,
    studyRows,
    collegeRows,
    siteContentRows,
    blogRows,
    heroPosts,
  ] = await Promise.all([
    query('SELECT * FROM hero_slides WHERE is_active = 1 ORDER BY display_order ASC, id ASC'),
    query('SELECT * FROM ticker_notices WHERE is_active = 1 ORDER BY display_order ASC, id ASC'),
    query('SELECT * FROM update_cards WHERE is_active = 1 ORDER BY display_order ASC, id ASC'),
    query('SELECT * FROM research_papers WHERE is_active = 1 ORDER BY display_order ASC, id ASC'),
    query(
      `SELECT n.*,
         (SELECT COUNT(*) FROM news_comments c WHERE c.news_id = n.id AND c.is_approved = 1) AS approved_comments_count
       FROM news_notices n
       WHERE n.is_active = 1
       ORDER BY n.created_at DESC, n.id DESC`
    ),
    query('SELECT * FROM jobs WHERE is_active = 1 ORDER BY created_at DESC, id DESC'),
    query('SELECT * FROM study_materials ORDER BY display_order ASC, id ASC'),
    query('SELECT * FROM colleges WHERE is_active = 1 ORDER BY display_order ASC, id ASC'),
    query("SELECT content_key, content_value FROM site_contents WHERE content_key != 'emailSettings'"),
    query(
      "SELECT * FROM blogs WHERE is_published = 1 AND submission_status = 'approved' ORDER BY is_featured DESC, display_order ASC, id DESC"
    ),
    getHeroPosts(),
  ]);

  const heroSlides = heroRows.map(formatHeroSlide);
  const tickerNotices = tickerRows.map(formatTickerNotice);
  const updateCards = updateRows.map(formatUpdateCard);
  const ddaNpcUpdates = updateCards.filter((u) => u.sectionType === 'dda_npc');
  const localMfgSpotlight = updateCards.filter((u) => u.sectionType === 'local_mfg');

  const allResearchPapers = sortResearchLatest(researchRows.map(formatResearchPaper));
  const researchPapersList = allResearchPapers.filter((r) => r.showInUpdates);
  const featuredResearch = allResearchPapers.filter((r) => r.isFeatured);

  const newsNotices = newsRows.map(formatNewsNotice);
  const jobs = jobRows.map(formatJob);
  const careerListings = jobs.filter((j) => j.showInSidebar);

  const studyMaterialsList = studyRows.map(formatStudyMaterial);
  const studyMaterialsContent = {};
  for (const item of studyMaterialsList) {
    studyMaterialsContent[item.slug] = item;
  }

  const colleges = collegeRows.map(formatCollege);
  const blogs = sortBlogsForListing(blogRows.map(formatPublicBlog));

  const siteContents = {};
  for (const row of siteContentRows) {
    siteContents[row.content_key] = parseJsonField(row.content_value, {});
  }

  res.json({
    success: true,
    data: {
      heroSlides,
      heroPosts,
      tickerNotices,
      ddaNpcUpdates,
      localMfgSpotlight,
      researchPapersList,
      featuredResearch,
      allResearchPapers,
      newsNotices,
      jobs,
      careerListings,
      studyMaterialsList,
      studyMaterialsContent,
      colleges,
      blogs,
      siteContents,
    },
  });
});

export const getDashboardStats = asyncHandler(async (_req, res) => {
  const tables = [
    ['newsCount', 'news_notices'],
    ['heroCount', 'hero_slides'],
    ['tickerCount', 'ticker_notices'],
    ['updatesCount', 'update_cards'],
    ['researchCount', 'research_papers'],
    ['jobsCount', 'jobs'],
    ['applicationsCount', 'job_applications'],
    ['studyCount', 'study_materials'],
    ['collegesCount', 'colleges'],
    ['inquiriesCount', 'inquiries'],
    ['usersCount', 'users'],
    ['mediaCount', 'media_files'],
    ['blogsCount', 'blogs'],
    ['newsCommentsCount', 'news_comments'],
    ['blogCommentsCount', 'blog_comments'],
    ['newsletterSubscribersCount', 'newsletter_subscribers'],
    ['newsletterCampaignsCount', 'newsletter_campaigns'],
  ];

  const results = await Promise.all(
    tables.map(async ([key, table]) => {
      const rows = await query(`SELECT COUNT(*) AS count FROM \`${table}\``);
      return [key, rows[0]?.count || 0];
    })
  );

  const unreadRows = await query(
    "SELECT COUNT(*) AS count FROM inquiries WHERE status = 'new'"
  );
  const pendingAppRows = await query(
    "SELECT COUNT(*) AS count FROM job_applications WHERE status = 'pending'"
  );
  const pendingPitchRows = await query(
    "SELECT COUNT(*) AS count FROM blogs WHERE submission_status = 'pending' AND submitter_email <> ''"
  );
  const siteContentRows = await query(
    "SELECT content_key, content_value FROM site_contents WHERE content_key != 'emailSettings'"
  );

  const siteContentMap = {};
  for (const row of siteContentRows) {
    siteContentMap[row.content_key] = parseJsonField(row.content_value, {});
  }

  const adBannersObj = normalizeAdBanners(siteContentMap.adBanners || {});
  const adSlots = Object.values(adBannersObj).flatMap((section) =>
    Object.values(section || {})
  );
  const activeAdsCount = adSlots.filter((slot) => slot.isActive && slot.imageUrl).length;
  const aboutMilestonesCount = Array.isArray(siteContentMap.about?.historicalMilestones)
    ? siteContentMap.about.historicalMilestones.length
    : 0;

  const [
    newsEngRows,
    blogEngRows,
    todayViewRows,
    todayNewsLikeRows,
    todayBlogLikeRows,
  ] = await Promise.all([
    query('SELECT COALESCE(SUM(views_count), 0) AS views, COALESCE(SUM(likes_count), 0) AS likes FROM news_notices'),
    query('SELECT COALESCE(SUM(views_count), 0) AS views, COALESCE(SUM(likes_count), 0) AS likes FROM blogs'),
    query('SELECT COALESCE(SUM(views_count), 0) AS views FROM post_views_daily WHERE view_date = CURDATE()'),
    query('SELECT COUNT(*) AS count FROM news_likes WHERE DATE(created_at) = CURDATE()'),
    query('SELECT COUNT(*) AS count FROM blog_likes WHERE DATE(created_at) = CURDATE()'),
  ]);

  const stats = Object.fromEntries(results);
  stats.heroCount = (await getHeroPosts()).length;
  stats.unreadInquiriesCount = unreadRows[0]?.count || 0;
  stats.pendingApplicationsCount = pendingAppRows[0]?.count || 0;
  stats.pendingPitchesCount = pendingPitchRows[0]?.count || 0;
  stats.siteSectionsCount = siteContentRows.length;
  stats.adBannersCount = adSlots.length;
  stats.activeAdsCount = activeAdsCount;
  stats.aboutMilestonesCount = aboutMilestonesCount;
  stats.smtpConfigured = isSmtpConfigured();

  stats.newsViewsCount = Number(newsEngRows[0]?.views || 0);
  stats.newsLikesCount = Number(newsEngRows[0]?.likes || 0);
  stats.blogViewsCount = Number(blogEngRows[0]?.views || 0);
  stats.blogLikesCount = Number(blogEngRows[0]?.likes || 0);
  stats.totalViews = stats.newsViewsCount + stats.blogViewsCount;
  stats.totalLikes = stats.newsLikesCount + stats.blogLikesCount;
  stats.todayViews = Number(todayViewRows[0]?.views || 0);
  stats.todayLikes = Number(todayNewsLikeRows[0]?.count || 0) + Number(todayBlogLikeRows[0]?.count || 0);

  res.json({ success: true, data: stats });
});

export const getEngagementAnalytics = asyncHandler(async (req, res) => {
  const periodParam = String(req.query.period || 'daily').toLowerCase();
  const period = ['daily', 'monthly', 'annual'].includes(periodParam) ? periodParam : 'daily';

  const now = new Date();
  const buckets = [];

  if (period === 'daily') {
    for (let i = 13; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const label = i === 0 ? 'Today' : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      buckets.push({ key, label });
    }
  } else if (period === 'monthly') {
    for (let i = 11; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      buckets.push({ key, label });
    }
  } else {
    for (let i = 4; i >= 0; i -= 1) {
      const yr = String(now.getFullYear() - i);
      buckets.push({ key: yr, label: yr });
    }
  }

  let viewRows = [];
  let newsLikeRows = [];
  let blogLikeRows = [];

  if (period === 'daily') {
    [viewRows, newsLikeRows, blogLikeRows] = await Promise.all([
      query(
        `SELECT DATE_FORMAT(view_date, '%Y-%m-%d') AS bucket, post_type, COALESCE(SUM(views_count), 0) AS total
         FROM post_views_daily
         WHERE view_date >= DATE_SUB(CURDATE(), INTERVAL 13 DAY)
         GROUP BY bucket, post_type`
      ),
      query(
        `SELECT DATE_FORMAT(created_at, '%Y-%m-%d') AS bucket, COUNT(*) AS total
         FROM news_likes
         WHERE DATE(created_at) >= DATE_SUB(CURDATE(), INTERVAL 13 DAY)
         GROUP BY bucket`
      ),
      query(
        `SELECT DATE_FORMAT(created_at, '%Y-%m-%d') AS bucket, COUNT(*) AS total
         FROM blog_likes
         WHERE DATE(created_at) >= DATE_SUB(CURDATE(), INTERVAL 13 DAY)
         GROUP BY bucket`
      ),
    ]);
  } else if (period === 'monthly') {
    [viewRows, newsLikeRows, blogLikeRows] = await Promise.all([
      query(
        `SELECT DATE_FORMAT(view_date, '%Y-%m') AS bucket, post_type, COALESCE(SUM(views_count), 0) AS total
         FROM post_views_daily
         WHERE view_date >= DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 11 MONTH), '%Y-%m-01')
         GROUP BY bucket, post_type`
      ),
      query(
        `SELECT DATE_FORMAT(created_at, '%Y-%m') AS bucket, COUNT(*) AS total
         FROM news_likes
         WHERE created_at >= DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 11 MONTH), '%Y-%m-01')
         GROUP BY bucket`
      ),
      query(
        `SELECT DATE_FORMAT(created_at, '%Y-%m') AS bucket, COUNT(*) AS total
         FROM blog_likes
         WHERE created_at >= DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 11 MONTH), '%Y-%m-01')
         GROUP BY bucket`
      ),
    ]);
  } else {
    [viewRows, newsLikeRows, blogLikeRows] = await Promise.all([
      query(
        `SELECT CAST(YEAR(view_date) AS CHAR) AS bucket, post_type, COALESCE(SUM(views_count), 0) AS total
         FROM post_views_daily
         WHERE YEAR(view_date) >= YEAR(CURDATE()) - 4
         GROUP BY bucket, post_type`
      ),
      query(
        `SELECT CAST(YEAR(created_at) AS CHAR) AS bucket, COUNT(*) AS total
         FROM news_likes
         WHERE YEAR(created_at) >= YEAR(CURDATE()) - 4
         GROUP BY bucket`
      ),
      query(
        `SELECT CAST(YEAR(created_at) AS CHAR) AS bucket, COUNT(*) AS total
         FROM blog_likes
         WHERE YEAR(created_at) >= YEAR(CURDATE()) - 4
         GROUP BY bucket`
      ),
    ]);
  }

  const mapByBucket = new Map(
    buckets.map((b) => [
      b.key,
      {
        key: b.key,
        label: b.label,
        newsViews: 0,
        blogViews: 0,
        views: 0,
        newsLikes: 0,
        blogLikes: 0,
        likes: 0,
      },
    ])
  );

  for (const row of viewRows) {
    const entry = mapByBucket.get(String(row.bucket));
    if (!entry) continue;
    const count = Number(row.total || 0);
    if (row.post_type === 'news') entry.newsViews += count;
    else if (row.post_type === 'blog') entry.blogViews += count;
    entry.views = entry.newsViews + entry.blogViews;
  }

  for (const row of newsLikeRows) {
    const entry = mapByBucket.get(String(row.bucket));
    if (!entry) continue;
    entry.newsLikes += Number(row.total || 0);
    entry.likes = entry.newsLikes + entry.blogLikes;
  }

  for (const row of blogLikeRows) {
    const entry = mapByBucket.get(String(row.bucket));
    if (!entry) continue;
    entry.blogLikes += Number(row.total || 0);
    entry.likes = entry.newsLikes + entry.blogLikes;
  }

  const series = Array.from(mapByBucket.values());
  const currentBucket = series[series.length - 1] || {
    newsViews: 0,
    blogViews: 0,
    views: 0,
    newsLikes: 0,
    blogLikes: 0,
    likes: 0,
  };

  const rangeTotals = series.reduce(
    (acc, item) => ({
      newsViews: acc.newsViews + item.newsViews,
      blogViews: acc.blogViews + item.blogViews,
      views: acc.views + item.views,
      newsLikes: acc.newsLikes + item.newsLikes,
      blogLikes: acc.blogLikes + item.blogLikes,
      likes: acc.likes + item.likes,
    }),
    { newsViews: 0, blogViews: 0, views: 0, newsLikes: 0, blogLikes: 0, likes: 0 }
  );

  const [newsAllRows, blogAllRows, newsTopRows, blogTopRows] = await Promise.all([
    query('SELECT COALESCE(SUM(views_count), 0) AS views, COALESCE(SUM(likes_count), 0) AS likes FROM news_notices'),
    query('SELECT COALESCE(SUM(views_count), 0) AS views, COALESCE(SUM(likes_count), 0) AS likes FROM blogs'),
    query(
      `SELECT id, title, category, views_count AS viewsCount, likes_count AS likesCount, publish_date AS date
       FROM news_notices
       WHERE is_active = 1
       ORDER BY (views_count + likes_count * 5) DESC, id DESC
       LIMIT 6`
    ),
    query(
      `SELECT id, title, slug, category, views_count AS viewsCount, likes_count AS likesCount, publish_date AS date
       FROM blogs
       WHERE is_published = 1 AND submission_status = 'approved'
       ORDER BY (views_count + likes_count * 5) DESC, id DESC
       LIMIT 6`
    ),
  ]);

  const topPosts = [
    ...newsTopRows.map((r) => ({
      ...r,
      type: 'news',
      typeLabel: 'News & Notice',
      viewsCount: Number(r.viewsCount || 0),
      likesCount: Number(r.likesCount || 0),
    })),
    ...blogTopRows.map((r) => ({
      ...r,
      type: 'blog',
      typeLabel: 'Blog',
      viewsCount: Number(r.viewsCount || 0),
      likesCount: Number(r.likesCount || 0),
    })),
  ]
    .sort((a, b) => b.viewsCount + b.likesCount * 5 - (a.viewsCount + a.likesCount * 5))
    .slice(0, 8);

  res.json({
    success: true,
    data: {
      period,
      series,
      currentBucket,
      rangeTotals,
      allTime: {
        newsViews: Number(newsAllRows[0]?.views || 0),
        newsLikes: Number(newsAllRows[0]?.likes || 0),
        blogViews: Number(blogAllRows[0]?.views || 0),
        blogLikes: Number(blogAllRows[0]?.likes || 0),
        views: Number(newsAllRows[0]?.views || 0) + Number(blogAllRows[0]?.views || 0),
        likes: Number(newsAllRows[0]?.likes || 0) + Number(blogAllRows[0]?.likes || 0),
      },
      topPosts,
    },
  });
});

