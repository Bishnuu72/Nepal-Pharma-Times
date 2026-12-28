export const NEWS_CATEGORIES = [
  'Pricing & Policy',
  'DDA Directives',
  'NPC Circulars',
  'Industry News',
  'Workshops & Events',
  'Exclusive Interview',
];

export const NEWS_OTHER_CATEGORY = 'Others';

export const NEWS_CATEGORY_OPTIONS = [...NEWS_CATEGORIES, NEWS_OTHER_CATEGORY];

function getNewsTimestamp(item = {}) {
  const created = new Date(item.createdAt || 0).getTime();
  if (Number.isFinite(created) && created > 0) return created;
  const published = new Date(item.date || 0).getTime();
  return Number.isFinite(published) ? published : 0;
}

export function sortNewsLatest(items = []) {
  return [...items].sort(
    (a, b) => getNewsTimestamp(b) - getNewsTimestamp(a) || Number(b.id) - Number(a.id)
  );
}

export function getNewsFilterCategories(items = []) {
  const extras = [];
  for (const item of items) {
    const category = String(item?.category || '').trim();
    if (!category || NEWS_CATEGORY_OPTIONS.includes(category) || extras.includes(category)) continue;
    extras.push(category);
  }
  return [...NEWS_CATEGORY_OPTIONS, ...extras];
}
