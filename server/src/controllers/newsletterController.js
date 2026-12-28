import crypto from 'crypto';
import { env } from '../config/env.js';
import { query } from '../config/db.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { parseJsonField } from '../utils/parseJson.js';
import { getEmailSettings } from '../utils/emailSettings.js';
import { isSmtpConfigured, sendEmail } from '../services/emailService.js';
import {
  NEWSLETTER_TEMPLATES,
  normalizeNewsletterCampaign,
  renderNewsletterHtml,
  renderNewsletterText,
} from '../utils/newsletterTemplate.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_CONTENT_TYPES = new Set(['news', 'study', 'blog', 'research']);
const VALID_SOURCES = new Set(['footer', 'home_sidebar']);

function normalizeEmail(value) {
  const email = String(value || '').trim().toLowerCase();
  if (!email || email.length > 190 || !EMAIL_REGEX.test(email)) return '';
  return email;
}

function formatSubscriber(row) {
  return {
    id: row.id,
    email: row.email,
    status: row.status,
    source: row.source,
    subscribedAt: row.subscribed_at,
    unsubscribedAt: row.unsubscribed_at,
    createdAt: row.created_at,
  };
}

function formatCampaign(row) {
  const featuredItems = parseJsonField(row.featured_items, []);
  return {
    id: row.id,
    subject: row.subject,
    preheader: row.preheader || '',
    category: row.category || 'general',
    headline: row.headline || '',
    intro: row.intro || '',
    body: row.body || '',
    featuredItems: Array.isArray(featuredItems) ? featuredItems : [],
    ctaLabel: row.cta_label || '',
    ctaUrl: row.cta_url || '',
    status: row.status,
    recipientCount: Number(row.recipient_count || 0),
    sentCount: Number(row.sent_count || 0),
    failedCount: Number(row.failed_count || 0),
    lastError: row.last_error || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    sentAt: row.sent_at,
  };
}

function publicBaseUrl() {
  return String(env.clientUrl || 'http://localhost:5173').replace(/\/+$/, '');
}

async function getNewsletterSiteInfo() {
  const rows = await query(
    "SELECT content_value FROM site_contents WHERE content_key = 'general' LIMIT 1"
  );
  const general = parseJsonField(rows[0]?.content_value, {});
  return {
    siteName: general.siteName || 'Nepal Pharma Times',
    logoUrl: general.logoUrl || '/Nepal Pharma Times Logo.png',
    footerAddress: general.footerAddress || 'Bijulibazar, Kathmandu, Nepal',
    footerEmail: general.footerEmail || 'info@nepalpharmatimes.com.np',
    footerSocials: general.footerSocials || {},
  };
}

