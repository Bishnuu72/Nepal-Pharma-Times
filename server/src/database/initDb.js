import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { query } from '../config/db.js';
import {
  seedHeroSlides,
  seedTickerNotices,
  seedUpdateCards,
  seedResearchPapers,
  seedNewsNotices,
  seedJobs,
  seedStudyMaterials,
  seedColleges,
  seedSiteContents,
  seedBlogs,
} from './seedData.js';
import { parseJsonField } from '../utils/parseJson.js';
import { buildAdBannersFromLegacy, createDefaultAdBanners } from '../utils/adBanners.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function ensureDatabaseAndTables() {
  try {
    const adminConnection = await mysql.createConnection({
      host: env.db.host,
      port: env.db.port,
      user: env.db.user,
      password: env.db.password,
    });

    try {
      await adminConnection.query(
        `CREATE DATABASE IF NOT EXISTS \`${env.db.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
      );
    } finally {
      await adminConnection.end();
    }
  } catch (err) {
    // On cPanel / shared MySQL hosting (e.g. Nest Nepal), DB users often lack global
    // CREATE DATABASE privileges because the database is pre-created via cPanel UI.
    const permissionErrors = new Set([
      'ER_DBACCESS_DENIED_ERROR',
      'ER_ACCESS_DENIED_ERROR',
      'ER_CANT_CREATE_DB',
    ]);
    if (permissionErrors.has(err.code) || err.errno === 1044 || err.errno === 1045) {
      console.log(
        `Skipping CREATE DATABASE (using pre-created database "${env.db.database}").`
      );
    } else {
      throw err;
    }
  }

  const schemaPath = path.join(__dirname, 'schema.sql');
  const schemaSql = await fs.readFile(schemaPath, 'utf8');
  const cleanedSql = schemaSql
    .split('\n')
    .filter((line) => !line.trim().startsWith('--'))
    .join('\n');
  const statements = cleanedSql
    .split(/;\s*\n|;\s*$/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  for (const stmt of statements) {
    await query(stmt);
  }
}

async function countRows(tableName) {
  const rows = await query(`SELECT COUNT(*) AS count FROM \`${tableName}\``);
  return rows[0]?.count || 0;
}

async function migrateSchema() {
  const adminTokenVersionColumns = await query("SHOW COLUMNS FROM admins LIKE 'token_version'");
  if (adminTokenVersionColumns.length === 0) {
    await query(
      'ALTER TABLE admins ADD COLUMN token_version INT NOT NULL DEFAULT 0 AFTER password_hash'
    );
  }
  const blogColumns = await query("SHOW COLUMNS FROM blogs LIKE 'gallery_images'");
  if (blogColumns.length === 0) {
    await query('ALTER TABLE blogs ADD COLUMN gallery_images JSON NULL AFTER tags');
  }
  const likesColumns = await query("SHOW COLUMNS FROM blogs LIKE 'likes_count'");
  if (likesColumns.length === 0) {
    await query('ALTER TABLE blogs ADD COLUMN likes_count INT NOT NULL DEFAULT 0 AFTER views_count');
  }
  const submissionStatusColumns = await query("SHOW COLUMNS FROM blogs LIKE 'submission_status'");
  if (submissionStatusColumns.length === 0) {
    await query(
      "ALTER TABLE blogs ADD COLUMN submission_status VARCHAR(20) NOT NULL DEFAULT 'approved' AFTER is_published"
    );
  }
  const submitterEmailColumns = await query("SHOW COLUMNS FROM blogs LIKE 'submitter_email'");
  if (submitterEmailColumns.length === 0) {
    await query(
      "ALTER TABLE blogs ADD COLUMN submitter_email VARCHAR(190) NOT NULL DEFAULT '' AFTER submission_status"
    );
  }
  const newsGalleryColumns = await query("SHOW COLUMNS FROM news_notices LIKE 'gallery_images'");
  if (newsGalleryColumns.length === 0) {
    await query('ALTER TABLE news_notices ADD COLUMN gallery_images JSON NULL AFTER image');
  }
  const newsViewsColumns = await query("SHOW COLUMNS FROM news_notices LIKE 'views_count'");
  if (newsViewsColumns.length === 0) {
    await query(
      'ALTER TABLE news_notices ADD COLUMN views_count INT NOT NULL DEFAULT 0 AFTER comments_count'
    );
  }
  const newsLikesColumns = await query("SHOW COLUMNS FROM news_notices LIKE 'likes_count'");
  if (newsLikesColumns.length === 0) {
    await query(
      'ALTER TABLE news_notices ADD COLUMN likes_count INT NOT NULL DEFAULT 0 AFTER views_count'
    );
  }
  const resumeFileColumns = await query("SHOW COLUMNS FROM job_applications LIKE 'resume_file_name'");
  if (resumeFileColumns.length === 0) {
    await query(
      "ALTER TABLE job_applications ADD COLUMN resume_file_name VARCHAR(255) NOT NULL DEFAULT '' AFTER cover_note"
    );
  }
  const resumeOriginalColumns = await query(
    "SHOW COLUMNS FROM job_applications LIKE 'resume_original_name'"
  );
  if (resumeOriginalColumns.length === 0) {
    await query(
      "ALTER TABLE job_applications ADD COLUMN resume_original_name VARCHAR(255) NOT NULL DEFAULT '' AFTER resume_file_name"
    );
  }
  const researchPdfUrlColumns = await query("SHOW COLUMNS FROM research_papers LIKE 'pdf_url'");
  if (researchPdfUrlColumns.length === 0) {
    await query(
      "ALTER TABLE research_papers ADD COLUMN pdf_url VARCHAR(500) NOT NULL DEFAULT '' AFTER image"
    );
  }
  const researchPdfNameColumns = await query("SHOW COLUMNS FROM research_papers LIKE 'pdf_name'");
  if (researchPdfNameColumns.length === 0) {
    await query(
      "ALTER TABLE research_papers ADD COLUMN pdf_name VARCHAR(255) NOT NULL DEFAULT '' AFTER pdf_url"
    );
  }
  const researchPdfSizeColumns = await query("SHOW COLUMNS FROM research_papers LIKE 'pdf_size'");
  if (researchPdfSizeColumns.length === 0) {
    await query(
      "ALTER TABLE research_papers ADD COLUMN pdf_size VARCHAR(60) NOT NULL DEFAULT '' AFTER pdf_name"
    );
  }

  // Backfill daily view buckets from existing cumulative view counts if empty
  if ((await countRows('post_views_daily')) === 0) {
    await query(
      `INSERT IGNORE INTO post_views_daily (post_type, post_id, view_date, views_count)
       SELECT 'news', id, DATE(created_at), views_count
       FROM news_notices
       WHERE views_count > 0`
    );
    await query(
      `INSERT IGNORE INTO post_views_daily (post_type, post_id, view_date, views_count)
       SELECT 'blog', id, DATE(created_at), views_count
       FROM blogs
       WHERE views_count > 0`
    );
  }
}

export async function initializeDatabase() {
  await ensureDatabaseAndTables();
  await migrateSchema();

  // Seed default admin if none exists
  if ((await countRows('admins')) === 0) {
    const hash = await bcrypt.hash(env.adminSeed.password, 10);
    await query(
      'INSERT INTO admins (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [env.adminSeed.name, env.adminSeed.email, hash, 'super_admin']
    );
  }

  // Seed hero_slides
  if ((await countRows('hero_slides')) === 0) {
    for (const item of seedHeroSlides) {
      await query(
        `INSERT INTO hero_slides
         (badge, badge_color, title, subtitle, details, image, author, publish_date, comments_label, link, display_order, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          item.badge,
          item.badge_color,
          item.title,
          item.subtitle,
          item.details,
          item.image,
          item.author,
          item.publish_date,
          item.comments_label,
          item.link,
          item.display_order,
          item.is_active,
        ]
      );
    }
  }

  // Seed ticker_notices
  if ((await countRows('ticker_notices')) === 0) {
    for (const item of seedTickerNotices) {
      await query(
        `INSERT INTO ticker_notices
         (badge, badge_color, title, publish_date, category, full_content, display_order, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          item.badge,
          item.badge_color,
          item.title,
          item.publish_date,
          item.category,
          item.full_content,
          item.display_order,
          item.is_active,
        ]
      );
    }
  }

  // Seed update_cards
  if ((await countRows('update_cards')) === 0) {
    for (const item of seedUpdateCards) {
      await query(
        `INSERT INTO update_cards
         (section_type, title, description, full_content, badge, icon, has_dot, image, display_order, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          item.section_type,
          item.title,
          item.description,
          item.full_content,
          item.badge,
          item.icon,
          item.has_dot,
          item.image,
          item.display_order,
          item.is_active,
        ]
      );
    }
  }

  // Seed research_papers
  if ((await countRows('research_papers')) === 0) {
    for (const item of seedResearchPapers) {
      await query(
        `INSERT INTO research_papers
         (title, author, journal, publish_date, doi, summary, content, category, icon_type, theme_color, read_time, image, is_featured, show_in_updates, display_order, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          item.title,
          item.author,
          item.journal,
          item.publish_date,
          item.doi,
          item.summary,
          item.content,
          item.category,
          item.icon_type,
          item.theme_color,
          item.read_time,
          item.image,
          item.is_featured,
          item.show_in_updates,
          item.display_order,
          item.is_active,
        ]
      );
    }
  }

  // Seed news_notices
  if ((await countRows('news_notices')) === 0) {
    for (const item of seedNewsNotices) {
      await query(
        `INSERT INTO news_notices
         (ref_no, title, category, authority, publish_date, urgent, image, excerpt, full_content, author, comments_count, show_on_home, display_order, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          item.ref_no,
          item.title,
          item.category,
          item.authority,
          item.publish_date,
          item.urgent,
          item.image,
          item.excerpt,
          item.full_content,
          item.author,
          item.comments_count,
          item.show_on_home,
          item.display_order,
          item.is_active,
        ]
      );
    }
  }

  // Seed jobs
  if ((await countRows('jobs')) === 0) {
    for (const item of seedJobs) {
      await query(
        `INSERT INTO jobs
         (title, company, department, location, job_type, salary, experience, qualification, deadline, openings, description, responsibilities, requirements, show_in_sidebar, display_order, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          item.title,
          item.company,
          item.department,
          item.location,
          item.job_type,
          item.salary,
          item.experience,
          item.qualification,
          item.deadline,
          item.openings,
          item.description,
          JSON.stringify(item.responsibilities),
          JSON.stringify(item.requirements),
          item.show_in_sidebar,
          item.display_order,
          item.is_active,
        ]
      );
    }
  }

  // Seed study_materials
  if ((await countRows('study_materials')) === 0) {
    for (const item of seedStudyMaterials) {
      await query(
        `INSERT INTO study_materials
         (slug, tab_label, tab_sub, title, subtitle, badge, overview, sections, downloads, display_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          item.slug,
          item.tab_label,
          item.tab_sub,
          item.title,
          item.subtitle,
          item.badge,
          item.overview,
          JSON.stringify(item.sections),
          JSON.stringify(item.downloads),
          item.display_order,
        ]
      );
    }
  }

  // Seed colleges
  if ((await countRows('colleges')) === 0) {
    for (const item of seedColleges) {
      await query(
        `INSERT INTO colleges
         (name, university, college_type, location, established, degrees, intake_seats, recognition, highlights, display_order, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          item.name,
          item.university,
          item.college_type,
          item.location,
          item.established,
          JSON.stringify(item.degrees),
          item.intake_seats,
          item.recognition,
          item.highlights,
          item.display_order,
          item.is_active,
        ]
      );
    }
  }

  // Seed blogs
  if ((await countRows('blogs')) === 0) {
    for (const item of seedBlogs) {
      await query(
        `INSERT INTO blogs
          (title, slug, category, author, author_role, publish_date, read_time, cover_image, excerpt, content, tags, gallery_images, is_featured, is_published, display_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          item.title,
          item.slug,
          item.category,
          item.author,
          item.author_role,
          item.publish_date,
          item.read_time,
          item.cover_image,
          item.excerpt,
          item.content,
          JSON.stringify(item.tags || []),
          JSON.stringify(item.gallery_images || []),
          item.is_featured,
          item.is_published,
          item.display_order,
        ]
      );
    }
  }

  const adBannerRows = await query(
    "SELECT content_key, content_value FROM site_contents WHERE content_key IN ('adBanners', 'ads', 'newsAds')"
  );
  if (!adBannerRows.some((row) => row.content_key === 'adBanners')) {
    const stored = Object.fromEntries(
      adBannerRows.map((row) => [row.content_key, parseJsonField(row.content_value, {})])
    );
    const hasLegacy = adBannerRows.some(
      (row) => row.content_key === 'ads' || row.content_key === 'newsAds'
    );
    const initialAdBanners = hasLegacy
      ? buildAdBannersFromLegacy(stored.ads, stored.newsAds)
      : createDefaultAdBanners();
    await query(
      'INSERT INTO site_contents (content_key, content_value) VALUES (?, ?)',
      ['adBanners', JSON.stringify(initialAdBanners)]
    );
  }

  // Seed site_contents keys individually if missing
  for (const [key, value] of Object.entries(seedSiteContents)) {
    const existing = await query('SELECT content_key FROM site_contents WHERE content_key = ?', [key]);
    if (existing.length === 0) {
      await query(
        'INSERT INTO site_contents (content_key, content_value) VALUES (?, ?)',
        [key, JSON.stringify(value)]
      );
    }
  }
}

// Allow running directly via `npm run db:init`
if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  initializeDatabase()
    .then(() => {
      console.log(`Database "${env.db.database}" initialized and seeded successfully.`);
      process.exit(0);
    })
    .catch((err) => {
      console.error('Failed to initialize database:', err.message);
      process.exit(1);
    });
}

