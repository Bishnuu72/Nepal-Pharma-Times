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

  const stats = Object.fromEntries(results);
  stats.heroCount = (await getHeroPosts()).length;
  stats.unreadInquiriesCount = unreadRows[0]?.count || 0;
  stats.pendingApplicationsCount = pendingAppRows[0]?.count || 0;
  stats.pendingPitchesCount = pendingPitchRows[0]?.count || 0;

  res.json({ success: true, data: stats });
});

