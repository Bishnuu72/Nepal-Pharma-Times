import fs from 'fs';
import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

let cachedTransporter = null;
let cachedTransportKey = '';

export function isSmtpConfigured() {
  return Boolean(env.smtp.user && env.smtp.appPassword);
}

export function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function escapeHtmlWithLineBreaks(value = '') {
  return escapeHtml(value).replace(/\r?\n/g, '<br />');
}

function getTransporter() {
  const key = `${env.smtp.host}|${env.smtp.port}|${env.smtp.secure}|${env.smtp.user}`;
  if (cachedTransporter && cachedTransportKey === key) return cachedTransporter;

  cachedTransporter = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.secure,
    auth: {
      user: env.smtp.user,
      pass: env.smtp.appPassword,
    },
    connectionTimeout: 12000,
    greetingTimeout: 12000,
    socketTimeout: 20000,
  });
  cachedTransportKey = key;
  return cachedTransporter;
}

function normalizeRecipients(to) {
  const list = Array.isArray(to) ? to : [to];
  return [...new Set(list.map((item) => String(item || '').trim()).filter(Boolean))];
}

export async function sendEmail({ to, subject, html, text, replyTo, attachments = [], fromName }) {
  const recipients = normalizeRecipients(to);
  if (recipients.length === 0) {
    return { sent: false, reason: 'no_recipients' };
  }
  if (!isSmtpConfigured()) {
    console.warn('[Email] SMTP_APP_PASSWORD is not configured in server/.env; email was not sent.');
    return { sent: false, reason: 'not_configured' };
  }

  const safeFromName =
    String(fromName || env.smtp.fromName || 'Nepal Pharma Times').replace(/["\r\n]/g, '').trim().slice(0, 120) ||
    'Nepal Pharma Times';
  const validAttachments = attachments.filter((item) => item?.path && fs.existsSync(item.path));

  try {
    const info = await getTransporter().sendMail({
      from: `"${safeFromName}" <${env.smtp.user}>`,
      to: recipients.join(', '),
      replyTo: replyTo || undefined,
      subject,
      text,
      html,
      attachments: validAttachments,
    });
    return { sent: true, messageId: info.messageId, accepted: info.accepted };
  } catch (err) {
    console.error('[Email] Failed to send message:', err.message);
    return { sent: false, reason: 'send_failed' };
  }
}

export function buildEmailShell({ preheader = '', title, rows = [], message = '', footer = '' }) {
  const rowsHtml = rows
    .filter((row) => row && row.value !== undefined && row.value !== null && String(row.value).trim() !== '')
    .map(
      (row) => `
        <tr>
          <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;color:#64748b;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;width:34%;vertical-align:top;">${escapeHtml(row.label)}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;color:#0f172a;font-size:13px;line-height:1.6;vertical-align:top;">${row.html ? row.value : escapeHtmlWithLineBreaks(row.value)}</td>
        </tr>`
    )
    .join('');

  return `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#f0f4f7;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
    <span style="display:none!important;opacity:0;color:transparent;height:0;width:0;overflow:hidden;">${escapeHtml(preheader)}</span>
    <div style="max-width:640px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #dbe6ec;">
      <div style="background:linear-gradient(135deg,#094454,#16627a);padding:22px 24px;color:#ffffff;">
        <div style="font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#b7f4dc;">Nepal Pharma Times</div>
        <div style="margin-top:6px;font-size:20px;font-weight:800;line-height:1.3;">${escapeHtml(title)}</div>
      </div>
      <div style="padding:22px 24px;">
        ${message ? `<div style="margin:0 0 16px;font-size:13px;line-height:1.7;color:#334155;">${message}</div>` : ''}
        ${rowsHtml ? `<table role="presentation" style="width:100%;border-collapse:collapse;border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;">${rowsHtml}</table>` : ''}
      </div>
      <div style="padding:14px 24px;background:#f8fafc;border-top:1px solid #e2e8f0;font-size:11px;color:#64748b;line-height:1.6;">
        ${footer || 'This notification was sent from the Nepal Pharma Times website.'}
      </div>
    </div>
  </body>
</html>`;
}
