import { query } from '../config/db.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  parseJsonField,
  formatNewsNotice,
  formatTickerNotice,
  formatUpdateCard,
} from '../utils/parseJson.js';
import { getHeroPosts, validateHeroItems, saveHeroSelection } from '../utils/heroPosts.js';

function normalizeGalleryImages(value) {
  if (!Array.isArray(value)) return [];
  return value.map((item) => String(item || '').trim()).filter(Boolean);
}

function formatPublicNewsComment(row) {
  return {
    id: row.id,
    name: row.name,
    comment: row.comment,
    createdAt: row.created_at,
  };
}

async function syncNewsCommentCount(newsId) {
  await query(
    `UPDATE news_notices
     SET comments_count = (SELECT COUNT(*) FROM news_comments WHERE news_id = ? AND is_approved = 1)
     WHERE id = ?`,
    [newsId, newsId]
  );
}

// ================= NEWS & NOTICES =================
export const getNewsNotices = asyncHandler(async (req, res) => {
  const includeInactive = req.query.all === 'true';
  const rows = await query(
    `SELECT n.*,
       (SELECT COUNT(*) FROM news_comments c WHERE c.news_id = n.id AND c.is_approved = 1) AS approved_comments_count
     FROM news_notices n
     ${includeInactive ? '' : 'WHERE n.is_active = 1'}
     ORDER BY n.created_at DESC, n.id DESC`
  );
  res.json({ success: true, data: rows.map(formatNewsNotice) });
});

export const getNewsNoticeById = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(404).json({ success: false, message: 'News notice not found.' });
  }
  const existing = await query(
    'SELECT id FROM news_notices WHERE id = ? AND is_active = 1 LIMIT 1',
    [id]
  );
  if (!existing[0]) {
    return res.status(404).json({ success: false, message: 'News notice not found.' });
  }

  await query('UPDATE news_notices SET views_count = views_count + 1 WHERE id = ?', [id]);
  await query(
    `INSERT INTO post_views_daily (post_type, post_id, view_date, views_count)
     VALUES ('news', ?, CURDATE(), 1)
     ON DUPLICATE KEY UPDATE views_count = views_count + 1`,
    [id]
  );
  const rows = await query('SELECT * FROM news_notices WHERE id = ? LIMIT 1', [id]);
  const commentRows = await query(
    `SELECT id, name, comment, created_at
     FROM news_comments
     WHERE news_id = ? AND is_approved = 1
     ORDER BY created_at DESC, id DESC`,
    [id]
  );

  const visitorId = String(req.query.visitorId || '').trim().slice(0, 100);
  let liked = false;
  if (visitorId) {
    const likeRows = await query(
      'SELECT id FROM news_likes WHERE news_id = ? AND visitor_id = ? LIMIT 1',
      [id, visitorId]
    );
    liked = likeRows.length > 0;
  }

  const comments = commentRows.map(formatPublicNewsComment);
  const news = formatNewsNotice(rows[0]);
  return res.json({
    success: true,
    data: {
      ...news,
      viewsCount: Number(rows[0]?.views_count || 0),
      likesCount: Number(rows[0]?.likes_count || 0),
      liked,
      comments,
      commentsCount: comments.length,
    },
  });
});

export const toggleNewsLike = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const visitorId = String(req.body?.visitorId || '').trim();
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(404).json({ success: false, message: 'News notice not found.' });
  }
  if (!visitorId || visitorId.length > 100) {
    return res.status(400).json({ success: false, message: 'A valid visitor identifier is required.' });
  }

  const rows = await query(
    'SELECT id FROM news_notices WHERE id = ? AND is_active = 1 LIMIT 1',
    [id]
  );
  if (!rows[0]) {
    return res.status(404).json({ success: false, message: 'News notice not found.' });
  }

  const existing = await query(
    'SELECT id FROM news_likes WHERE news_id = ? AND visitor_id = ? LIMIT 1',
    [id, visitorId]
  );

  let liked;
  if (existing.length > 0) {
    await query('DELETE FROM news_likes WHERE id = ?', [existing[0].id]);
    liked = false;
  } else {
    await query('INSERT INTO news_likes (news_id, visitor_id) VALUES (?, ?)', [id, visitorId]);
    liked = true;
  }

  await query(
    'UPDATE news_notices SET likes_count = (SELECT COUNT(*) FROM news_likes WHERE news_id = ?) WHERE id = ?',
    [id, id]
  );
  const countRows = await query('SELECT likes_count FROM news_notices WHERE id = ? LIMIT 1', [id]);

  return res.json({
    success: true,
    data: {
      liked,
      likesCount: Number(countRows[0]?.likes_count || 0),
    },
  });
});

