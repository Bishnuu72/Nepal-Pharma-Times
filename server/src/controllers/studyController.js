import { query } from '../config/db.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  formatStudyMaterial,
  formatCollege,
  parseJsonField,
  normalizeStudySections,
  normalizeStudyDownloads,
} from '../utils/parseJson.js';

// ================= STUDY MATERIALS =================
export const getStudyMaterials = asyncHandler(async (_req, res) => {
  const rows = await query('SELECT * FROM study_materials ORDER BY display_order ASC, id ASC');
  res.json({ success: true, data: rows.map(formatStudyMaterial) });
});

export const upsertStudyMaterial = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const existing = await query('SELECT * FROM study_materials WHERE slug = ?', [slug]);

  if (!existing[0]) {
    const {
      tabLabel = slug,
      tabSub = 'Curriculum',
      title,
      subtitle = '',
      badge = 'Academic Resource',
      overview = '',
      sections = [],
      downloads = [],
      displayOrder = 10,
    } = req.body;

    const cleanTitle = String(title || '').trim();
    if (!cleanTitle) {
      return res.status(400).json({ success: false, message: 'Title is required.' });
    }

    const result = await query(
      `INSERT INTO study_materials
       (slug, tab_label, tab_sub, title, subtitle, badge, overview, sections, downloads, display_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        slug,
        String(tabLabel || '').trim() || slug,
        String(tabSub || '').trim(),
        cleanTitle,
        String(subtitle || '').trim(),
        String(badge || '').trim(),
        String(overview || '').trim(),
        JSON.stringify(normalizeStudySections(sections)),
        JSON.stringify(normalizeStudyDownloads(downloads)),
        Number(displayOrder) || 0,
      ]
    );

    const rows = await query('SELECT * FROM study_materials WHERE id = ?', [result.insertId]);
    return res.status(201).json({ success: true, data: formatStudyMaterial(rows[0]) });
  }

  const prev = existing[0];
  const {
    tabLabel = prev.tab_label,
    tabSub = prev.tab_sub,
    title = prev.title,
    subtitle = prev.subtitle,
    badge = prev.badge,
    overview = prev.overview,
    sections = parseJsonField(prev.sections, []),
    downloads = parseJsonField(prev.downloads, []),
    displayOrder = prev.display_order,
  } = req.body;

  const cleanTitle = String(title || '').trim();
  if (!cleanTitle) {
    return res.status(400).json({ success: false, message: 'Title is required.' });
  }

  await query(
    `UPDATE study_materials SET
      tab_label = ?, tab_sub = ?, title = ?, subtitle = ?, badge = ?,
      overview = ?, sections = ?, downloads = ?, display_order = ?
     WHERE slug = ?`,
    [
      String(tabLabel || '').trim() || slug,
      String(tabSub || '').trim(),
      cleanTitle,
      String(subtitle || '').trim(),
      String(badge || '').trim(),
      String(overview || '').trim(),
      JSON.stringify(normalizeStudySections(sections)),
      JSON.stringify(normalizeStudyDownloads(downloads)),
      Number(displayOrder) || 0,
      slug,
    ]
  );

  const rows = await query('SELECT * FROM study_materials WHERE slug = ?', [slug]);
  return res.json({ success: true, data: formatStudyMaterial(rows[0]) });
});

// ================= COLLEGES =================
export const getColleges = asyncHandler(async (req, res) => {
  const includeInactive = req.query.all === 'true';
  const rows = await query(
    `SELECT * FROM colleges ${includeInactive ? '' : 'WHERE is_active = 1'} ORDER BY display_order ASC, id ASC`
  );
  res.json({ success: true, data: rows.map(formatCollege) });
});

export const createCollege = asyncHandler(async (req, res) => {
  const {
    name,
    university = 'Tribhuvan University (TU)',
    type = 'Private College',
    location = 'Kathmandu, Nepal',
    established = '2000',
    degrees = ['B.Pharm (4 Years)'],
    intakeSeats = '40 Seats (B.Pharm)',
    recognition = 'Recognized by Nepal Pharmacy Council (NPC)',
    highlights = '',
    displayOrder = 0,
    isActive = true,
  } = req.body;

  if (!name) {
    return res.status(400).json({ success: false, message: 'College name is required.' });
  }

  const result = await query(
    `INSERT INTO colleges
     (name, university, college_type, location, established, degrees, intake_seats, recognition, highlights, display_order, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      name,
      university,
      type,
      location,
      established,
      JSON.stringify(Array.isArray(degrees) ? degrees : []),
      intakeSeats,
      recognition,
      highlights,
      Number(displayOrder) || 0,
      isActive ? 1 : 0,
    ]
  );

  const rows = await query('SELECT * FROM colleges WHERE id = ?', [result.insertId]);
  return res.status(201).json({ success: true, data: formatCollege(rows[0]) });
});

export const updateCollege = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const existing = await query('SELECT * FROM colleges WHERE id = ?', [id]);
  if (!existing[0]) {
    return res.status(404).json({ success: false, message: 'College not found.' });
  }
  const prev = existing[0];

  const {
    name = prev.name,
    university = prev.university,
    type = prev.college_type,
    location = prev.location,
    established = prev.established,
    degrees = parseJsonField(prev.degrees, []),
    intakeSeats = prev.intake_seats,
    recognition = prev.recognition,
    highlights = prev.highlights,
    displayOrder = prev.display_order,
    isActive = Boolean(prev.is_active),
  } = req.body;

  await query(
    `UPDATE colleges SET
      name = ?, university = ?, college_type = ?, location = ?, established = ?,
      degrees = ?, intake_seats = ?, recognition = ?, highlights = ?, display_order = ?, is_active = ?
     WHERE id = ?`,
    [
      name,
      university,
      type,
      location,
      established,
      JSON.stringify(Array.isArray(degrees) ? degrees : []),
      intakeSeats,
      recognition,
      highlights,
      Number(displayOrder) || 0,
      isActive ? 1 : 0,
      id,
    ]
  );

  const rows = await query('SELECT * FROM colleges WHERE id = ?', [id]);
  return res.json({ success: true, data: formatCollege(rows[0]) });
});

export const deleteCollege = asyncHandler(async (req, res) => {
  await query('DELETE FROM colleges WHERE id = ?', [req.params.id]);
  res.json({ success: true, message: 'College deleted.' });
});

