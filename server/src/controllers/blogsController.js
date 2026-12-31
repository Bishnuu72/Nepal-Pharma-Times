import { query } from '../config/db.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { formatBlog, formatPublicBlog, sortBlogsForListing } from '../utils/parseJson.js';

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
  return value.map((item) => String(item || '').trim()).filter(Boolean);
}

function formatPublicComment(row) {
  return {
    id: row.id,
    name: row.name,
    comment: row.comment,
    createdAt: row.created_at,
  };
}

async function ensureUniqueSlug(baseSlug, excludeId = null) {
  let candidate = baseSlug || `blog-${Date.now()}`;
  let counter = 1;
  while (true) {
    const rows = excludeId
      ? await query('SELECT id FROM blogs WHERE slug = ? AND id != ? LIMIT 1', [candidate, excludeId])
      : await query('SELECT id FROM blogs WHERE slug = ? LIMIT 1', [candidate]);
    if (rows.length === 0) return candidate;
    counter += 1;
    candidate = `${baseSlug}-${counter}`;
  }
}

export const getBlogs = asyncHandler(async (req, res) => {
  const showAll = req.query.all === 'true';
  const excludePitches = req.query.excludePitches === 'true';
  let rows;
  if (showAll) {
    rows = excludePitches
      ? await query("SELECT * FROM blogs WHERE submitter_email = ''")
      : await query('SELECT * FROM blogs');
  } else {
    rows = await query(
      "SELECT * FROM blogs WHERE is_published = 1 AND submission_status = 'approved'"
    );
  }
  const sortBy = ['recent', 'popular', 'oldest'].includes(req.query.sort) ? req.query.sort : 'recent';
  const formatRow = showAll ? formatBlog : formatPublicBlog;
  res.json({ success: true, data: sortBlogsForListing(rows.map(formatRow), sortBy) });
});

export const getBlogBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const visitorId = String(req.query.visitorId || '').trim().slice(0, 100);
  const rows = await query(
    "SELECT * FROM blogs WHERE (slug = ? OR id = ?) AND is_published = 1 AND submission_status = 'approved' LIMIT 1",
    [slug, Number(slug) || 0]
  );
  if (!rows[0]) {
    return res.status(404).json({ success: false, message: 'Blog post not found.' });
  }

  const blogId = rows[0].id;
  await query('UPDATE blogs SET views_count = views_count + 1 WHERE id = ?', [blogId]);
  await query(
    `INSERT INTO post_views_daily (post_type, post_id, view_date, views_count)
     VALUES ('blog', ?, CURDATE(), 1)
     ON DUPLICATE KEY UPDATE views_count = views_count + 1`,
    [blogId]
  );
  const updated = await query('SELECT * FROM blogs WHERE id = ?', [blogId]);

  const commentRows = await query(
    `SELECT id, name, comment, created_at
     FROM blog_comments
     WHERE blog_id = ? AND is_approved = 1
     ORDER BY created_at DESC, id DESC`,
    [blogId]
  );

  let liked = false;
  if (visitorId) {
    const likeRows = await query(
      'SELECT id FROM blog_likes WHERE blog_id = ? AND visitor_id = ? LIMIT 1',
      [blogId, visitorId]
    );
    liked = likeRows.length > 0;
  }

  return res.json({
    success: true,
    data: {
      ...formatPublicBlog(updated[0]),
      liked,
      comments: commentRows.map(formatPublicComment),
      commentsCount: commentRows.length,
    },
  });
});

export const toggleBlogLike = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const visitorId = String(req.body?.visitorId || '').trim();
  if (!visitorId || visitorId.length > 100) {
    return res.status(400).json({ success: false, message: 'A valid visitor identifier is required.' });
  }

  const rows = await query('SELECT id FROM blogs WHERE slug = ? OR id = ? LIMIT 1', [slug, Number(slug) || 0]);
  if (!rows[0]) {
    return res.status(404).json({ success: false, message: 'Blog post not found.' });
  }
  const blogId = rows[0].id;

  const existing = await query(
    'SELECT id FROM blog_likes WHERE blog_id = ? AND visitor_id = ? LIMIT 1',
    [blogId, visitorId]
  );

  let liked;
  if (existing.length > 0) {
    await query('DELETE FROM blog_likes WHERE id = ?', [existing[0].id]);
    liked = false;
  } else {
    await query('INSERT INTO blog_likes (blog_id, visitor_id) VALUES (?, ?)', [blogId, visitorId]);
    liked = true;
  }

  await query(
    'UPDATE blogs SET likes_count = (SELECT COUNT(*) FROM blog_likes WHERE blog_id = ?) WHERE id = ?',
    [blogId, blogId]
  );
  const countRows = await query('SELECT likes_count FROM blogs WHERE id = ? LIMIT 1', [blogId]);

  return res.json({
    success: true,
    data: {
      liked,
      likesCount: Number(countRows[0]?.likes_count || 0),
    },
  });
});