export const addNewsComment = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const name = String(req.body?.name || '').trim();
  const email = String(req.body?.email || '').trim().toLowerCase();
  const comment = String(req.body?.comment || '').trim();

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(404).json({ success: false, message: 'News notice not found.' });
  }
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

  const rows = await query(
    'SELECT id FROM news_notices WHERE id = ? AND is_active = 1 LIMIT 1',
    [id]
  );
  if (!rows[0]) {
    return res.status(404).json({ success: false, message: 'News notice not found.' });
  }

  const result = await query(
    'INSERT INTO news_comments (news_id, name, email, comment, is_approved) VALUES (?, ?, ?, ?, 1)',
    [id, name, email, comment]
  );
  const createdRows = await query(
    'SELECT id, name, comment, created_at FROM news_comments WHERE id = ? LIMIT 1',
    [result.insertId]
  );
  const countRows = await query(
    'SELECT COUNT(*) AS count FROM news_comments WHERE news_id = ? AND is_approved = 1',
    [id]
  );
  const commentsCount = Number(countRows[0]?.count || 0);
  await syncNewsCommentCount(id);

  return res.status(201).json({
    success: true,
    data: {
      comment: formatPublicNewsComment(createdRows[0]),
      commentsCount,
    },
  });
});

export const createNewsNotice = asyncHandler(async (req, res) => {
  const {
    refNo = 'NPT/NEWS/2026',
    title,
    category = 'Industry News',
    authority = 'Nepal Pharma Times Desk',
    date = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
    urgent = false,
    image = '',
    excerpt = '',
    fullContent = '',
    author = 'Health Desk Nepal',
    comments = 0,
    showOnHome = true,
    isActive = true,
    galleryImages,
  } = req.body;

  if (!title || !String(title).trim()) {
    return res.status(400).json({ success: false, message: 'Title is required.' });
  }

  const gallery = Array.isArray(galleryImages)
    ? normalizeGalleryImages(galleryImages)
    : String(image || '').trim()
      ? [String(image).trim()]
      : [];
  const coverImage = gallery[0] || '';

  const result = await query(
    `INSERT INTO news_notices
     (ref_no, title, category, authority, publish_date, urgent, image, gallery_images, excerpt, full_content, author, comments_count, show_on_home, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      refNo,
      String(title).trim(),
      String(category || 'Industry News').trim() || 'Industry News',
      authority,
      date,
      urgent ? 1 : 0,
      coverImage,
      JSON.stringify(gallery),
      excerpt,
      fullContent || excerpt,
      author,
      Number(comments) || 0,
      showOnHome ? 1 : 0,
      isActive ? 1 : 0,
    ]
  );

  const rows = await query('SELECT * FROM news_notices WHERE id = ?', [result.insertId]);
  return res.status(201).json({ success: true, data: formatNewsNotice(rows[0]) });
});

export const updateNewsNotice = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const existing = await query('SELECT * FROM news_notices WHERE id = ?', [id]);
  if (!existing[0]) {
    return res.status(404).json({ success: false, message: 'News notice not found.' });
  }
  const prev = existing[0];

  const {
    refNo = prev.ref_no,
    title = prev.title,
    category = prev.category,
    authority = prev.authority,
    date = prev.publish_date,
    urgent = Boolean(prev.urgent),
    image,
    excerpt = prev.excerpt,
    fullContent = prev.full_content,
    author = prev.author,
    comments = prev.comments_count,
    showOnHome = Boolean(prev.show_on_home),
    isActive = Boolean(prev.is_active),
    galleryImages,
  } = req.body;

  const prevGallery = normalizeGalleryImages(parseJsonField(prev.gallery_images, []));
  const prevFallbackGallery =
    prevGallery.length > 0 ? prevGallery : String(prev.image || '').trim() ? [String(prev.image).trim()] : [];

  let nextGallery;
  if (Array.isArray(galleryImages)) {
    nextGallery = normalizeGalleryImages(galleryImages);
  } else if (typeof image === 'string') {
    nextGallery = image.trim() ? [image.trim()] : [];
  } else {
    nextGallery = prevFallbackGallery;
  }
  const coverImage = nextGallery[0] || '';

  await query(
    `UPDATE news_notices SET
      ref_no = ?, title = ?, category = ?, authority = ?, publish_date = ?,
      urgent = ?, image = ?, gallery_images = ?, excerpt = ?, full_content = ?, author = ?,
      comments_count = ?, show_on_home = ?, is_active = ?
     WHERE id = ?`,
    [
      refNo,
      title,
      String(category || prev.category).trim() || prev.category,
      authority,
      date,
      urgent ? 1 : 0,
      coverImage,
      JSON.stringify(nextGallery),
      excerpt,
      fullContent,
      author,
      Number(comments) || 0,
      showOnHome ? 1 : 0,
      isActive ? 1 : 0,
      id,
    ]
  );

  const rows = await query('SELECT * FROM news_notices WHERE id = ?', [id]);
  return res.json({ success: true, data: formatNewsNotice(rows[0]) });
});

export const deleteNewsNotice = asyncHandler(async (req, res) => {
  await query('DELETE FROM news_notices WHERE id = ?', [req.params.id]);
  res.json({ success: true, message: 'News notice deleted.' });
});

// ================= HERO FEATURED POSTS =================
export const getHeroPostsHandler = asyncHandler(async (_req, res) => {
  const posts = await getHeroPosts();
  res.json({ success: true, data: posts });
});

export const updateHeroPostsHandler = asyncHandler(async (req, res) => {
  const validation = validateHeroItems(req.body);
  if (validation.error) {
    return res.status(400).json({ success: false, message: validation.error });
  }

  const result = await saveHeroSelection(validation.items);
  if (result.error) {
    return res.status(400).json({ success: false, message: result.error });
  }

  return res.json({ success: true, data: result.posts });
});

// ================= TICKER NOTICES =================
export const getTickerNotices = asyncHandler(async (req, res) => {
  const includeInactive = req.query.all === 'true';
  const rows = await query(
    `SELECT * FROM ticker_notices ${includeInactive ? '' : 'WHERE is_active = 1'} ORDER BY display_order ASC, id ASC`
  );
  res.json({ success: true, data: rows.map(formatTickerNotice) });
});

export const createTickerNotice = asyncHandler(async (req, res) => {
  const {
    badge = 'DDA Circular',
    badgeColor = 'bg-red-500',
    title,
    date = 'Today',
    category = 'DDA Directives',
    fullContent = '',
    displayOrder = 0,
    isActive = true,
  } = req.body;

  if (!title) {
    return res.status(400).json({ success: false, message: 'Ticker notice text is required.' });
  }

  const result = await query(
    `INSERT INTO ticker_notices
     (badge, badge_color, title, publish_date, category, full_content, display_order, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      badge,
      badgeColor,
      title,
      date,
      category,
      fullContent,
      Number(displayOrder) || 0,
      isActive ? 1 : 0,
    ]
  );

  const rows = await query('SELECT * FROM ticker_notices WHERE id = ?', [result.insertId]);
  return res.status(201).json({ success: true, data: formatTickerNotice(rows[0]) });
});

