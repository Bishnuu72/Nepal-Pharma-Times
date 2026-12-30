const ALLOWED_TAGS = new Set([
  'P',
  'BR',
  'H2',
  'H3',
  'H4',
  'STRONG',
  'B',
  'EM',
  'I',
  'U',
  'S',
  'STRIKE',
  'DEL',
  'UL',
  'OL',
  'LI',
  'BLOCKQUOTE',
  'A',
  'SPAN',
  'DIV',
  'CODE',
  'PRE',
  'HR',
  'FIGURE',
  'FIGCAPTION',
  'IMG',
  'TABLE',
  'THEAD',
  'TBODY',
  'TFOOT',
  'TR',
  'TH',
  'TD',
  'CAPTION',
]);

const DROP_TAGS = new Set([
  'SCRIPT',
  'STYLE',
  'IFRAME',
  'OBJECT',
  'EMBED',
  'FORM',
  'INPUT',
  'BUTTON',
  'TEXTAREA',
  'SELECT',
  'LINK',
  'META',
  'TITLE',
  'HEAD',
]);

const BLOCK_TAGS = new Set(['P', 'DIV', 'H2', 'H3', 'H4', 'BLOCKQUOTE', 'LI', 'TH', 'TD']);

export function isHtmlContent(content = '') {
  return /<(?:p|div|h[1-6]|ul|ol|li|blockquote|strong|b|em|i|u|a|br|hr|figure|img|pre|code|table|thead|tbody|tfoot|tr|th|td|caption)\b[^>]*>/i.test(
    String(content)
  );
}

