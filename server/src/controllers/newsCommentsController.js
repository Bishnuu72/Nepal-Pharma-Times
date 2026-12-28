import { query } from '../config/db.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function formatAdminNewsComment(row) {
  return {
    id: row.id,
    newsId: row.news_id,
    newsTitle: row.news_title,
    newsCategory: row.news_category,
    name: row.name,
    email: row.email,
    comment: row.comment,
    isApproved: Boolean(row.is_approved),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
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

export const getNewsComments = asyncHandler(async (req, res) => {
  const status = req.query.status;
  let whereClause = '';
  if (status === 'approved') whereClause = 'WHERE c.is_approved = 1';
  if (status === 'pending') whereClause = 'WHERE c.is_approved = 0';

  const rows = await query(
    `SELECT c.*, n.title AS news_title, n.category AS news_category
     FROM news_comments c
     JOIN news_notices n ON n.id = c.news_id
     ${whereClause}
     ORDER BY c.created_at DESC, c.id DESC`
  );
  res.json({ success: true, data: rows.map(formatAdminNewsComment) });
});

export const updateNewsComment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const existing = await query('SELECT id, news_id FROM news_comments WHERE id = ? LIMIT 1', [id]);
  if (!existing[0]) {
    return res.status(404).json({ success: false, message: 'Comment not found.' });
  }
  if (typeof req.body?.isApproved !== 'boolean') {
    return res.status(400).json({ success: false, message: 'isApproved must be a boolean.' });
  }

  await query('UPDATE news_comments SET is_approved = ? WHERE id = ?', [
    req.body.isApproved ? 1 : 0,
    id,
  ]);
  await syncNewsCommentCount(existing[0].news_id);

  const rows = await query(
    `SELECT c.*, n.title AS news_title, n.category AS news_category
     FROM news_comments c
     JOIN news_notices n ON n.id = c.news_id
     WHERE c.id = ? LIMIT 1`,
    [id]
  );
  res.json({ success: true, data: formatAdminNewsComment(rows[0]) });
});

export const deleteNewsComment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const existing = await query('SELECT id, news_id FROM news_comments WHERE id = ? LIMIT 1', [id]);
  if (!existing[0]) {
    return res.status(404).json({ success: false, message: 'Comment not found.' });
  }

  await query('DELETE FROM news_comments WHERE id = ?', [id]);
  await syncNewsCommentCount(existing[0].news_id);
  res.json({ success: true, message: 'Comment deleted.' });
});