export const updateTickerNotice = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const existing = await query('SELECT * FROM ticker_notices WHERE id = ?', [id]);
  if (!existing[0]) {
    return res.status(404).json({ success: false, message: 'Ticker notice not found.' });
  }
  const prev = existing[0];

  const {
    badge = prev.badge,
    badgeColor = prev.badge_color,
    title = prev.title,
    date = prev.publish_date,
    category = prev.category,
    fullContent = prev.full_content,
    displayOrder = prev.display_order,
    isActive = Boolean(prev.is_active),
  } = req.body;

  await query(
    `UPDATE ticker_notices SET
      badge = ?, badge_color = ?, title = ?, publish_date = ?, category = ?,
      full_content = ?, display_order = ?, is_active = ?
     WHERE id = ?`,
    [
      badge,
      badgeColor,
      title,
      date,
      category,
      fullContent,
      Number(displayOrder) || 0,
      isActive ? 1 : 0,
      id,
    ]
  );

  const rows = await query('SELECT * FROM ticker_notices WHERE id = ?', [id]);
  return res.json({ success: true, data: formatTickerNotice(rows[0]) });
});

export const deleteTickerNotice = asyncHandler(async (req, res) => {
  await query('DELETE FROM ticker_notices WHERE id = ?', [req.params.id]);
  res.json({ success: true, message: 'Ticker notice deleted.' });
});

