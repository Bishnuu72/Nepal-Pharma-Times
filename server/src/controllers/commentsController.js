import { query } from '../config/db.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function formatAdminComment(row) {
  return {
    id: row.id,
    blogId: row.blog_id,
    blogTitle: row.blog_title,
    blogSlug: row.blog_slug,
    name: row.name,
    email: row.email,
    comment: row.comment,
    isApproved: Boolean(row.is_approved),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const getComments = asyncHandler(async (req, res) => {
  const status = req.query.status;
  let whereClause = '';
  if (status === 'approved') whereClause = 'WHERE c.is_approved = 1';
  if (status === 'pending') whereClause = 'WHERE c.is_approved = 0';

  const rows = await query(
    `SELECT c.*, b.title AS blog_title, b.slug AS blog_slug
     FROM blog_comments c
     JOIN blogs b ON b.id = c.blog_id
     ${whereClause}
     ORDER BY c.created_at DESC, c.id DESC`
  );
  res.json({ success: true, data: rows.map(formatAdminComment) });
});

export const updateComment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const existing = await query('SELECT id FROM blog_comments WHERE id = ? LIMIT 1', [id]);
  if (!existing[0]) {
    return res.status(404).json({ success: false, message: 'Comment not found.' });
  }
  if (typeof req.body?.isApproved !== 'boolean') {
    return res.status(400).json({ success: false, message: 'isApproved must be a boolean.' });
  }

  await query('UPDATE blog_comments SET is_approved = ? WHERE id = ?', [
    req.body.isApproved ? 1 : 0,
    id,
  ]);
  const rows = await query(
    `SELECT c.*, b.title AS blog_title, b.slug AS blog_slug
     FROM blog_comments c
     JOIN blogs b ON b.id = c.blog_id
     WHERE c.id = ? LIMIT 1`,
    [id]
  );
  res.json({ success: true, data: formatAdminComment(rows[0]) });
});

export const deleteComment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const result = await query('DELETE FROM blog_comments WHERE id = ?', [id]);
  if (result.affectedRows === 0) {
    return res.status(404).json({ success: false, message: 'Comment not found.' });
  }
  res.json({ success: true, message: 'Comment deleted.' });
});