function plainSummary(value, maxLength = 190) {
  const text = String(value || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 3)}...`;
}

async function loadContentOptions(type) {
  if (type === 'news') {
    const rows = await query(
      `SELECT id, title, category, authority, publish_date, excerpt, image
       FROM news_notices
       WHERE is_active = 1
       ORDER BY created_at DESC, id DESC
       LIMIT 12`
    );
    return rows.map((row) => ({
      id: `news-${row.id}`,
      type: 'news',
      title: row.title,
      summary: plainSummary(row.excerpt),
      url: `/news/${row.id}`,
      tag: row.category || 'News & Notice',
      meta: [row.publish_date, row.authority].filter(Boolean).join(' · '),
      image: row.image || '',
    }));
  }

  if (type === 'blog') {
    const rows = await query(
      `SELECT id, title, slug, category, author, publish_date, excerpt, cover_image
       FROM blogs
       WHERE is_published = 1 AND submission_status = 'approved'
       ORDER BY is_featured DESC, created_at DESC, id DESC
       LIMIT 12`
    );
    return rows.map((row) => ({
      id: `blog-${row.id}`,
      type: 'blog',
      title: row.title,
      summary: plainSummary(row.excerpt),
      url: `/blog/${encodeURIComponent(row.slug)}`,
      tag: row.category || 'Blog',
      meta: [row.author, row.publish_date].filter(Boolean).join(' · '),
      image: row.cover_image || '',
    }));
  }

  if (type === 'research') {
    const rows = await query(
      `SELECT id, title, author, category, publish_date, summary, image
       FROM research_papers
       WHERE is_active = 1
       ORDER BY created_at DESC, id DESC
       LIMIT 12`
    );
    return rows.map((row) => ({
      id: `research-${row.id}`,
      type: 'research',
      title: row.title,
      summary: plainSummary(row.summary),
      url: `/research/${row.id}`,
      tag: row.category || 'Research Paper',
      meta: [row.author, row.publish_date].filter(Boolean).join(' · '),
      image: row.image || '',
    }));
  }

  if (type === 'study') {
    const rows = await query(
      `SELECT id, slug, tab_label, tab_sub, title, subtitle, badge, overview
       FROM study_materials
       ORDER BY display_order ASC, id ASC
       LIMIT 12`
    );
    return rows.map((row) => ({
      id: `study-${row.id}`,
      type: 'study',
      title: row.title,
      summary: plainSummary(row.subtitle || row.overview),
      url: `/study-materials?section=${encodeURIComponent(row.slug)}`,
      tag: row.tab_label || row.badge || 'Study Materials',
      meta: row.tab_sub || row.badge || '',
      image: '',
    }));
  }

  return [];
}

export const subscribeNewsletter = asyncHandler(async (req, res) => {
  const email = normalizeEmail(req.body?.email);
  if (!email) {
    return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
  }
  const requestedSource = String(req.body?.source || '').trim().toLowerCase();
  const source = VALID_SOURCES.has(requestedSource) ? requestedSource : 'footer';

  const existingRows = await query(
    'SELECT id, email, status FROM newsletter_subscribers WHERE email = ? LIMIT 1',
    [email]
  );
  const existing = existingRows[0];
  const token = crypto.randomBytes(24).toString('hex');

  if (existing) {
    if (existing.status === 'subscribed') {
      return res.json({
        success: true,
        alreadySubscribed: true,
        message: "You're already subscribed to Nepal Pharma Times updates.",
        data: { email },
      });
    }

    await query(
      `UPDATE newsletter_subscribers
       SET status = 'subscribed', token = ?, source = ?, subscribed_at = NOW(), unsubscribed_at = NULL
       WHERE id = ?`,
      [token, source, existing.id]
    );
    return res.json({
      success: true,
      message: 'Welcome back! Your newsletter subscription is active again.',
      data: { email },
    });
  }

  try {
    await query(
      `INSERT INTO newsletter_subscribers (email, status, token, source)
       VALUES (?, 'subscribed', ?, ?)`,
      [email, token, source]
    );
  } catch (err) {
    if (err?.code === 'ER_DUP_ENTRY') {
      return res.json({
        success: true,
        alreadySubscribed: true,
        message: "You're already subscribed to Nepal Pharma Times updates.",
        data: { email },
      });
    }
    throw err;
  }

  return res.status(201).json({
    success: true,
    message: "You're subscribed! Watch your inbox for Nepal Pharma Times updates.",
    data: { email },
  });
});

export const unsubscribeNewsletter = asyncHandler(async (req, res) => {
  const token = String(req.body?.token || '').trim();
  if (!token || token.length > 80) {
    return res.status(400).json({ success: false, message: 'This unsubscribe link is invalid.' });
  }

  const rows = await query(
    'SELECT id, email, status FROM newsletter_subscribers WHERE token = ? LIMIT 1',
    [token]
  );
  const subscriber = rows[0];
  if (!subscriber) {
    return res
      .status(404)
      .json({ success: false, message: 'This unsubscribe link is invalid or has expired.' });
  }

  if (subscriber.status !== 'unsubscribed') {
    await query(
      `UPDATE newsletter_subscribers
       SET status = 'unsubscribed', unsubscribed_at = NOW()
       WHERE id = ?`,
      [subscriber.id]
    );
  }

  return res.json({
    success: true,
    message: 'You have been unsubscribed from Nepal Pharma Times newsletters.',
    data: { email: subscriber.email },
  });
});

export const getNewsletterAdminOverview = asyncHandler(async (_req, res) => {
  const [subscriberRows, campaignRows, emailSettings] = await Promise.all([
    query('SELECT * FROM newsletter_subscribers ORDER BY subscribed_at DESC, id DESC'),
    query('SELECT * FROM newsletter_campaigns ORDER BY created_at DESC, id DESC'),
    getEmailSettings(),
  ]);

  const subscribers = subscriberRows.map(formatSubscriber);
  const campaigns = campaignRows.map(formatCampaign);

  return res.json({
    success: true,
    data: {
      subscribers,
      campaigns,
      templates: NEWSLETTER_TEMPLATES,
      stats: {
        activeSubscribers: subscribers.filter((item) => item.status === 'subscribed').length,
        unsubscribed: subscribers.filter((item) => item.status === 'unsubscribed').length,
        totalSubscribers: subscribers.length,
        sentCampaigns: campaigns.filter((item) => item.status === 'sent').length,
        draftCampaigns: campaigns.filter((item) => item.status === 'draft').length,
      },
      smtp: {
        configured: isSmtpConfigured(),
        fromName: emailSettings.senderName,
      },
    },
  });
});

export const getNewsletterContentOptions = asyncHandler(async (req, res) => {
  const type = String(req.query?.type || '').trim().toLowerCase();
  if (!VALID_CONTENT_TYPES.has(type)) {
    return res.status(400).json({
      success: false,
      message: 'Choose a valid content type: news, study, blog, or research.',
    });
  }
  const items = await loadContentOptions(type);
  return res.json({ success: true, data: items });
});

export const previewNewsletterCampaign = asyncHandler(async (req, res) => {
  const campaign = normalizeNewsletterCampaign(req.body || {});
  const siteInfo = await getNewsletterSiteInfo();
  const baseUrl = publicBaseUrl();
  const html = renderNewsletterHtml(campaign, {
    siteUrl: baseUrl,
    siteInfo,
    unsubscribeUrl: `${baseUrl}/newsletter/unsubscribe?token=preview`,
    issueDate: new Date(),
  });
  return res.json({ success: true, data: { html } });
});

export const createNewsletterCampaign = asyncHandler(async (req, res) => {
  const campaign = normalizeNewsletterCampaign(req.body || {});
  if (!campaign.subject) {
    return res.status(400).json({ success: false, message: 'Newsletter subject is required.' });
  }

  const result = await query(
    `INSERT INTO newsletter_campaigns
      (subject, preheader, category, headline, intro, body, featured_items, cta_label, cta_url, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      campaign.subject,
      campaign.preheader,
      campaign.category,
      campaign.headline,
      campaign.intro,
      campaign.body,
      JSON.stringify(campaign.featuredItems),
      campaign.ctaLabel,
      campaign.ctaUrl,
      req.user?.id || null,
    ]
  );

  const rows = await query('SELECT * FROM newsletter_campaigns WHERE id = ? LIMIT 1', [
    result.insertId,
  ]);
  return res.status(201).json({
    success: true,
    message: 'Newsletter draft saved.',
    data: formatCampaign(rows[0]),
  });
});

