import { parseContentDate } from './contentDates.js';

export const SEARCH_TYPES = {
  news: { label: 'News', singular: 'News & Notice' },
  blog: { label: 'Blog', singular: 'Blog' },
  study: { label: 'Study', singular: 'Study Material' },
  research: { label: 'Research', singular: 'Research Paper' },
  job: { label: 'Jobs', singular: 'Job Vacancy' },
};

const WEIGHTS = {
  title: 100,
  category: 28,
  tags: 24,
  meta: 20,
  summary: 16,
  body: 7,
  sections: 11,
  downloads: 8,
};

export function normalizeSearchText(value = '') {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function getSearchTokens(query = '') {
  const normalized = normalizeSearchText(query);
  if (!normalized) return [];
  return normalized.split(/\s+/).filter(Boolean);
}

export function escapeRegExp(value = '') {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function scoreField(value, phrase, tokens, weight) {
  const text = normalizeSearchText(value);
  if (!text) return 0;

  let score = 0;
  if (text === phrase) score += weight * 3;
  else if (text.startsWith(phrase)) score += weight * 2.1;
  else if (text.includes(phrase)) score += weight * 1.5;

  for (const token of tokens) {
    if (text.includes(token)) score += weight * 0.45;
  }
  return score;
}

function buildStudyText(material) {
  const sections = [];
  for (const section of material.sections || []) {
    if (section?.heading) sections.push(section.heading);
    if (section?.description) sections.push(section.description);
    if (Array.isArray(section?.items)) sections.push(...section.items);
  }
  const downloads = [];
  for (const doc of material.downloads || []) {
    if (doc?.title) downloads.push(doc.title);
    if (doc?.description) downloads.push(doc.description);
    if (doc?.originalName) downloads.push(doc.originalName);
  }
  return { sections: sections.join(' '), downloads: downloads.join(' ') };
}

function scoreRecord(record, phrase, tokens) {
  const fields = [
    [record.title, WEIGHTS.title],
    [record.category, WEIGHTS.category],
    [record.tags, WEIGHTS.tags],
    [record.meta, WEIGHTS.meta],
    [record.summary, WEIGHTS.summary],
    [record.body, WEIGHTS.body],
    [record.sections, WEIGHTS.sections],
    [record.downloads, WEIGHTS.downloads],
  ];
  return fields.reduce((total, [value, weight]) => total + scoreField(value, phrase, tokens, weight), 0);
}

function getEffectiveTokens(tokens) {
  if (tokens.length === 1) return tokens;
  const longer = tokens.filter((token) => token.length > 1);
  return longer.length > 0 ? longer : tokens;
}

export function searchSiteContent(data = {}, rawQuery = '', { limit = 60 } = {}) {
  const phrase = normalizeSearchText(rawQuery);
  if (!phrase) {
    return { results: [], counts: {}, total: 0, limited: false };
  }

  const initialTokens = getSearchTokens(rawQuery);
  const tokens = getEffectiveTokens(initialTokens);
  const records = [];

  for (const item of data.newsNotices || []) {
    records.push({
      type: 'news',
      key: `news:${item.id}`,
      item,
      timestamp: parseContentDate(item.date || item.createdAt),
      record: {
        title: item.title,
        category: item.category,
        tags: '',
        meta: [item.authority, item.author, item.refNo].filter(Boolean).join(' '),
        summary: item.excerpt,
        body: [item.fullContent, item.refNo].filter(Boolean).join(' '),
      },
    });
  }

  for (const item of data.blogs || []) {
    records.push({
      type: 'blog',
      key: `blog:${item.id}`,
      item,
      timestamp: parseContentDate(item.date || item.createdAt),
      record: {
        title: item.title,
        category: item.category,
        tags: Array.isArray(item.tags) ? item.tags.join(' ') : '',
        meta: [item.author, item.authorRole].filter(Boolean).join(' '),
        summary: item.excerpt,
        body: item.content,
      },
    });
  }

  for (const item of data.studyMaterialsList || []) {
    const { sections, downloads } = buildStudyText(item);
    records.push({
      type: 'study',
      key: `study:${item.slug}`,
      item,
      timestamp: 0,
      record: {
        title: item.title,
        category: [item.tabLabel, item.tabSub, item.badge].filter(Boolean).join(' '),
        tags: '',
        meta: '',
        summary: item.subtitle || item.overview,
        body: item.overview,
        sections,
        downloads,
      },
    });
  }

  for (const item of data.allResearchPapers || []) {
    records.push({
      type: 'research',
      key: `research:${item.id}`,
      item,
      timestamp: parseContentDate(item.date || item.createdAt),
      record: {
        title: item.title,
        category: [item.category, item.doi].filter(Boolean).join(' '),
        tags: '',
        meta: [item.author, item.journal].filter(Boolean).join(' '),
        summary: item.summary,
        body: item.content,
      },
    });
  }

  for (const item of data.jobs || []) {
    const details = Array.isArray(item.responsibilities) ? item.responsibilities.join(' ') : '';
    const requirements = Array.isArray(item.requirements) ? item.requirements.join(' ') : '';
    records.push({
      type: 'job',
      key: `job:${item.id}`,
      item,
      timestamp: parseContentDate(item.deadline || item.createdAt),
      record: {
        title: item.title,
        category: [item.department, item.type].filter(Boolean).join(' '),
        tags: '',
        meta: [item.company, item.location, item.qualification].filter(Boolean).join(' '),
        summary: `${item.company || ''} ${item.location || ''}`.trim(),
        body: [item.description, details, requirements].filter(Boolean).join(' '),
      },
    });
  }

  const scored = [];
  const counts = {};
  for (const entry of records) {
    const score = scoreRecord(entry.record, phrase, tokens);
    if (score <= 0) continue;
    scored.push({ ...entry, score });
    counts[entry.type] = (counts[entry.type] || 0) + 1;
  }

  scored.sort(
    (a, b) =>
      b.score - a.score ||
      b.timestamp - a.timestamp ||
      String(a.record.title || '').localeCompare(String(b.record.title || ''))
  );

  return {
    results: scored.slice(0, limit),
    counts,
    total: scored.length,
    limited: scored.length > limit,
  };
}
