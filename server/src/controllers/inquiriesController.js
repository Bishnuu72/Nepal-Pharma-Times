import { query } from '../config/db.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getEmailSettings } from '../utils/emailSettings.js';
import {
  sendEmail,
  buildEmailShell,
  escapeHtml,
} from '../services/emailService.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const createInquiry = asyncHandler(async (req, res) => {
  const name = String(req.body?.name || '').trim();
  const email = String(req.body?.email || '').trim().toLowerCase();
  const organization = String(req.body?.organization || '').trim();
  const inquiryType = String(req.body?.inquiryType || 'Editorial Inquiry').trim();
  const message = String(req.body?.message || '').trim();

  if (!name || !email || !message) {
    return res.status(400).json({
      success: false,
      message: 'Name, email, and message are required.',
    });
  }
  if (name.length > 150) {
    return res.status(400).json({ success: false, message: 'Name must be 150 characters or fewer.' });
  }
  if (!EMAIL_REGEX.test(email) || email.length > 190) {
    return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
  }
  if (organization.length > 200) {
    return res.status(400).json({ success: false, message: 'Organization must be 200 characters or fewer.' });
  }
  if (inquiryType.length > 100) {
    return res.status(400).json({ success: false, message: 'Inquiry type must be 100 characters or fewer.' });
  }
  if (message.length > 5000) {
    return res.status(400).json({ success: false, message: 'Message must be 5000 characters or fewer.' });
  }

  const result = await query(
    `INSERT INTO inquiries (name, email, organization, inquiry_type, message)
     VALUES (?, ?, ?, ?, ?)`,
    [name, email, organization, inquiryType, message]
  );

  let emailSent = false;
  try {
    const settings = await getEmailSettings();
    const submittedAt = new Date().toLocaleString('en-US', {
      timeZone: 'Asia/Kathmandu',
      dateStyle: 'medium',
      timeStyle: 'short',
    });
    const html = buildEmailShell({
      preheader: `${inquiryType} from ${name}`,
      title: 'New Website Inquiry',
      message: 'A new inquiry has been submitted through the About / Editorial Desk contact form on Nepal Pharma Times.',
      rows: [
        { label: 'Name', value: name },
        { label: 'Email', value: email },
        { label: 'Organization', value: organization || '—' },
        { label: 'Inquiry Type', value: inquiryType },
        { label: 'Received', value: submittedAt },
        {
          label: 'Message',
          value: `<div style="white-space:pre-wrap;">${escapeHtml(message)}</div>`,
          html: true,
        },
      ],
      footer: 'Reply directly to this email to respond to the sender. The inquiry is also stored in the admin Inquiries dashboard.',
    });

    const emailResult = await sendEmail({
      to: settings.inquiryRecipients,
      fromName: settings.senderName,
      replyTo: email,
      subject: `New inquiry: ${inquiryType} — ${name}`,
      text: `New website inquiry from ${name} <${email}>\nOrganization: ${organization || '—'}\nType: ${inquiryType}\nReceived: ${submittedAt}\n\n${message}`,
      html,
    });
    emailSent = Boolean(emailResult.sent);
  } catch (err) {
    console.error('[Inquiry] Notification email error:', err.message);
  }

  return res.status(201).json({
    success: true,
    message: 'Your inquiry has been received by the editorial desk.',
    data: { id: result.insertId, emailSent },
  });
});

export const getInquiries = asyncHandler(async (_req, res) => {
  const rows = await query('SELECT * FROM inquiries ORDER BY created_at DESC');
  res.json({
    success: true,
    data: rows.map((r) => ({
      id: r.id,
      name: r.name,
      email: r.email,
      organization: r.organization,
      inquiryType: r.inquiry_type,
      message: r.message,
      status: r.status,
      createdAt: r.created_at,
    })),
  });
});

export const updateInquiryStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const allowed = new Set(['new', 'read', 'replied', 'archived']);
  if (!allowed.has(status)) {
    return res.status(400).json({ success: false, message: 'Invalid inquiry status.' });
  }
  await query('UPDATE inquiries SET status = ? WHERE id = ?', [status, req.params.id]);
  res.json({ success: true, message: 'Inquiry status updated.' });
});

export const deleteInquiry = asyncHandler(async (req, res) => {
  await query('DELETE FROM inquiries WHERE id = ?', [req.params.id]);
  res.json({ success: true, message: 'Inquiry deleted.' });
});
