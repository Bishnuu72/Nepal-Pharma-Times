import { query } from '../config/db.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { formatBlog } from '../utils/parseJson.js';

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function normalizeGalleryImages(value) {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => String(item || '').trim())
    .filter(Boolean)
    .slice(0, 20);
}

function plainTextFromHtml(value = '') {
  return String(value || '')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function ensureUniqueSlug(baseSlug) {
  let candidate = baseSlug || `guest-story-${Date.now()}`;
  let counter = 1;
  while (true) {
    const rows = await query('SELECT id FROM blogs WHERE slug = ? LIMIT 1', [candidate]);
    if (rows.length === 0) return candidate;
    counter += 1;
    candidate = `${baseSlug}-${counter}`;
  }
}

export const createBlogPitch = asyncHandler(async (req, res) => {
  const title = String(req.body?.title || '').trim();
  const author = String(req.body?.author || '').trim();
  const authorRole = String(req.body?.authorRole || '').trim() || 'Guest Contributor';
  const email = String(req.body?.email || '').trim().toLowerCase();
  const excerpt = String(req.body?.excerpt || '').trim();
  const content = String(req.body?.content || '').trim();
  const coverImage = String(req.body?.coverImage || '').trim();
  const readTime = String(req.body?.readTime || '').trim();
  const tags = Array.isArray(req.body?.tags)
    ? Array.from(
        new Set(
          req.body.tags
            .map((tag) => String(tag || '').trim())
            .filter(Boolean)
        )
      ).slice(0, 20)
    : [];
  const galleryImages = normalizeGalleryImages(req.body?.galleryImages);

  if (!title) {
    return res.status(400).json({ success: false, message: 'A story headline is required.' });
  }
  if (title.length > 300) {
    return res.status(400).json({ success: false, message: 'Headline must be 300 characters or fewer.' });
  }
  if (!author) {
    return res.status(400).json({ success: false, message: 'Author name is required.' });
  }
  if (author.length > 150) {
    return res.status(400).json({ success: false, message: 'Author name must be 150 characters or fewer.' });
  }
  if (authorRole.length > 150) {
    return res.status(400).json({ success: false, message: 'Author role must be 150 characters or fewer.' });
  }
  if (!email || email.length > 190 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
  }
  if (excerpt.length > 1000) {
    return res.status(400).json({ success: false, message: 'Summary must be 1000 characters or fewer.' });
  }
  if (coverImage.length > 500) {
    return res.status(400).json({ success: false, message: 'Cover image URL is too long.' });
  }
  if (readTime.length > 50) {
    return res.status(400).json({ success: false, message: 'Read time must be 50 characters or fewer.' });
  }

  const plainContent = plainTextFromHtml(content);
  const hasBodyContent = Boolean(plainContent) || /<img\b/i.test(content);
  if (!hasBodyContent) {
    return res.status(400).json({ success: false, message: 'Story content is required.' });
  }
  if (content.length > 300000) {
    return res.status(400).json({ success: false, message: 'Story content is too long.' });
  }

  const words = plainContent ? plainContent.split(/\s+/).filter(Boolean).length : 0;
  const finalReadTime =
    readTime || `${Math.max(1, Math.ceil(words / 200))} min read`;
  const finalExcerpt = excerpt || plainContent.slice(0, 180);
  const finalSlug = await ensureUniqueSlug(slugify(title));
  const publishDate = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const result = await query(
    `INSERT INTO blogs
     (title, slug, category, author, author_role, publish_date, read_time, cover_image, excerpt, content, tags, gallery_images, is_featured, is_published, display_order, submission_status, submitter_email)
     VALUES (?, ?, 'Guest Perspectives', ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0, 'pending', ?)`,
    [
      title,
      finalSlug,
      author,
      authorRole,
      publishDate,
      finalReadTime,
      coverImage,
      finalExcerpt,
      content,
      JSON.stringify(tags),
      JSON.stringify(galleryImages),
      email,
    ]
  );

  return res.status(201).json({
    success: true,
    message: 'Your story pitch has been submitted to the editorial desk for review.',
    data: {
      id: result.insertId,
      slug: finalSlug,
      title,
      submissionStatus: 'pending',
    },
  });
});

export const getBlogPitches = asyncHandler(async (_req, res) => {
  const rows = await query(
    `SELECT * FROM blogs
     WHERE submitter_email <> ''
     ORDER BY FIELD(submission_status, 'pending', 'rejected', 'approved'), created_at DESC, id DESC`
  );
  return res.json({ success: true, data: rows.map(formatBlog) });
});

export const updateBlogPitchStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const status = String(req.body?.status || '').trim().toLowerCase();
  if (!['pending', 'approved', 'rejected'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid review status.' });
  }

  const existing = await query(
    "SELECT id FROM blogs WHERE id = ? AND submitter_email <> '' LIMIT 1",
    [id]
  );
  if (!existing[0]) {
    return res.status(404).json({ success: false, message: 'Story pitch not found.' });
  }

  const shouldPublish = status === 'approved' ? 1 : 0;
  await query(
    `UPDATE blogs
     SET submission_status = ?, is_published = ?,
         is_featured = CASE WHEN ? = 1 THEN is_featured ELSE 0 END
     WHERE id = ?`,
    [status, shouldPublish, shouldPublish, id]
  );

  const rows = await query('SELECT * FROM blogs WHERE id = ? LIMIT 1', [id]);
  const message =
    status === 'approved'
      ? 'Story pitch approved and published.'
      : status === 'rejected'
        ? 'Story pitch rejected and kept unpublished.'
        : 'Story pitch moved back to pending review.';

  return res.json({ success: true, message, data: formatBlog(rows[0]) });
});
