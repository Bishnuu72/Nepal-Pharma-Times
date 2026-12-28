export const NEWSLETTER_TEMPLATES = [
  {
    key: 'news',
    label: 'News & Notice',
    eyebrow: 'Newsroom Briefing',
    description: 'Regulatory circulars, policy updates and industry headlines.',
    accent: '#16627a',
    accentDark: '#0e586c',
    soft: '#e8f3f6',
    ctaLabel: 'Read the latest news',
    ctaUrl: '/news',
  },
  {
    key: 'study',
    label: 'Study Materials',
    eyebrow: 'Study Desk',
    description: 'Syllabus guides, pharmacy resources and academic updates.',
    accent: '#5d8557',
    accentDark: '#476b42',
    soft: '#eef5ea',
    ctaLabel: 'Explore study resources',
    ctaUrl: '/study-materials',
  },
  {
    key: 'blog',
    label: 'Blogs & Insights',
    eyebrow: 'Editorial Perspectives',
    description: 'Fresh commentary and long-form stories from the editorial desk.',
    accent: '#b45309',
    accentDark: '#92400e',
    soft: '#fef3c7',
    ctaLabel: 'Read the latest blogs',
    ctaUrl: '/blog',
  },
  {
    key: 'research',
    label: 'Research Papers',
    eyebrow: 'Research Digest',
    description: 'New papers, journal summaries and pharmaceutical research.',
    accent: '#4f46e5',
    accentDark: '#3730a3',
    soft: '#eef2ff',
    ctaLabel: 'Browse research papers',
    ctaUrl: '/research',
  },
  {
    key: 'general',
    label: 'General Update',
    eyebrow: 'From the Newsroom',
    description: 'Short announcements, notes and any other important information.',
    accent: '#e2572b',
    accentDark: '#c2410c',
    soft: '#fff1eb',
    ctaLabel: 'Visit Nepal Pharma Times',
    ctaUrl: '/',
  },
];

const TEMPLATE_MAP = new Map(NEWSLETTER_TEMPLATES.map((item) => [item.key, item]));
const MAX_FEATURED_ITEMS = 4;

function cleanLine(value, maxLength) {
  return String(value ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

function cleanMultiline(value, maxLength) {
  return String(value ?? '')
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
    .trim()
    .slice(0, maxLength);
}

function normalizeLink(value) {
  const raw = cleanLine(value, 600);
  if (!raw) return '';
  if (/^(https?:\/\/|mailto:|tel:)/i.test(raw)) return raw;
  if (/^data:image\/(png|jpe?g|gif|webp);base64,/i.test(raw)) return raw;
  if (/^[a-z][a-z0-9+.-]*:/i.test(raw)) return '';
  if (raw.startsWith('//')) return `https:${raw}`;
  if (raw.startsWith('/')) return raw;
  if (raw.startsWith('#')) return raw;
  return `https://${raw}`;
}

export function normalizeFeaturedItems(value) {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const title = cleanLine(item.title, 220);
      if (!title) return null;
      return {
        title,
        summary: cleanMultiline(item.summary, 500),
        url: normalizeLink(item.url),
        tag: cleanLine(item.tag, 80),
        meta: cleanLine(item.meta, 140),
        image: normalizeLink(item.image),
      };
    })
    .filter(Boolean)
    .slice(0, MAX_FEATURED_ITEMS);
}

export function getNewsletterTemplate(key) {
  return TEMPLATE_MAP.get(String(key || '').trim()) || TEMPLATE_MAP.get('general');
}

