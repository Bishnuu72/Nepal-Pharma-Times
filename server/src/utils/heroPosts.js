import { query } from '../config/db.js';
import { parseJsonField, formatNewsNotice, formatPublicBlog } from './parseJson.js';

export const HERO_CONTENT_KEY = 'heroPosts';
export const MAX_HERO_POSTS = 3;

function normalizeStoredItems(value) {
  const payload = parseJsonField(value, null);
  const rawItems = Array.isArray(payload) ? payload : Array.isArray(payload?.items) ? payload.items : [];
  const seen = new Set();
  const items = [];

  for (const entry of rawItems) {
    if (!entry || typeof entry !== 'object') continue;
    const type = entry.type === 'blog' ? 'blog' : entry.type === 'news' ? 'news' : '';
    const id = Number(entry.id);
    if (!type || !Number.isInteger(id) || id <= 0) continue;
    const key = `${type}:${id}`;
    if (seen.has(key)) continue;
    seen.add(key);
    items.push({ type, id });
    if (items.length >= MAX_HERO_POSTS) break;
  }

  return items;
}

export function validateHeroItems(input) {
  const rawItems = Array.isArray(input) ? input : Array.isArray(input?.items) ? input.items : null;
  if (!rawItems) {
    return { error: 'Hero selection must include an items array.' };
  }
  if (rawItems.length === 0) {
    return { error: 'Choose at least one post for the hero section.' };
  }
  if (rawItems.length > MAX_HERO_POSTS) {
    return { error: `You can feature up to ${MAX_HERO_POSTS} posts in the hero section.` };
  }

  const seen = new Set();
  const items = [];
  for (const entry of rawItems) {
    const type = entry?.type === 'blog' ? 'blog' : entry?.type === 'news' ? 'news' : '';
    const id = Number(entry?.id);
    if (!type || !Number.isInteger(id) || id <= 0) {
      return { error: 'Each hero post must be a valid news or blog selection.' };
    }
    const key = `${type}:${id}`;
    if (seen.has(key)) {
      return { error: 'Each story can only be selected once in the hero section.' };
    }
    seen.add(key);
    items.push({ type, id });
  }

  return { items };
}

function formatHeroPost(type, item) {
  if (type === 'news') {
    return {
      ...item,
      id: item.id,
      sourceType: 'news',
      sourceId: item.id,
      contentType: 'news',
      badge: item.category || 'News & Notice',
      excerpt: item.excerpt || '',
      image: item.image || '',
      author: item.author || item.authority || 'NPT Desk',
      date: item.date || '',
      commentsLabel: `${item.commentsCount ?? item.comments ?? 0} comments`,
      slug: '',
    };
  }

  return {
    ...item,
    id: item.id,
    sourceType: 'blog',
    sourceId: item.id,
    contentType: 'blog',
    badge: item.category || 'Blog',
    excerpt: item.excerpt || '',
    image: item.coverImage || item.image || '',
    coverImage: item.coverImage || item.image || '',
    author: item.author || 'Editorial Desk',
    date: item.date || '',
    commentsLabel: item.readTime || 'Blog',
    slug: item.slug || '',
  };
}

async function resolveHeroItems(items) {
  if (!items.length) return [];

  const newsIds = items.filter((item) => item.type === 'news').map((item) => item.id);
  const blogIds = items.filter((item) => item.type === 'blog').map((item) => item.id);

  const [newsRows, blogRows] = await Promise.all([
    newsIds.length
      ? query(
          `SELECT n.*,
             (SELECT COUNT(*) FROM news_comments c WHERE c.news_id = n.id AND c.is_approved = 1) AS approved_comments_count
           FROM news_notices n
           WHERE n.is_active = 1 AND n.id IN (${newsIds.map(() => '?').join(', ')})`,
          newsIds
        )
      : [],
    blogIds.length
      ? query(
          `SELECT * FROM blogs
           WHERE is_published = 1 AND submission_status = 'approved'
             AND id IN (${blogIds.map(() => '?').join(', ')})`,
          blogIds
        )
      : [],
  ]);

  const newsById = new Map(newsRows.map((row) => [Number(row.id), formatNewsNotice(row)]));
  const blogById = new Map(blogRows.map((row) => [Number(row.id), formatPublicBlog(row)]));

  return items
    .map((entry) => {
      const item = entry.type === 'news' ? newsById.get(entry.id) : blogById.get(entry.id);
      return item ? formatHeroPost(entry.type, item) : null;
    })
    .filter(Boolean);
}

function getBlogTimestamp(blog) {
  const time = new Date(blog?.date || 0).getTime();
  return Number.isNaN(time) ? 0 : time;
}

async function getFallbackHeroPosts() {
  const [newsRows, blogRows] = await Promise.all([
    query(
      `SELECT n.*,
         (SELECT COUNT(*) FROM news_comments c WHERE c.news_id = n.id AND c.is_approved = 1) AS approved_comments_count
       FROM news_notices n
       WHERE n.is_active = 1
       ORDER BY n.created_at DESC, n.id DESC
       LIMIT 4`
    ),
    query(
      `SELECT * FROM blogs
       WHERE is_published = 1 AND submission_status = 'approved'
       ORDER BY created_at DESC, id DESC
       LIMIT 6`
    ),
  ]);

  const news = newsRows.map(formatNewsNotice);
  const blogs = blogRows
    .map(formatPublicBlog)
    .sort((a, b) => getBlogTimestamp(b) - getBlogTimestamp(a) || Number(b.id) - Number(a.id));

  const fallback = [];
  if (news[0]) fallback.push(formatHeroPost('news', news[0]));
  if (news[1]) fallback.push(formatHeroPost('news', news[1]));
  if (blogs[0]) fallback.push(formatHeroPost('blog', blogs[0]));

  if (fallback.length < MAX_HERO_POSTS) {
    for (const item of [...news.slice(2), ...blogs.slice(1)]) {
      if (fallback.length >= MAX_HERO_POSTS) break;
      fallback.push(formatHeroPost(item.slug ? 'blog' : 'news', item));
    }
  }

  return fallback.slice(0, MAX_HERO_POSTS);
}

export async function getHeroPosts() {
  const rows = await query('SELECT content_value FROM site_contents WHERE content_key = ?', [
    HERO_CONTENT_KEY,
  ]);
  const storedItems = rows[0] ? normalizeStoredItems(rows[0].content_value) : [];
  if (storedItems.length > 0) {
    const resolved = await resolveHeroItems(storedItems);
    if (resolved.length > 0) return resolved;
  }
  return getFallbackHeroPosts();
}

export async function saveHeroSelection(items) {
  const resolved = await resolveHeroItems(items);
  const resolvedKeys = new Set(resolved.map((post) => `${post.sourceType}:${post.sourceId}`));
  if (items.some((item) => !resolvedKeys.has(`${item.type}:${item.id}`))) {
    return {
      error: 'One or more selected posts are unavailable. Refresh and choose published posts again.',
    };
  }

  await query(
    `INSERT INTO site_contents (content_key, content_value)
     VALUES (?, ?)
     ON DUPLICATE KEY UPDATE content_value = VALUES(content_value)`,
    [HERO_CONTENT_KEY, JSON.stringify({ items })]
  );

  return { posts: resolved };
}