export const addBlogComment = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const name = String(req.body?.name || '').trim();
  const email = String(req.body?.email || '').trim().toLowerCase();
  const comment = String(req.body?.comment || '').trim();

  if (!name) {
    return res.status(400).json({ success: false, message: 'Please enter your name.' });
  }
  if (name.length > 150) {
    return res.status(400).json({ success: false, message: 'Name must be 150 characters or fewer.' });
  }
  if (!email || email.length > 190 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
  }
  if (comment.length < 2) {
    return res.status(400).json({ success: false, message: 'Comment must be at least 2 characters.' });
  }
  if (comment.length > 2000) {
    return res.status(400).json({ success: false, message: 'Comment must be 2000 characters or fewer.' });
  }

  const rows = await query('SELECT id FROM blogs WHERE slug = ? OR id = ? LIMIT 1', [slug, Number(slug) || 0]);
  if (!rows[0]) {
    return res.status(404).json({ success: false, message: 'Blog post not found.' });
  }
  const blogId = rows[0].id;

  const result = await query(
    'INSERT INTO blog_comments (blog_id, name, email, comment, is_approved) VALUES (?, ?, ?, ?, 1)',
    [blogId, name, email, comment]
  );
  const createdRows = await query(
    'SELECT id, name, comment, created_at FROM blog_comments WHERE id = ? LIMIT 1',
    [result.insertId]
  );
  const countRows = await query(
    'SELECT COUNT(*) AS count FROM blog_comments WHERE blog_id = ? AND is_approved = 1',
    [blogId]
  );

  return res.status(201).json({
    success: true,
    data: {
      comment: formatPublicComment(createdRows[0]),
      commentsCount: Number(countRows[0]?.count || 0),
    },
  });
});

export const createBlog = asyncHandler(async (req, res) => {
  const {
    title,
    slug,
    category = 'Industry Insights',
    author = 'Editorial Desk',
    authorRole = 'Pharmaceutical Journalist',
    date = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
    readTime = '5 min read',
    coverImage = '',
    excerpt = '',
    content = '',
    tags = [],
    galleryImages = [],
    isFeatured = false,
    isPublished = true,
    displayOrder = 0,
  } = req.body;

  if (!title || !content) {
    return res.status(400).json({ success: false, message: 'Blog title and content are required.' });
  }

  const finalSlug = await ensureUniqueSlug(slugify(slug || title));
  const result = await query(
    `INSERT INTO blogs
     (title, slug, category, author, author_role, publish_date, read_time, cover_image, excerpt, content, tags, gallery_images, is_featured, is_published, display_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      title,
      finalSlug,
      category,
      author,
      authorRole,
      date,
      readTime,
      coverImage,
      excerpt || content.slice(0, 180),
      content,
      JSON.stringify(Array.isArray(tags) ? tags : []),
      JSON.stringify(normalizeGalleryImages(galleryImages)),
      isFeatured ? 1 : 0,
      isPublished ? 1 : 0,
      Number(displayOrder) || 0,
    ]
  );

  const rows = await query('SELECT * FROM blogs WHERE id = ?', [result.insertId]);
  return res.status(201).json({ success: true, data: formatBlog(rows[0]) });
});

export const updateBlog = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const existing = await query('SELECT * FROM blogs WHERE id = ?', [id]);
  if (!existing[0]) {
    return res.status(404).json({ success: false, message: 'Blog post not found.' });
  }

  const prev = existing[0];
  const {
    title = prev.title,
    slug = prev.slug,
    category = prev.category,
    author = prev.author,
    authorRole = prev.author_role,
    date = prev.publish_date,
    readTime = prev.read_time,
    coverImage = prev.cover_image,
    excerpt = prev.excerpt,
    content = prev.content,
    tags,
    galleryImages,
    isFeatured = Boolean(prev.is_featured),
    isPublished = Boolean(prev.is_published),
    displayOrder = prev.display_order,
  } = req.body;

  const finalSlug = await ensureUniqueSlug(slugify(slug || title), id);
  const nextTags = Array.isArray(tags) ? JSON.stringify(tags) : prev.tags;
  const nextGallery = Array.isArray(galleryImages)
    ? JSON.stringify(normalizeGalleryImages(galleryImages))
    : prev.gallery_images;

  await query(
    `UPDATE blogs SET
      title = ?, slug = ?, category = ?, author = ?, author_role = ?,
      publish_date = ?, read_time = ?, cover_image = ?, excerpt = ?, content = ?,
      tags = ?, gallery_images = ?, is_featured = ?, is_published = ?, display_order = ?
     WHERE id = ?`,
    [
      title,
      finalSlug,
      category,
      author,
      authorRole,
      date,
      readTime,
      coverImage,
      excerpt,
      content,
      nextTags,
      nextGallery,
      isFeatured ? 1 : 0,
      isPublished ? 1 : 0,
      Number(displayOrder) || 0,
      id,
    ]
  );

  const rows = await query('SELECT * FROM blogs WHERE id = ?', [id]);
  return res.json({ success: true, data: formatBlog(rows[0]) });
});

export const deleteBlog = asyncHandler(async (req, res) => {
  await query('DELETE FROM blogs WHERE id = ?', [req.params.id]);
  res.json({ success: true, message: 'Blog post deleted.' });
});
