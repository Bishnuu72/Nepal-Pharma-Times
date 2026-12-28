import { query } from '../config/db.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { formatResearchPaper, sortResearchLatest } from '../utils/parseJson.js';

function sanitizePdfUrl(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  if (/^https?:\/\//i.test(raw)) return raw;
  if (raw.startsWith('/') && !raw.startsWith('//')) return raw;
  return '';
}

export const getResearchPapers = asyncHandler(async (req, res) => {
  const includeInactive = req.query.all === 'true';
  const rows = await query(
    `SELECT * FROM research_papers ${includeInactive ? '' : 'WHERE is_active = 1'} ORDER BY id ASC`
  );
  res.json({ success: true, data: sortResearchLatest(rows.map(formatResearchPaper)) });
});

export const createResearchPaper = asyncHandler(async (req, res) => {
  const {
    title,
    author = 'Nepal Pharma Research Team',
    journal = 'Nepal Pharma Research Journal',
    date = 'Oct 2026',
    doi = '',
    summary = '',
    content = '',
    category = 'Pharmaceutics & Production',
    iconType = 'dna',
    themeColor = 'green',
    readTime = '6 min read',
    image = '/images/hero-lab.jpg',
    pdfUrl = '',
    pdfName = '',
    pdfSize = '',
    isFeatured = false,
    showInUpdates = false,
    displayOrder = 0,
    isActive = true,
  } = req.body;

  if (!title) {
    return res.status(400).json({ success: false, message: 'Paper title is required.' });
  }

  const result = await query(
    `INSERT INTO research_papers
     (title, author, journal, publish_date, doi, summary, content, category, icon_type, theme_color, read_time, image, pdf_url, pdf_name, pdf_size, is_featured, show_in_updates, display_order, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      title,
      author,
      journal,
      date,
      doi,
      summary,
      content || summary,
      category,
      iconType,
      themeColor,
      readTime,
      image,
      sanitizePdfUrl(pdfUrl),
      String(pdfName || '').trim().slice(0, 255),
      String(pdfSize || '').trim().slice(0, 60),
      isFeatured ? 1 : 0,
      showInUpdates ? 1 : 0,
      Number(displayOrder) || 0,
      isActive ? 1 : 0,
    ]
  );

  const rows = await query('SELECT * FROM research_papers WHERE id = ?', [result.insertId]);
  return res.status(201).json({ success: true, data: formatResearchPaper(rows[0]) });
});

export const updateResearchPaper = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const existing = await query('SELECT * FROM research_papers WHERE id = ?', [id]);
  if (!existing[0]) {
    return res.status(404).json({ success: false, message: 'Research paper not found.' });
  }
  const prev = existing[0];

  const {
    title = prev.title,
    author = prev.author,
    journal = prev.journal,
    date = prev.publish_date,
    doi = prev.doi,
    summary = prev.summary,
    content = prev.content,
    category = prev.category,
    iconType = prev.icon_type,
    themeColor = prev.theme_color,
    readTime = prev.read_time,
    image = prev.image,
    pdfUrl = prev.pdf_url,
    pdfName = prev.pdf_name,
    pdfSize = prev.pdf_size,
    isFeatured = Boolean(prev.is_featured),
    showInUpdates = Boolean(prev.show_in_updates),
    displayOrder = prev.display_order,
    isActive = Boolean(prev.is_active),
  } = req.body;

  await query(
    `UPDATE research_papers SET
      title = ?, author = ?, journal = ?, publish_date = ?, doi = ?,
      summary = ?, content = ?, category = ?, icon_type = ?, theme_color = ?,
      read_time = ?, image = ?, pdf_url = ?, pdf_name = ?, pdf_size = ?,
      is_featured = ?, show_in_updates = ?, display_order = ?, is_active = ?
     WHERE id = ?`,
    [
      title,
      author,
      journal,
      date,
      doi,
      summary,
      content,
      category,
      iconType,
      themeColor,
      readTime,
      image,
      sanitizePdfUrl(pdfUrl),
      String(pdfName || '').trim().slice(0, 255),
      String(pdfSize || '').trim().slice(0, 60),
      isFeatured ? 1 : 0,
      showInUpdates ? 1 : 0,
      Number(displayOrder) || 0,
      isActive ? 1 : 0,
      id,
    ]
  );

  const rows = await query('SELECT * FROM research_papers WHERE id = ?', [id]);
  return res.json({ success: true, data: formatResearchPaper(rows[0]) });
});

export const deleteResearchPaper = asyncHandler(async (req, res) => {
  await query('DELETE FROM research_papers WHERE id = ?', [req.params.id]);
  res.json({ success: true, message: 'Research paper deleted.' });
});
