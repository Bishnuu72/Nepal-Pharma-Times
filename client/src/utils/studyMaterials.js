export function isAllowedStudyFileUrl(value) {
  const raw = String(value || '').trim();
  if (!raw) return false;
  if (/^https?:\/\//i.test(raw)) return true;
  return raw.startsWith('/') && !raw.startsWith('//');
}

export function getStudyFileUrl(doc) {
  if (!doc || typeof doc !== 'object') return '';
  const raw = String(doc.url || doc.fileUrl || '').trim();
  return isAllowedStudyFileUrl(raw) ? raw : '';
}

export function normalizeStudyDownloads(downloads = []) {
  if (!Array.isArray(downloads)) return [];
  return downloads
    .map((doc) => {
      if (!doc || typeof doc !== 'object') return null;
      const title = String(doc.title || '').trim();
      const url = getStudyFileUrl(doc);
      if (!title && !url) return null;
      return {
        title: title || 'Untitled document',
        ...(String(doc.description || '').trim()
          ? { description: String(doc.description).trim() }
          : {}),
        url,
        size: String(doc.size || '').trim(),
        ...(String(doc.originalName || '').trim()
          ? { originalName: String(doc.originalName).trim() }
          : {}),
        ...(String(doc.mimeType || '').trim()
          ? { mimeType: String(doc.mimeType).trim() }
          : {}),
      };
    })
    .filter(Boolean);
}

export function normalizeStudySections(sections = []) {
  if (!Array.isArray(sections)) return [];
  return sections
    .map((section) => {
      if (!section || typeof section !== 'object') return null;
      const heading = String(section.heading || '').trim();
      const description = String(section.description || '').trim();
      const items = (Array.isArray(section.items) ? section.items : [])
        .map((item) => {
          if (typeof item === 'string') return item.trim();
          if (item && typeof item === 'object') {
            return String(item.text || item.title || '').trim();
          }
          return '';
        })
        .filter(Boolean);
      if (!heading && items.length === 0) return null;
      return {
        heading: heading || 'Untitled Section',
        ...(description ? { description } : {}),
        items,
      };
    })
    .filter(Boolean);
}

export function normalizeStudyMaterial(material) {
  if (!material || typeof material !== 'object') return null;
  const slug = String(material.slug || '').trim();
  return {
    ...material,
    slug,
    tabLabel: String(material.tabLabel || material.tab_label || '').trim(),
    tabSub: String(material.tabSub || material.tab_sub || '').trim(),
    title: String(material.title || '').trim() || 'Study Materials',
    subtitle: String(material.subtitle || '').trim(),
    badge: String(material.badge || '').trim() || 'Academic Resource',
    overview: String(material.overview || '').trim(),
    displayOrder: Number(material.displayOrder ?? material.display_order ?? 0) || 0,
    sections: normalizeStudySections(material.sections),
    downloads: normalizeStudyDownloads(material.downloads),
  };
}

export function formatFileSize(bytes) {
  const num = Number(bytes);
  if (!Number.isFinite(num) || num <= 0) return '';
  if (num < 1024 * 1024) return `${Math.max(1, Math.round(num / 1024))} KB`;
  return `${(num / (1024 * 1024)).toFixed(1)} MB`;
}

export function getPdfDownloadFilename(doc) {
  const raw =
    String(doc?.title || doc?.originalName || 'study-material')
      .trim()
      .replace(/[\\/:*?"<>|]+/g, '-')
      .replace(/\s+/g, ' ')
      .slice(0, 90) || 'study-material';
  return /\.pdf$/i.test(raw) ? raw : `${raw}.pdf`;
}