// ================= UPDATE CARDS (DDA/NPC & LOCAL MFG) =================
export const getUpdateCards = asyncHandler(async (req, res) => {
  const includeInactive = req.query.all === 'true';
  const rows = await query(
    `SELECT * FROM update_cards ${includeInactive ? '' : 'WHERE is_active = 1'} ORDER BY section_type ASC, display_order ASC, id ASC`
  );
  res.json({ success: true, data: rows.map(formatUpdateCard) });
});

export const createUpdateCard = asyncHandler(async (req, res) => {
  const {
    sectionType = 'dda_npc',
    title,
    description = '',
    fullContent = '',
    badge = 'DDA',
    icon = 'file-text',
    hasDot = false,
    image = '/images/news-price-cap.jpg',
    displayOrder = 0,
    isActive = true,
  } = req.body;

  if (!title) {
    return res.status(400).json({ success: false, message: 'Title is required.' });
  }

  const result = await query(
    `INSERT INTO update_cards
     (section_type, title, description, full_content, badge, icon, has_dot, image, display_order, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      sectionType,
      title,
      description,
      fullContent,
      badge,
      icon,
      hasDot ? 1 : 0,
      image,
      Number(displayOrder) || 0,
      isActive ? 1 : 0,
    ]
  );

  const rows = await query('SELECT * FROM update_cards WHERE id = ?', [result.insertId]);
  return res.status(201).json({ success: true, data: formatUpdateCard(rows[0]) });
});

export const updateUpdateCard = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const existing = await query('SELECT * FROM update_cards WHERE id = ?', [id]);
  if (!existing[0]) {
    return res.status(404).json({ success: false, message: 'Update card not found.' });
  }
  const prev = existing[0];

  const {
    sectionType = prev.section_type,
    title = prev.title,
    description = prev.description,
    fullContent = prev.full_content,
    badge = prev.badge,
    icon = prev.icon,
    hasDot = Boolean(prev.has_dot),
    image = prev.image,
    displayOrder = prev.display_order,
    isActive = Boolean(prev.is_active),
  } = req.body;

  await query(
    `UPDATE update_cards SET
      section_type = ?, title = ?, description = ?, full_content = ?, badge = ?,
      icon = ?, has_dot = ?, image = ?, display_order = ?, is_active = ?
     WHERE id = ?`,
    [
      sectionType,
      title,
      description,
      fullContent,
      badge,
      icon,
      hasDot ? 1 : 0,
      image,
      Number(displayOrder) || 0,
      isActive ? 1 : 0,
      id,
    ]
  );

  const rows = await query('SELECT * FROM update_cards WHERE id = ?', [id]);
  return res.json({ success: true, data: formatUpdateCard(rows[0]) });
});

export const deleteUpdateCard = asyncHandler(async (req, res) => {
  await query('DELETE FROM update_cards WHERE id = ?', [req.params.id]);
  res.json({ success: true, message: 'Update card deleted.' });
});

