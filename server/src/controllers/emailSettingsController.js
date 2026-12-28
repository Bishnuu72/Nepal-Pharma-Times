import { env } from '../config/env.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  getEmailSettings,
  saveEmailSettings,
  normalizeEmailList,
} from '../utils/emailSettings.js';
import { isSmtpConfigured, sendEmail } from '../services/emailService.js';

function smtpStatus() {
  return {
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.secure,
    user: env.smtp.user,
    fromName: env.smtp.fromName,
    configured: isSmtpConfigured(),
  };
}

export const getEmailSettingsConfig = asyncHandler(async (_req, res) => {
  const settings = await getEmailSettings();
  res.json({ success: true, data: settings, smtp: smtpStatus() });
});

export const updateEmailSettingsConfig = asyncHandler(async (req, res) => {
  const { inquiryRecipients, jobRecipients, senderName } = req.body || {};
  const inquiryList = normalizeEmailList(inquiryRecipients, []);
  const jobList = normalizeEmailList(jobRecipients, []);

  if (inquiryList.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Enter at least one valid email address for inquiry notifications.',
    });
  }
  if (jobList.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Enter at least one valid email address for job application notifications.',
    });
  }

  const settings = await saveEmailSettings({
    inquiryRecipients: inquiryList,
    jobRecipients: jobList,
    senderName,
  });

  res.json({
    success: true,
    message: 'Email notification settings saved.',
    data: settings,
    smtp: smtpStatus(),
  });
});

export const sendTestEmail = asyncHandler(async (_req, res) => {
  if (!isSmtpConfigured()) {
    return res.status(400).json({
      success: false,
      message: 'SMTP_APP_PASSWORD is not set. Add your Gmail App Password to server/.env and restart the server.',
    });
  }

  const settings = await getEmailSettings();
  const recipients = [...new Set([...settings.inquiryRecipients, ...settings.jobRecipients])];
  const result = await sendEmail({
    to: recipients,
    fromName: settings.senderName,
    subject: 'SMTP test — Nepal Pharma Times notifications',
    text: 'Your Nepal Pharma Times email notifications are configured correctly. This is a test message.',
    html: `<p style="font-family:Arial,sans-serif;font-size:14px;line-height:1.7;color:#0f172a;">Your <strong>Nepal Pharma Times</strong> email notifications are configured correctly. This is a test message sent to:</p><p style="font-family:Arial,sans-serif;font-size:13px;color:#16627a;">${recipients.join(', ')}</p>`,
  });

  if (!result.sent) {
    return res.status(502).json({
      success: false,
      message: 'Could not send the test email. Check SMTP_USER and the Gmail App Password in server/.env.',
    });
  }

  res.json({
    success: true,
    message: `Test email sent to ${recipients.join(', ')}.`,
    data: { accepted: result.accepted || recipients },
  });
});
