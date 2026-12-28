export function parseJsonField(value, fallback = null) {
  if (value === null || value === undefined) return fallback;
  if (typeof value === 'object') return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

function getBlogDateValue(date) {
  const time = new Date(date || 0).getTime();
  return Number.isNaN(time) ? 0 : time;
}

export function sortBlogsForListing(blogs = [], sortBy = 'recent') {
  const compareRecent = (a, b) =>
    getBlogDateValue(b.date) - getBlogDateValue(a.date) || Number(b.id) - Number(a.id);
  const comparePopular = (a, b) =>
    Number(b.viewsCount || 0) - Number(a.viewsCount || 0) ||
    Number(b.likesCount || 0) - Number(a.likesCount || 0) ||
    compareRecent(a, b);
  const compareOldest = (a, b) =>
    getBlogDateValue(a.date) - getBlogDateValue(b.date) || Number(a.id) - Number(b.id);
  const compare = sortBy === 'popular' ? comparePopular : sortBy === 'oldest' ? compareOldest : compareRecent;

  return [...blogs].sort(
    (a, b) => Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)) || compare(a, b)
  );
}

export function formatNewsNotice(row) {
  const storedGallery = parseJsonField(row.gallery_images, []);
  const galleryImages = Array.isArray(storedGallery)
    ? storedGallery.map((item) => String(item || '').trim()).filter(Boolean)
    : [];
  if (galleryImages.length === 0 && row.image) {
    galleryImages.push(row.image);
  }
  const commentsCount =
    row.approved_comments_count !== undefined && row.approved_comments_count !== null
      ? Number(row.approved_comments_count)
      : Number(row.comments_count || 0);
  return {
    id: row.id,
    refNo: row.ref_no,
    title: row.title,
    category: row.category,
    authority: row.authority,
    date: row.publish_date,
    urgent: Boolean(row.urgent),
    image: row.image || galleryImages[0] || '',
    galleryImages,
    excerpt: row.excerpt,
    fullContent: row.full_content,
    author: row.author,
    comments: commentsCount,
    commentsCount,
    viewsCount: Number(row.views_count || 0),
    likesCount: Number(row.likes_count || 0),
    showOnHome: Boolean(row.show_on_home),
    displayOrder: row.display_order,
    isActive: Boolean(row.is_active),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function formatHeroSlide(row) {
  return {
    id: row.id,
    badge: row.badge,
    badgeColor: row.badge_color,
    title: row.title,
    subtitle: row.subtitle,
    details: row.details,
    image: row.image,
    author: row.author,
    date: row.publish_date,
    comments: row.comments_label,
    link: row.link,
    displayOrder: row.display_order,
    isActive: Boolean(row.is_active),
  };
}

export function formatTickerNotice(row) {
  return {
    id: row.id,
    badge: row.badge,
    badgeColor: row.badge_color,
    title: row.title,
    date: row.publish_date,
    category: row.category,
    fullContent: row.full_content,
    displayOrder: row.display_order,
    isActive: Boolean(row.is_active),
  };
}

export function formatUpdateCard(row) {
  return {
    id: row.id,
    sectionType: row.section_type,
    title: row.title,
    description: row.description,
    fullContent: row.full_content,
    badge: row.badge,
    icon: row.icon,
    hasDot: Boolean(row.has_dot),
    image: row.image,
    displayOrder: row.display_order,
    isActive: Boolean(row.is_active),
  };
}

export function formatResearchPaper(row) {
  return {
    id: row.id,
    title: row.title,
    author: row.author,
    journal: row.journal,
    date: row.publish_date,
    published: row.publish_date,
    doi: row.doi,
    summary: row.summary,
    content: row.content,
    category: row.category,
    iconType: row.icon_type,
    themeColor: row.theme_color,
    readTime: row.read_time,
    image: row.image,
    pdfUrl: row.pdf_url || '',
    pdfName: row.pdf_name || '',
    pdfSize: row.pdf_size || '',
    isFeatured: Boolean(row.is_featured),
    showInUpdates: Boolean(row.show_in_updates),
    displayOrder: row.display_order,
    isActive: Boolean(row.is_active),
    createdAt: row.created_at || null,
    updatedAt: row.updated_at || null,
  };
}

export function parseFlexibleDate(value) {
  const raw = String(value || '').trim();
  if (!raw) return 0;
  let time = new Date(raw).getTime();
  if (Number.isNaN(time)) {
    const monthYear = raw.match(/^([A-Za-z]{3,12})\s+(\d{4})$/);
    if (monthYear) {
      time = new Date(`${monthYear[1]} 1, ${monthYear[2]}`).getTime();
    }
  }
  return Number.isNaN(time) ? 0 : time;
}

export function sortResearchLatest(papers = []) {
  return [...papers].sort((a, b) => {
    const dateDiff =
      parseFlexibleDate(b?.date || b?.published) - parseFlexibleDate(a?.date || a?.published);
    if (dateDiff !== 0) return dateDiff;
    return Number(b?.id || 0) - Number(a?.id || 0);
  });
}

export function formatJob(row) {
  return {
    id: row.id,
    title: row.title,
    company: row.company,
    department: row.department,
    location: row.location,
    type: row.job_type,
    salary: row.salary,
    experience: row.experience,
    qualification: row.qualification,
    deadline: row.deadline,
    openings: row.openings,
    description: row.description,
    responsibilities: parseJsonField(row.responsibilities, []),
    requirements: parseJsonField(row.requirements, []),
    showInSidebar: Boolean(row.show_in_sidebar),
    displayOrder: row.display_order,
    isActive: Boolean(row.is_active),
    createdAt: row.created_at || null,
  };
}

function sanitizeStudyUrl(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  if (/^https?:\/\//i.test(raw)) return raw;
  if (raw.startsWith('/') && !raw.startsWith('//')) return raw;
  return '';
}

export function normalizeStudySections(value) {
  let list = value;
  if (!Array.isArray(list)) list = parseJsonField(list, []);
  if (!Array.isArray(list)) return [];
  return list
    .map((section) => {
      if (!section || typeof section !== 'object') return null;
      const heading = String(section.heading || '').trim();
      const description = String(section.description || '').trim();
      const sourceItems = Array.isArray(section.items) ? section.items : [];
      const items = sourceItems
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

export function normalizeStudyDownloads(value) {
  let list = value;
  if (!Array.isArray(list)) list = parseJsonField(list, []);
  if (!Array.isArray(list)) return [];
  return list
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const rawTitle = String(item.title || '').trim();
      const url = sanitizeStudyUrl(item.url || item.fileUrl);
      if (!rawTitle && !url) return null;
      const description = String(item.description || '').trim();
      return {
        title: rawTitle || 'Untitled document',
        ...(description ? { description } : {}),
        url,
        size: String(item.size || '').trim(),
        ...(item.originalName ? { originalName: String(item.originalName).trim() } : {}),
        ...(item.mimeType ? { mimeType: String(item.mimeType).trim() } : {}),
      };
    })
    .filter(Boolean);
}

export function formatStudyMaterial(row) {
  return {
    id: row.id,
    slug: row.slug,
    tabLabel: row.tab_label,
    tabSub: row.tab_sub,
    title: row.title,
    subtitle: row.subtitle,
    badge: row.badge,
    overview: row.overview,
    sections: normalizeStudySections(row.sections),
    downloads: normalizeStudyDownloads(row.downloads),
    displayOrder: row.display_order,
  };
}

export function formatCollege(row) {
  return {
    id: row.id,
    name: row.name,
    university: row.university,
    type: row.college_type,
    location: row.location,
    established: row.established,
    degrees: parseJsonField(row.degrees, []),
    intakeSeats: row.intake_seats,
    recognition: row.recognition,
    highlights: row.highlights,
    displayOrder: row.display_order,
    isActive: Boolean(row.is_active),
  };
}

export function formatPublicBlog(row) {
  const blog = formatBlog(row);
  delete blog.submitterEmail;
  delete blog.submissionStatus;
  return blog;
}

export function formatBlog(row) {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    category: row.category,
    author: row.author,
    authorRole: row.author_role,
    date: row.publish_date,
    readTime: row.read_time,
    coverImage: row.cover_image,
    excerpt: row.excerpt,
    content: row.content,
    tags: parseJsonField(row.tags, []),
    galleryImages: parseJsonField(row.gallery_images, []),
    isFeatured: Boolean(row.is_featured),
    isPublished: Boolean(row.is_published),
    submissionStatus: row.submission_status || 'approved',
    submitterEmail: row.submitter_email || '',
    viewsCount: row.views_count || 0,
    likesCount: row.likes_count || 0,
    displayOrder: row.display_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

