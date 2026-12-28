import { query } from '../config/db.js';
import { parseJsonField } from './parseJson.js';

export const EMAIL_SETTINGS_KEY = 'emailSettings';
export const DEFAULT_INQUIRY_RECIPIENTS = ['earthmovers72@gmail.com'];
export const DEFAULT_JOB_RECIPIENTS = ['earthmovers72@gmail.com'];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmailList(input, fallback = []) {
  let items = [];
  if (Array.isArray(input)) {
    items = input;
  } else if (typeof input === 'string') {
    items = input.split(/[\n,;]+/);
  }

  const normalized = [];
  for (const item of items) {
    const email = String(item || '').trim().toLowerCase();
    if (!email || !EMAIL_REGEX.test(email) || email.length > 190) continue;
    if (!normalized.includes(email)) normalized.push(email);
  }
  if (normalized.length === 0) return [...fallback];
  return normalized.slice(0, 20);
}

export function normalizeEmailSettings(raw = {}) {
  const data = raw && typeof raw === 'object' ? raw : {};
  return {
    inquiryRecipients: normalizeEmailList(data.inquiryRecipients, DEFAULT_INQUIRY_RECIPIENTS),
    jobRecipients: normalizeEmailList(data.jobRecipients, DEFAULT_JOB_RECIPIENTS),
    senderName: String(data.senderName || 'Nepal Pharma Times').trim().slice(0, 120) || 'Nepal Pharma Times',
  };
}

export async function getEmailSettings() {
  const rows = await query(
    'SELECT content_value FROM site_contents WHERE content_key = ? LIMIT 1',
    [EMAIL_SETTINGS_KEY]
  );
  if (!rows[0]) return normalizeEmailSettings({});
  return normalizeEmailSettings(parseJsonField(rows[0].content_value, {}));
}

export async function saveEmailSettings(payload) {
  const settings = normalizeEmailSettings(payload);
  await query(
    `INSERT INTO site_contents (content_key, content_value)
     VALUES (?, ?)
     ON DUPLICATE KEY UPDATE content_value = VALUES(content_value)`,
    [EMAIL_SETTINGS_KEY, JSON.stringify(settings)]
  );
  return settings;
}