export function normalizeNewsletterCampaign(raw = {}) {
  const data = raw && typeof raw === 'object' ? raw : {};
  const category = TEMPLATE_MAP.has(String(data.category || '').trim())
    ? String(data.category).trim()
    : 'general';
  return {
    subject: cleanLine(data.subject, 200),
    preheader: cleanLine(data.preheader, 300),
    category,
    headline: cleanLine(data.headline, 220),
    intro: cleanMultiline(data.intro, 1500),
    body: cleanMultiline(data.body, 8000),
    featuredItems: normalizeFeaturedItems(data.featuredItems),
    ctaLabel: cleanLine(data.ctaLabel, 80),
    ctaUrl: normalizeLink(data.ctaUrl),
  };
}

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeAttr(value = '') {
  return escapeHtml(value).replace(/`/g, '&#96;');
}

function normalizeBaseUrl(value) {
  return String(value || '')
    .trim()
    .replace(/\/+$/, '');
}

function resolveUrl(baseUrl, value) {
  const raw = normalizeLink(value);
  if (!raw) return '';
  if (/^(https?:\/\/|mailto:|tel:|#)/i.test(raw)) return raw;
  return `${baseUrl}${raw.startsWith('/') ? raw : `/${raw}`}`;
}

function resolveImageUrl(baseUrl, value) {
  const raw = normalizeLink(value);
  if (!raw) return '';
  if (/^https?:\/\//i.test(raw) || raw.startsWith('data:image/')) return raw;
  if (raw.startsWith('/')) return encodeURI(`${baseUrl}${raw}`);
  return '';
}

function formatIssueDate(value) {
  const date = value ? new Date(value) : new Date();
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

function multilineHtml(value) {
  return escapeHtml(value)
    .split(/\n{2,}/)
    .map((paragraph) => `<p style="margin:0 0 12px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.75;color:#334155;">${paragraph.replace(/\n/g, '<br />')}</p>`)
    .join('');
}

function socialLinksHtml(socials) {
  const labels = {
    facebook: 'Facebook',
    tiktok: 'TikTok',
    youtube: 'YouTube',
    linkedin: 'LinkedIn',
    x: 'X',
  };
  return Object.entries(socials && typeof socials === 'object' ? socials : {})
    .filter(([key, href]) => labels[key] && /^https?:\/\//i.test(String(href || '').trim()))
    .map(([key, href]) => {
      return `<a href="${escapeAttr(String(href).trim())}" style="color:#16627a;text-decoration:none;font-weight:700;">${escapeHtml(labels[key])}</a>`;
    })
    .join('<span style="color:#cbd5e1;">&nbsp;&nbsp;·&nbsp;&nbsp;</span>');
}

function featuredCardHtml(item, template, baseUrl) {
  const link = resolveUrl(baseUrl, item.url);
  const image = resolveImageUrl(baseUrl, item.image);
  const titleHtml = link
    ? `<a href="${escapeAttr(link)}" style="color:#0f172a;text-decoration:none;">${escapeHtml(item.title)}</a>`
    : escapeHtml(item.title);

  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;margin:0 0 16px;border:1px solid #e2e8f0;border-radius:16px;border-collapse:separate;overflow:hidden;background-color:#ffffff;">
      ${image ? `
      <tr>
        <td style="padding:0;line-height:0;background-color:#f1f5f9;">
          ${link ? `<a href="${escapeAttr(link)}" style="text-decoration:none;">` : ''}
          <img src="${escapeAttr(image)}" alt="${escapeAttr(item.title)}" width="620" style="display:block;width:100%;max-width:100%;height:auto;max-height:280px;object-fit:cover;border:0;outline:none;text-decoration:none;" />
          ${link ? '</a>' : ''}
        </td>
      </tr>` : ''}
      <tr>
        <td class="nl-card-content" style="padding:22px 24px 24px;">
          ${item.tag ? `<div style="margin:0 0 8px;font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:${template.accent};">${escapeHtml(item.tag)}</div>` : ''}
          <h2 class="nl-card-title" style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:21px;line-height:1.35;font-weight:700;color:#0f172a;">${titleHtml}</h2>
          ${item.meta ? `<div style="margin:8px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:1.5;color:#64748b;">${escapeHtml(item.meta)}</div>` : ''}
          ${item.summary ? `<p style="margin:10px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:13.5px;line-height:1.7;color:#475569;">${escapeHtml(item.summary)}</p>` : ''}
          ${link ? `<div style="margin:15px 0 0;"><a href="${escapeAttr(link)}" style="display:inline-block;font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:800;letter-spacing:.02em;color:${template.accent};text-decoration:none;">Read more <span style="font-family:Arial,Helvetica,sans-serif;">&rarr;</span></a></div>` : ''}
        </td>
      </tr>
    </table>`;
}

export function renderNewsletterHtml(
  campaignInput = {},
  { siteUrl = '', siteInfo = {}, unsubscribeUrl = '', issueDate } = {}
) {
  const campaign = normalizeNewsletterCampaign(campaignInput);
  const template = getNewsletterTemplate(campaign.category);
  const baseUrl = normalizeBaseUrl(siteUrl) || 'http://localhost:5173';
  const siteName = cleanLine(siteInfo.siteName, 120) || 'Nepal Pharma Times';
  const logoUrl = resolveImageUrl(baseUrl, siteInfo.logoUrl || '/Nepal Pharma Times Logo.png');
  const address = cleanLine(siteInfo.footerAddress, 180) || 'Bijulibazar, Kathmandu, Nepal';
  const footerEmail = cleanLine(siteInfo.footerEmail, 190) || 'info@nepalpharmatimes.com.np';
  const subject = campaign.subject || 'Nepal Pharma Times Newsletter';
  const headline = campaign.headline || campaign.subject || 'Updates from Nepal Pharma Times';
  const intro =
    campaign.intro ||
    'Here is your latest update from Nepal Pharma Times, covering the regulatory, academic and industry stories that matter to Nepal\'s pharmaceutical community.';
  const issue = formatIssueDate(issueDate);
  const preheader = campaign.preheader || campaign.intro || headline;
  const ctaLabel = campaign.ctaLabel || template.ctaLabel;
  const ctaUrl = resolveUrl(baseUrl, campaign.ctaUrl || template.ctaUrl);
  const safeUnsubscribe = unsubscribeUrl
    ? resolveUrl(baseUrl, unsubscribeUrl)
    : `${baseUrl}/newsletter/unsubscribe`;
  const socials = socialLinksHtml(siteInfo.footerSocials);
  const cards = campaign.featuredItems
    .map((item) => featuredCardHtml(item, template, baseUrl))
    .join('');
  const bodyHtml = campaign.body ? multilineHtml(campaign.body) : '';
  const year = new Date(issueDate || Date.now()).getFullYear();

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="x-apple-disable-message-reformatting" />
    <meta name="color-scheme" content="light" />
    <title>${escapeHtml(subject)}</title>
    <style>
      @media only screen and (max-width: 620px) {
        .nl-shell { padding: 0 !important; }
        .nl-container { width: 100% !important; border-radius: 0 !important; border-left: 0 !important; border-right: 0 !important; }
        .nl-header { padding: 24px 20px 28px !important; }
        .nl-headline { font-size: 27px !important; line-height: 1.25 !important; }
        .nl-content { padding: 24px 18px 28px !important; }
        .nl-card-content { padding: 18px !important; }
        .nl-card-title { font-size: 19px !important; }
        .nl-body { padding: 18px !important; }
        .nl-cta-cell { width: 100% !important; }
        .nl-cta { display: block !important; width: auto !important; text-align: center !important; }
        .nl-footer { padding: 22px 18px 26px !important; }
        .nl-brand-sub { display: none !important; }
      }
    </style>
  </head>
  <body style="margin:0;padding:0;background-color:#eef3f6;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;">
    <div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all;">${escapeHtml(preheader)}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;background-color:#eef3f6;">
      <tr>
        <td class="nl-shell" align="center" style="padding:28px 14px;">
          <table role="presentation" class="nl-container" width="680" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:680px;background-color:#ffffff;border:1px solid #dbe6ec;border-radius:24px;border-collapse:separate;overflow:hidden;box-shadow:0 18px 50px rgba(9,68,84,0.08);">
            <tr>
              <td style="height:6px;background-color:${template.accent};font-size:0;line-height:0;">&nbsp;</td>
            </tr>
            <tr>
              <td class="nl-header" style="padding:30px 36px 36px;background-color:#0b3c4a;background-image:linear-gradient(140deg,#062731 0%,#0e586c 58%,#16627a 100%);color:#ffffff;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;">
                  <tr>
                    <td style="vertical-align:middle;">
                      ${logoUrl ? `<span style="display:inline-block;padding:8px 12px;border-radius:12px;background-color:#ffffff;line-height:0;"><img src="${escapeAttr(logoUrl)}" alt="${escapeAttr(siteName)}" width="142" height="42" style="display:block;width:142px;height:42px;max-width:100%;border:0;outline:none;text-decoration:none;" /></span>` : `<span style="display:inline-block;margin-left:8px;vertical-align:middle;font-family:Arial,Helvetica,sans-serif;font-size:15px;font-weight:800;letter-spacing:-.01em;color:#ffffff;">${escapeHtml(siteName)}</span>`}
                    </td>
                    <td align="right" style="vertical-align:middle;">
                      <span style="display:inline-block;padding:5px 10px;border-radius:999px;border:1px solid rgba(255,255,255,0.2);background-color:rgba(255,255,255,0.12);font-family:Arial,Helvetica,sans-serif;font-size:9px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:#d8f5eb;">${escapeHtml(template.eyebrow)}</span>
                    </td>
                  </tr>
                </table>
                <div style="margin-top:38px;font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:800;letter-spacing:.22em;text-transform:uppercase;color:#9de7d5;">${escapeHtml(template.eyebrow)}</div>
                <h1 class="nl-headline" style="margin:10px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:36px;line-height:1.22;font-weight:700;letter-spacing:-.02em;color:#ffffff;">${escapeHtml(headline)}</h1>
                <p style="margin:14px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:14.5px;line-height:1.75;color:rgba(255,255,255,0.82);">${escapeHtml(intro)}</p>
                <div style="margin-top:22px;font-family:Arial,Helvetica,sans-serif;font-size:10.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:rgba(255,255,255,0.58);">${escapeHtml(issue)} &nbsp;·&nbsp; ${escapeHtml(template.label)}</div>
              </td>
            </tr>
            <tr>
              <td class="nl-content" style="padding:30px 34px 34px;background-color:#ffffff;">
                ${cards ? `
                <div style="margin:0 0 14px;font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:800;letter-spacing:.18em;text-transform:uppercase;color:#64748b;">Inside this issue</div>
                ${cards}` : ''}
                ${bodyHtml ? `
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;margin:${cards ? '8px' : '0'} 0 0;border-radius:14px;border-collapse:separate;overflow:hidden;background-color:#f7fafb;border-left:4px solid ${template.accent};">
                  <tr>
                    <td class="nl-body" style="padding:22px 24px;">
                      ${bodyHtml}
                    </td>
                  </tr>
                </table>` : ''}
                ${ctaUrl ? `
                <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:28px auto 0;">
                  <tr>
                    <td class="nl-cta-cell" align="center" bgcolor="${template.accent}" style="border-radius:999px;background-color:${template.accent};">
                      <a class="nl-cta" href="${escapeAttr(ctaUrl)}" style="display:inline-block;padding:14px 27px;border-radius:999px;font-family:Arial,Helvetica,sans-serif;font-size:12.5px;font-weight:800;letter-spacing:.01em;color:#ffffff;text-decoration:none;">${escapeHtml(ctaLabel)} &rarr;</a>
                    </td>
                  </tr>
                </table>` : ''}
              </td>
            </tr>
            <tr>
              <td class="nl-footer" style="padding:24px 34px 28px;background-color:#f6f8fa;border-top:1px solid #e2e8f0;">
                <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:11.5px;line-height:1.65;color:#64748b;">You are receiving this newsletter because you subscribed to ${escapeHtml(siteName)} updates.</p>
                ${socials ? `<p style="margin:10px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:1.6;color:#64748b;">${socials}</p>` : ''}
                <p style="margin:14px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:10.5px;line-height:1.65;color:#94a3b8;">&copy; ${year} ${escapeHtml(siteName)} &nbsp;·&nbsp; ${escapeHtml(address)} &nbsp;·&nbsp; ${escapeHtml(footerEmail)}</p>
                <p style="margin:8px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:1.6;color:#64748b;"><a href="${escapeAttr(baseUrl)}" style="color:${template.accent};font-weight:700;text-decoration:none;">Visit website</a> &nbsp;·&nbsp; <a href="${escapeAttr(safeUnsubscribe)}" style="color:#64748b;font-weight:700;text-decoration:underline;">Unsubscribe</a></p>
              </td>
            </tr>
          </table>
          <div style="margin:14px auto 0;max-width:680px;font-family:Arial,Helvetica,sans-serif;font-size:10px;line-height:1.5;color:#94a3b8;text-align:center;">Sent with care by ${escapeHtml(siteName)}.</div>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function renderNewsletterText(
  campaignInput = {},
  { siteUrl = '', unsubscribeUrl = '', issueDate } = {}
) {
  const campaign = normalizeNewsletterCampaign(campaignInput);
  const template = getNewsletterTemplate(campaign.category);
  const baseUrl = normalizeBaseUrl(siteUrl) || 'http://localhost:5173';
  const headline = campaign.headline || campaign.subject || 'Updates from Nepal Pharma Times';
  const intro = campaign.intro || 'Here is your latest update from Nepal Pharma Times.';
  const ctaLabel = campaign.ctaLabel || template.ctaLabel;
  const ctaUrl = resolveUrl(baseUrl, campaign.ctaUrl || template.ctaUrl);
  const safeUnsubscribe = unsubscribeUrl
    ? resolveUrl(baseUrl, unsubscribeUrl)
    : `${baseUrl}/newsletter/unsubscribe`;
  const lines = [
    'NEPAL PHARMA TIMES',
    template.eyebrow.toUpperCase(),
    '',
    headline,
    '',
    intro,
    '',
  ];
  if (campaign.featuredItems.length > 0) {
    lines.push('INSIDE THIS ISSUE');
    lines.push('');
    campaign.featuredItems.forEach((item) => {
      lines.push(item.title);
      if (item.meta) lines.push(item.meta);
      if (item.summary) lines.push(item.summary);
      const link = resolveUrl(baseUrl, item.url);
      if (link) lines.push(link);
      lines.push('');
    });
  }
  if (campaign.body) {
    lines.push(campaign.body);
    lines.push('');
  }
  if (ctaUrl) {
    lines.push(`${ctaLabel}: ${ctaUrl}`);
    lines.push('');
  }
  if (issueDate) {
    lines.push(formatIssueDate(issueDate));
  }
  lines.push(`You are receiving this newsletter because you subscribed to Nepal Pharma Times updates.`);
  lines.push(`Unsubscribe: ${safeUnsubscribe}`);
  return lines.join('\n');
}