export const updateNewsletterCampaign = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existingRows = await query('SELECT * FROM newsletter_campaigns WHERE id = ? LIMIT 1', [id]);
  const existing = existingRows[0];
  if (!existing) {
    return res.status(404).json({ success: false, message: 'Newsletter campaign not found.' });
  }
  if (existing.status === 'sent') {
    return res
      .status(400)
      .json({ success: false, message: 'Sent newsletters cannot be edited. Duplicate it as a draft instead.' });
  }
  if (existing.status === 'sending') {
    return res
      .status(409)
      .json({ success: false, message: 'This newsletter is currently being sent.' });
  }

  const campaign = normalizeNewsletterCampaign(req.body || {});
  if (!campaign.subject) {
    return res.status(400).json({ success: false, message: 'Newsletter subject is required.' });
  }

  await query(
    `UPDATE newsletter_campaigns
     SET subject = ?, preheader = ?, category = ?, headline = ?, intro = ?, body = ?,
         featured_items = ?, cta_label = ?, cta_url = ?, status = 'draft', last_error = ''
     WHERE id = ?`,
    [
      campaign.subject,
      campaign.preheader,
      campaign.category,
      campaign.headline,
      campaign.intro,
      campaign.body,
      JSON.stringify(campaign.featuredItems),
      campaign.ctaLabel,
      campaign.ctaUrl,
      id,
    ]
  );

  const rows = await query('SELECT * FROM newsletter_campaigns WHERE id = ? LIMIT 1', [id]);
  return res.json({
    success: true,
    message: 'Newsletter draft updated.',
    data: formatCampaign(rows[0]),
  });
});

export const deleteNewsletterCampaign = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const rows = await query('SELECT id, status FROM newsletter_campaigns WHERE id = ? LIMIT 1', [id]);
  const campaign = rows[0];
  if (!campaign) {
    return res.status(404).json({ success: false, message: 'Newsletter campaign not found.' });
  }
  if (campaign.status === 'sent') {
    return res
      .status(400)
      .json({ success: false, message: 'Sent newsletters are kept in history and cannot be deleted.' });
  }
  if (campaign.status === 'sending') {
    return res
      .status(409)
      .json({ success: false, message: 'This newsletter is currently being sent.' });
  }

  await query('DELETE FROM newsletter_campaigns WHERE id = ?', [id]);
  return res.json({ success: true, message: 'Newsletter campaign deleted.' });
});

