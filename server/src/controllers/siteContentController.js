import { query } from '../config/db.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { parseJsonField } from '../utils/parseJson.js';
import { normalizeAdBanners } from '../utils/adBanners.js';

export const getAllSiteContents = asyncHandler(async (_req, res) => {
  const rows = await query(
    "SELECT content_key, content_value, updated_at FROM site_contents WHERE content_key != 'emailSettings'"
  );
  const contents = {};
  for (const row of rows) {
    contents[row.content_key] = parseJsonField(row.content_value, {});
  }
  res.json({ success: true, data: contents });
});

export const getSiteContentByKey = asyncHandler(async (req, res) => {
  if (req.params.key === 'emailSettings') {
    return res.status(404).json({ success: false, message: 'Site content section not found.' });
  }
  const rows = await query(
    'SELECT content_key, content_value, updated_at FROM site_contents WHERE content_key = ?',
    [req.params.key]
  );
  if (!rows[0]) {
    return res.status(404).json({ success: false, message: 'Site content section not found.' });
  }
  return res.json({
    success: true,
    data: parseJsonField(rows[0].content_value, {}),
  });
});

export const upsertSiteContent = asyncHandler(async (req, res) => {
  const { key } = req.params;
  if (key === 'emailSettings') {
    return res.status(403).json({
      success: false,
      message: 'Use the Email Settings admin section to update notification recipients.',
    });
  }
  let payload = req.body;

  if (!payload || typeof payload !== 'object') {
    return res.status(400).json({ success: false, message: 'Content JSON object is required.' });
  }

  if (key === 'adBanners') {
    payload = normalizeAdBanners(payload);
    for (const section of Object.values(payload)) {
      for (const ad of Object.values(section)) {
        if (ad.isActive && !ad.imageUrl) {
          return res.status(400).json({
            success: false,
            message: 'Every active ad placement requires a banner image.',
          });
        }
      }
    }
  }

  await query(
    `INSERT INTO site_contents (content_key, content_value)
     VALUES (?, ?)
     ON DUPLICATE KEY UPDATE content_value = VALUES(content_value)`,
    [key, JSON.stringify(payload)]
  );

  return res.json({
    success: true,
    message: `Updated "${key}" content successfully.`,
    data: payload,
  });
});