export function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function stripHtml(html = '') {
  return String(html)
    .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

export function countWords(content = '') {
  const plain = isHtmlContent(content) ? stripHtml(content) : String(content).replace(/[#>*_`-]/g, ' ');
  const words = plain.trim().split(/\s+/).filter(Boolean);
  return words.length;
}

function renderInline(text = '') {
  return escapeHtml(text).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}

export function markdownToHtml(content = '') {
  const lines = String(content).replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  let paragraph = [];
  let listType = null;
  let listItems = [];
  let quoteLines = [];

  const flushParagraph = () => {
    if (paragraph.length === 0) return;
    const text = paragraph.join(' ').trim();
    paragraph = [];
    if (text) blocks.push(`<p>${renderInline(text)}</p>`);
  };

  const flushList = () => {
    if (listItems.length === 0) {
      listType = null;
      return;
    }
    const tag = listType === 'ol' ? 'ol' : 'ul';
    blocks.push(`<${tag}>${listItems.map((item) => `<li>${renderInline(item)}</li>`).join('')}</${tag}>`);
    listItems = [];
    listType = null;
  };

  const flushQuote = () => {
    if (quoteLines.length === 0) return;
    const text = quoteLines.join(' ').trim();
    quoteLines = [];
    if (text) blocks.push(`<blockquote><p>${renderInline(text)}</p></blockquote>`);
  };

  const flushAll = () => {
    flushParagraph();
    flushList();
    flushQuote();
  };

  lines.forEach((rawLine) => {
    const line = rawLine.trim();
    if (!line) {
      flushAll();
      return;
    }

    if (line.startsWith('### ')) {
      flushAll();
      blocks.push(`<h3>${renderInline(line.replace(/^###\s+/, ''))}</h3>`);
      return;
    }

    if (line.startsWith('## ')) {
      flushAll();
      blocks.push(`<h2>${renderInline(line.replace(/^##\s+/, ''))}</h2>`);
      return;
    }

    if (line.startsWith('# ')) {
      flushAll();
      blocks.push(`<h2>${renderInline(line.replace(/^#\s+/, ''))}</h2>`);
      return;
    }

    if (line.startsWith('- ') || line.startsWith('* ')) {
      flushParagraph();
      flushQuote();
      if (listType === 'ol') flushList();
      listType = 'ul';
      listItems.push(line.replace(/^[-*]\s+/, ''));
      return;
    }

    const orderedMatch = line.match(/^\d+[.)]\s+(.*)$/);
    if (orderedMatch) {
      flushParagraph();
      flushQuote();
      if (listType === 'ul') flushList();
      listType = 'ol';
      listItems.push(orderedMatch[1]);
      return;
    }

    if (line.startsWith('> ')) {
      flushParagraph();
      flushList();
      quoteLines.push(line.replace(/^>\s?/, ''));
      return;
    }

    flushList();
    flushQuote();
    paragraph.push(line);
  });

  flushAll();
  return blocks.join('');
}

export function toEditableHtml(content = '') {
  return isHtmlContent(content) ? content : markdownToHtml(content);
}

function sanitizeUrl(url = '', { allowMail = true, allowImage = false } = {}) {
  const value = String(url || '').trim();
  if (!value) return '';
  if (/^(https?:)?\/\//i.test(value) || /^(\/|\.\/|#)/.test(value)) return value;
  if (allowMail && /^(mailto:|tel:)/i.test(value)) return value;
  if (allowImage && /^(data:image\/(png|jpe?g|gif|webp);|blob:)/i.test(value)) return value;
  return '';
}

function sanitizeTree(node) {
  [...node.childNodes].forEach((child) => {
    if (child.nodeType === 8) {
      child.remove();
      return;
    }
    if (child.nodeType !== 1) return;

    const tag = child.tagName;
    if (DROP_TAGS.has(tag)) {
      child.remove();
      return;
    }

    if (!ALLOWED_TAGS.has(tag)) {
      sanitizeTree(child);
      const fragment = child.ownerDocument.createDocumentFragment();
      while (child.firstChild) fragment.appendChild(child.firstChild);
      child.replaceWith(fragment);
      return;
    }

    [...child.attributes].forEach((attr) => {
      const name = attr.name.toLowerCase();

      if (tag === 'A' && name === 'href') {
        const safe = sanitizeUrl(attr.value);
        if (safe) child.setAttribute('href', safe);
        else child.removeAttribute('href');
        return;
      }

      if (tag === 'IMG' && name === 'src') {
        const safe = sanitizeUrl(attr.value, { allowMail: false, allowImage: true });
        if (safe) child.setAttribute('src', safe);
        else child.removeAttribute('src');
        return;
      }

      if (tag === 'IMG' && name === 'alt') {
        child.setAttribute('alt', attr.value);
        return;
      }

      if ((tag === 'TH' || tag === 'TD') && (name === 'colspan' || name === 'rowspan')) {
        const span = Number.parseInt(attr.value, 10);
        if (Number.isInteger(span) && span > 1 && span <= 50) {
          child.setAttribute(name, String(span));
        } else {
          child.removeAttribute(name);
        }
        return;
      }

      if (tag === 'TH' && name === 'scope') {
        const scope = attr.value.toLowerCase();
        if (['col', 'row', 'colgroup', 'rowgroup'].includes(scope)) {
          child.setAttribute('scope', scope);
        } else {
          child.removeAttribute('scope');
        }
        return;
      }

      if (name === 'style' && BLOCK_TAGS.has(tag)) {
        const align = attr.value.match(/text-align\s*:\s*(left|center|right|justify)/i);
        if (align) child.setAttribute('style', `text-align: ${align[1].toLowerCase()}`);
        else child.removeAttribute('style');
        return;
      }

      child.removeAttribute(attr.name);
    });

    if (tag === 'A') {
      if (child.getAttribute('href')) {
        child.setAttribute('target', '_blank');
        child.setAttribute('rel', 'noopener noreferrer');
      }
    }

    if (tag === 'IMG' && !child.getAttribute('src')) {
      child.remove();
      return;
    }

    sanitizeTree(child);
  });
}

export function sanitizeHtml(html = '') {
  if (!html) return '';
  const source = String(html);
  if (typeof DOMParser === 'undefined') return source;
  const doc = new DOMParser().parseFromString(`<div id="__npt_root">${source}</div>`, 'text/html');
  const root = doc.getElementById('__npt_root');
  if (!root) return '';
  sanitizeTree(root);
  return root.innerHTML;
}

export function slugifyHeading(text = '') {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function extractMarkdownHeadings(content = '') {
  const counts = {};
  return String(content)
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.startsWith('## '))
    .map((line) => {
      const text = line.replace(/^##\s+/, '');
      const base = slugifyHeading(text) || 'section';
      const count = counts[base] || 0;
      counts[base] = count + 1;
      return { id: count === 0 ? base : `${base}-${count}`, text };
    });
}

export function prepareArticleHtml(content = '') {
  const sanitized = sanitizeHtml(content);
  if (typeof DOMParser === 'undefined') return { html: sanitized, headings: [] };

  const doc = new DOMParser().parseFromString(`<div id="__npt_article">${sanitized}</div>`, 'text/html');
  const root = doc.getElementById('__npt_article');
  if (!root) return { html: sanitized, headings: [] };

  root.querySelectorAll('table').forEach((table) => {
    if (table.parentElement?.classList.contains('article-table-wrap')) return;
    const wrapper = doc.createElement('div');
    wrapper.className = 'article-table-wrap';
    wrapper.setAttribute('role', 'region');
    wrapper.setAttribute('tabindex', '0');
    const captionText = (table.querySelector('caption')?.textContent || '').trim();
    wrapper.setAttribute('aria-label', captionText ? `Table: ${captionText}` : 'Scrollable data table');
    table.replaceWith(wrapper);
    wrapper.appendChild(table);
  });

  const headings = [];
  const counts = {};
  root.querySelectorAll('h2').forEach((heading) => {
    const text = (heading.textContent || '').trim();
    if (!text) return;
    const base = slugifyHeading(text) || 'section';
    const count = counts[base] || 0;
    counts[base] = count + 1;
    const id = count === 0 ? base : `${base}-${count}`;
    heading.id = id;
    headings.push({ id, text });
  });

  return { html: root.innerHTML, headings };
}