export const sendNewsletterCampaign = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const rows = await query('SELECT * FROM newsletter_campaigns WHERE id = ? LIMIT 1', [id]);
  const campaignRow = rows[0];
  if (!campaignRow) {
    return res.status(404).json({ success: false, message: 'Newsletter campaign not found.' });
  }
  if (campaignRow.status === 'sent') {
    return res
      .status(400)
      .json({ success: false, message: 'This newsletter has already been sent.' });
  }
  if (campaignRow.status === 'sending') {
    return res
      .status(409)
      .json({ success: false, message: 'This newsletter is already being sent.' });
  }

  const campaign = normalizeNewsletterCampaign(formatCampaign(campaignRow));
  if (!campaign.subject) {
    return res.status(400).json({ success: false, message: 'Newsletter subject is required.' });
  }
  if (!isSmtpConfigured()) {
    return res.status(400).json({
      success: false,
      message: 'Email delivery is not configured. Add SMTP_APP_PASSWORD in server/.env and restart the API server.',
    });
  }

  const subscriberRows = await query(
    `SELECT id, email, token
     FROM newsletter_subscribers
     WHERE status = 'subscribed'
     ORDER BY id ASC`
  );
  if (subscriberRows.length === 0) {
    return res
      .status(400)
      .json({ success: false, message: 'There are no active subscribers to send this newsletter to.' });
  }

  const claim = await query(
    `UPDATE newsletter_campaigns
     SET status = 'sending', recipient_count = ?, sent_count = 0, failed_count = 0, last_error = ''
     WHERE id = ? AND status IN ('draft', 'failed')`,
    [subscriberRows.length, id]
  );
  if (!claim.affectedRows) {
    return res
      .status(409)
      .json({ success: false, message: 'This newsletter could not be queued for sending.' });
  }

  const [siteInfo, emailSettings] = await Promise.all([
    getNewsletterSiteInfo(),
    getEmailSettings(),
  ]);
  const baseUrl = publicBaseUrl();
  const replyTo = normalizeEmail(siteInfo.footerEmail) || undefined;
  let sentCount = 0;
  let failedCount = 0;
  let lastReason = '';

  try {
    for (let index = 0; index < subscriberRows.length; index += 5) {
      const batch = subscriberRows.slice(index, index + 5);
      const results = await Promise.all(
        batch.map(async (subscriber) => {
          const unsubscribeUrl = `${baseUrl}/newsletter/unsubscribe?token=${encodeURIComponent(subscriber.token)}`;
          const html = renderNewsletterHtml(campaign, {
            siteUrl: baseUrl,
            siteInfo,
            unsubscribeUrl,
            issueDate: new Date(),
          });
          const text = renderNewsletterText(campaign, {
            siteUrl: baseUrl,
            unsubscribeUrl,
            issueDate: new Date(),
          });
          const result = await sendEmail({
            to: subscriber.email,
            subject: campaign.subject,
            html,
            text,
            replyTo,
            fromName: emailSettings.senderName,
          });
          return result;
        })
      );

      results.forEach((result) => {
        if (result.sent) {
          sentCount += 1;
        } else {
          failedCount += 1;
          if (!lastReason && result.reason) lastReason = result.reason;
        }
      });

      await query(
        `UPDATE newsletter_campaigns
         SET recipient_count = ?, sent_count = ?, failed_count = ?
         WHERE id = ?`,
        [subscriberRows.length, sentCount, failedCount, id]
      );
    }
  } catch (err) {
    const message = String(err?.message || 'Newsletter delivery failed.').slice(0, 480);
    await query(
      `UPDATE newsletter_campaigns
       SET status = 'failed', recipient_count = ?, sent_count = ?, failed_count = ?, last_error = ?
       WHERE id = ?`,
      [subscriberRows.length, sentCount, failedCount, message, id]
    );
    throw err;
  }

  const finalStatus = sentCount > 0 ? 'sent' : 'failed';
  const lastError =
    failedCount > 0
      ? `Failed to deliver to ${failedCount} subscriber${failedCount === 1 ? '' : 's'}${
          lastReason ? ` (${lastReason})` : ''
        }.`
      : '';

  await query(
    `UPDATE newsletter_campaigns
     SET status = ?, recipient_count = ?, sent_count = ?, failed_count = ?, last_error = ?, sent_at = ?
     WHERE id = ?`,
    [
      finalStatus,
      subscriberRows.length,
      sentCount,
      failedCount,
      lastError,
      sentCount > 0 ? new Date() : null,
      id,
    ]
  );

  const updatedRows = await query('SELECT * FROM newsletter_campaigns WHERE id = ? LIMIT 1', [id]);
  const updated = formatCampaign(updatedRows[0]);
  const total = subscriberRows.length;

  if (sentCount === 0) {
    return res.status(502).json({
      success: false,
      message: 'Could not deliver the newsletter. Check the SMTP settings and try again.',
      data: updated,
    });
  }

  return res.json({
    success: true,
    message:
      failedCount > 0
        ? `Newsletter sent to ${sentCount} of ${total} subscribers; ${failedCount} failed.`
        : `Newsletter sent to ${sentCount} subscriber${sentCount === 1 ? '' : 's'}.`,
    data: updated,
  });
});

export const deleteNewsletterSubscriber = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const result = await query('DELETE FROM newsletter_subscribers WHERE id = ?', [id]);
  if (!result.affectedRows) {
    return res.status(404).json({ success: false, message: 'Subscriber not found.' });
  }
  return res.json({ success: true, message: 'Subscriber removed.' });
});
