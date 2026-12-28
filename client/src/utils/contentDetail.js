import { UPDATE_ARCHIVES } from '../data/updateArchives';

function buildUpdateArticle(item) {
  const title = item.title || 'Official Update';
  return {
    ...item,
    contentType: 'update',
    title,
    category: item.badge || item.category || 'DDA Circular',
    description: item.description || '',
    fullContent:
      item.fullContent ||
      `Official notification issued by regulatory authorities regarding ${title.toLowerCase()}. Authorized pharma stakeholders, manufacturers, and registered pharmacists are advised to refer to the official gazette annexure for implementation timelines.`,
    image: item.image || '/images/news-price-cap.jpg',
    author: item.author || 'Nepal Pharma Times Desk',
  };
}

export function resolveDetailArticle(kind, id, data) {
  const key = String(id ?? '');
  if (!key || !data) return null;

  if (kind === 'news') {
    const item = (data.newsNotices || []).find((notice) => String(notice.id) === key);
    return item ? { ...item, contentType: 'news' } : null;
  }

  if (kind === 'highlight') {
    const item = (data.heroSlides || []).find((slide) => String(slide.id) === key);
    if (!item) return null;
    return {
      ...item,
      contentType: 'highlight',
      category: item.badge || item.category || 'Breaking News',
      description: item.subtitle || item.details || item.description || '',
      fullContent: item.details || item.subtitle || item.description || '',
      date: item.date || item.publishDate || '',
      author: item.author || 'Nepal Pharma Times Desk',
    };
  }

  if (kind === 'notice') {
    const item = (data.tickerNotices || []).find((notice) => String(notice.id) === key);
    if (!item) return null;
    return {
      ...item,
      contentType: 'notice',
      category: item.category || item.badge || 'Notice',
      description: item.fullContent || item.title || '',
      fullContent: item.fullContent || item.title || '',
      author: item.author || 'Nepal Pharma Times Desk',
    };
  }

  if (kind === 'update') {
    const item =
      UPDATE_ARCHIVES.find((archive) => archive.id === key) ||
      [...(data.ddaNpcUpdates || []), ...(data.localMfgSpotlight || [])].find(
        (update) => String(update.id) === key
      );
    return item ? buildUpdateArticle(item) : null;
  }

  if (kind === 'research') {
    const source =
      Array.isArray(data.allResearchPapers) && data.allResearchPapers.length > 0
        ? data.allResearchPapers
        : [...(data.researchPapersList || []), ...(data.featuredResearch || [])];
    const item = source.find((paper) => String(paper.id) === key);
    if (!item) return null;
    return {
      ...item,
      contentType: 'research',
      category: item.category || 'Research Paper',
      description: item.summary || item.description || '',
      fullContent:
        item.content ||
        `${item.summary || ''} The study provides comprehensive methodology, validation data, and regulatory recommendations for pharmaceutical testing laboratories in Nepal.`.trim(),
      author: item.author || 'NPT Research Desk',
      date: item.date || item.published || '',
    };
  }

  return null;
}
