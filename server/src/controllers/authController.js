import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool, { query } from '../config/db.js';
import { env } from '../config/env.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getEmailSettings } from '../utils/emailSettings.js';
import {
  buildEmailShell,
  escapeHtml,
  isSmtpConfigured,
  sendEmail,
} from '../services/emailService.js';

const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_LENGTH = 128;
const RESET_CODE_TTL_MINUTES = 10;
const RESET_REQUEST_COOLDOWN_SECONDS = 60;
const RESET_MAX_ATTEMPTS = 5;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function signAdminToken(admin) {
  return jwt.sign(
    {
      id: admin.id,
      email: admin.email,
      name: admin.name,
      role: admin.role,
      isAdmin: true,
      tv: Number(admin.token_version) || 0,
    },
    env.jwt.secret,
    { expiresIn: env.jwt.expiresIn }
  );
}

function validateNewPassword(password) {
  if (!password || password.length < PASSWORD_MIN_LENGTH) {
    return `Password must be at least ${PASSWORD_MIN_LENGTH} characters long.`;
  }
  if (password.length > PASSWORD_MAX_LENGTH) {
    return `Password must be ${PASSWORD_MAX_LENGTH} characters or fewer.`;
  }
  return '';
}

function buildPasswordResetEmail({ admin, code, settings }) {
  const appName = 'Nepal Pharma Times';
  const html = buildEmailShell({
    preheader: `Your 6-digit admin password reset code expires in ${RESET_CODE_TTL_MINUTES} minutes.`,
    title: 'Reset your admin password',
    message: `
      <p style="margin:0 0 12px;">Hello ${escapeHtml(admin.name || 'Admin')},</p>
      <p style="margin:0 0 18px;">We received a request to reset the password for your ${escapeHtml(appName)} admin account.</p>
      <div style="margin:0 0 18px;padding:18px 12px;border-radius:12px;background:#eff7f9;border:1px solid #cfe3ea;text-align:center;">
        <div style="font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#52727c;margin-bottom:8px;">Verification code</div>
        <div style="font-size:34px;line-height:1.1;font-weight:800;letter-spacing:10px;padding-left:10px;color:#094454;">${escapeHtml(code)}</div>
      </div>
      <p style="margin:0 0 10px;">Enter this code on the reset page within <strong>${RESET_CODE_TTL_MINUTES} minutes</strong>. The code can be used only once.</p>
      <p style="margin:0;color:#64748b;font-size:12px;">If you did not request a password reset, you can safely ignore this email. Never share this code with anyone.</p>
    `,
    footer: `For security, this code expires automatically and cannot be reused. — ${appName} Admin`,
  });

  const text = [
    `Hello ${admin.name || 'Admin'},`,
    '',
    `We received a request to reset your ${appName} admin password.`,
    '',
    `Your 6-digit verification code is: ${code}`,
    '',
    `This code expires in ${RESET_CODE_TTL_MINUTES} minutes and can be used only once.`,
    'If you did not request a password reset, you can safely ignore this email. Never share this code with anyone.',
    '',
    `— ${appName} Admin`,
  ].join('\n');

  return { html, text, fromName: settings.senderName };
}

export const adminLogin = asyncHandler(async (req, res) => {
  const emailValue = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const passwordValue = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!emailValue || !passwordValue) {
    return res.status(400).json({ success: false, message: 'Email and password are required.' });
  }

  const rows = await query('SELECT * FROM admins WHERE LOWER(email) = ? LIMIT 1', [emailValue]);
  const admin = rows[0];
  if (!admin) {
    return res.status(401).json({ success: false, message: 'Invalid email or password.' });
  }

  const isMatch = await bcrypt.compare(passwordValue, admin.password_hash);
  if (!isMatch) {
    return res.status(401).json({ success: false, message: 'Invalid email or password.' });
  }

  await query('UPDATE admins SET last_login = NOW() WHERE id = ?', [admin.id]);

  const token = signAdminToken(admin);
  return res.json({
    success: true,
    token,
    admin: {
      id: admin.id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
    },
  });
});

export const getAdminProfile = asyncHandler(async (req, res) => {
  const rows = await query(
    'SELECT id, name, email, role, last_login, created_at FROM admins WHERE id = ? LIMIT 1',
    [req.user.id]
  );
  if (!rows[0]) {
    return res.status(404).json({ success: false, message: 'Admin account not found.' });
  }
  return res.json({ success: true, data: rows[0] });
});

export const updateAdminProfile = asyncHandler(async (req, res) => {
  const nextName = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const nextEmail = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  if (!nextName || !nextEmail) {
    return res.status(400).json({ success: false, message: 'Name and email are required.' });
  }
  if (!EMAIL_PATTERN.test(nextEmail) || nextEmail.length > 190) {
    return res.status(400).json({ success: false, message: 'Enter a valid email address.' });
  }

  const existingRows = await query('SELECT email FROM admins WHERE id = ? LIMIT 1', [req.user.id]);
  const previousEmail = String(existingRows[0]?.email || '').toLowerCase();

  await query('UPDATE admins SET name = ?, email = ? WHERE id = ?', [
    nextName,
    nextEmail,
    req.user.id,
  ]);
  if (previousEmail !== nextEmail) {
    await query('DELETE FROM admin_password_resets WHERE admin_id = ?', [req.user.id]);
  }
  const rows = await query(
    'SELECT id, name, email, role, last_login FROM admins WHERE id = ? LIMIT 1',
    [req.user.id]
  );
  return res.json({ success: true, data: rows[0], message: 'Admin profile updated.' });
});

export const changeAdminPassword = asyncHandler(async (req, res) => {
  const currentPassword =
    typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
  const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
  if (!currentPassword || !newPassword) {
    return res.status(400).json({
      success: false,
      message: 'Current password and new password are required.',
    });
  }
  const passwordError = validateNewPassword(newPassword);
  if (passwordError) {
    return res.status(400).json({ success: false, message: passwordError });
  }

  const rows = await query('SELECT * FROM admins WHERE id = ? LIMIT 1', [req.user.id]);
  const admin = rows[0];
  if (!admin) {
    return res.status(404).json({ success: false, message: 'Admin not found.' });
  }

  const isMatch = await bcrypt.compare(currentPassword, admin.password_hash);
  if (!isMatch) {
    return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
  }
  if (await bcrypt.compare(newPassword, admin.password_hash)) {
    return res.status(400).json({
      success: false,
      message: 'New password must be different from your current password.',
    });
  }

  const newHash = await bcrypt.hash(newPassword, 10);
  await query(
    'UPDATE admins SET password_hash = ?, token_version = token_version + 1 WHERE id = ?',
    [newHash, admin.id]
  );
  await query('DELETE FROM admin_password_resets WHERE admin_id = ?', [admin.id]);

  const updatedRows = await query('SELECT * FROM admins WHERE id = ? LIMIT 1', [admin.id]);
  const token = signAdminToken(updatedRows[0]);
  return res.json({
    success: true,
    message: 'Password updated successfully. Older sessions have been signed out.',
    token,
  });
});

export const requestAdminPasswordReset = asyncHandler(async (req, res) => {
  const emailValue = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  if (!emailValue || !EMAIL_PATTERN.test(emailValue) || emailValue.length > 190) {
    return res.status(400).json({ success: false, message: 'Enter a valid email address.' });
  }
  if (!isSmtpConfigured()) {
    return res.status(503).json({
      success: false,
      message: 'Password reset email is not configured. Add SMTP_APP_PASSWORD to server/.env and restart the server.',
    });
  }

  const genericMessage = `If an admin account matches that email, a 6-digit verification code has been sent. It expires in ${RESET_CODE_TTL_MINUTES} minutes.`;

  const admins = await query('SELECT id, name, email FROM admins WHERE LOWER(email) = ? LIMIT 1', [
    emailValue,
  ]);
  const admin = admins[0];
  if (!admin) {
    return res.json({ success: true, message: genericMessage });
  }

  const cooldownRows = await query(
    `SELECT TIMESTAMPDIFF(SECOND, requested_at, NOW()) AS elapsedSeconds
     FROM admin_password_resets
     WHERE admin_id = ?
     LIMIT 1`,
    [admin.id]
  );
  const elapsedSeconds = Number(cooldownRows[0]?.elapsedSeconds);
  if (
    cooldownRows[0] &&
    Number.isFinite(elapsedSeconds) &&
    elapsedSeconds >= 0 &&
    elapsedSeconds < RESET_REQUEST_COOLDOWN_SECONDS
  ) {
    const waitSeconds = Math.max(1, RESET_REQUEST_COOLDOWN_SECONDS - elapsedSeconds);
    return res.status(429).json({
      success: false,
      message: `Please wait ${waitSeconds} second${waitSeconds === 1 ? '' : 's'} before requesting another code.`,
    });
  }

  const code = String(crypto.randomInt(0, 1000000)).padStart(6, '0');
  const codeHash = await bcrypt.hash(code, 10);

  await query(
    `INSERT INTO admin_password_resets (admin_id, code_hash, expires_at, attempts, requested_at)
     VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ${RESET_CODE_TTL_MINUTES} MINUTE), 0, NOW())
     ON DUPLICATE KEY UPDATE
       code_hash = VALUES(code_hash),
       expires_at = VALUES(expires_at),
       attempts = 0,
       requested_at = NOW()`,
    [admin.id, codeHash]
  );

  const settings = await getEmailSettings();
  const { html, text, fromName } = buildPasswordResetEmail({ admin, code, settings });
  const result = await sendEmail({
    to: admin.email,
    subject: 'Reset your Nepal Pharma Times admin password',
    html,
    text,
    fromName,
  });

  if (!result.sent) {
    await query('DELETE FROM admin_password_resets WHERE admin_id = ?', [admin.id]);
    if (result.reason === 'not_configured') {
      return res.status(503).json({
        success: false,
        message: 'Password reset email is not configured. Add SMTP_APP_PASSWORD to server/.env and restart the server.',
      });
    }
    return res.status(502).json({
      success: false,
      message: 'Unable to send the reset email right now. Please try again shortly.',
    });
  }

  return res.json({ success: true, message: genericMessage });
});

export const resetAdminPassword = asyncHandler(async (req, res) => {
  const emailValue = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const codeValue = typeof req.body?.code === 'string' ? req.body.code.replace(/\s+/g, '') : '';
  const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

  if (!emailValue || !/^\d{6}$/.test(codeValue)) {
    return res.status(400).json({
      success: false,
      message: 'Enter the 6-digit verification code sent to your email.',
    });
  }
  const passwordError = validateNewPassword(newPassword);
  if (passwordError) {
    return res.status(400).json({ success: false, message: passwordError });
  }

  const admins = await query('SELECT * FROM admins WHERE LOWER(email) = ? LIMIT 1', [emailValue]);
  const admin = admins[0];
  if (!admin) {
    return res.status(400).json({
      success: false,
      message: 'Verification code is invalid or has expired. Request a new code.',
    });
  }

  const resetRows = await query(
    `SELECT code_hash, attempts, (expires_at <= NOW()) AS is_expired
     FROM admin_password_resets
     WHERE admin_id = ?
     LIMIT 1`,
    [admin.id]
  );
  const reset = resetRows[0];
  if (!reset || Number(reset.attempts) >= RESET_MAX_ATTEMPTS) {
    if (reset) await query('DELETE FROM admin_password_resets WHERE admin_id = ?', [admin.id]);
    if (reset) {
      return res.status(429).json({
        success: false,
        message: 'Too many incorrect attempts. Please request a new verification code.',
      });
    }
    return res.status(400).json({
      success: false,
      message: 'Verification code is invalid or has expired. Request a new code.',
    });
  }
  if (Number(reset.is_expired)) {
    await query('DELETE FROM admin_password_resets WHERE admin_id = ?', [admin.id]);
    return res.status(400).json({
      success: false,
      message: 'Verification code has expired. Request a new code.',
    });
  }

  const codeMatches = await bcrypt.compare(codeValue, reset.code_hash);
  if (!codeMatches) {
    const nextAttempts = Number(reset.attempts) + 1;
    if (nextAttempts >= RESET_MAX_ATTEMPTS) {
      await query('DELETE FROM admin_password_resets WHERE admin_id = ?', [admin.id]);
      return res.status(429).json({
        success: false,
        message: 'Too many incorrect attempts. Please request a new verification code.',
      });
    }
    await query('UPDATE admin_password_resets SET attempts = ? WHERE admin_id = ?', [
      nextAttempts,
      admin.id,
    ]);
    const remaining = RESET_MAX_ATTEMPTS - nextAttempts;
    return res.status(400).json({
      success: false,
      message: `Incorrect verification code. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`,
    });
  }

  if (await bcrypt.compare(newPassword, admin.password_hash)) {
    return res.status(400).json({
      success: false,
      message: 'New password must be different from your current password.',
    });
  }

  const newHash = await bcrypt.hash(newPassword, 10);
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    await connection.execute(
      'UPDATE admins SET password_hash = ?, token_version = token_version + 1 WHERE id = ?',
      [newHash, admin.id]
    );
    await connection.execute('DELETE FROM admin_password_resets WHERE admin_id = ?', [admin.id]);
    await connection.commit();
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }

  return res.json({
    success: true,
    message: 'Password reset successfully. Sign in with your new password.',
  });
});

export const registerUser = asyncHandler(async (req, res) => {
  const { fullName, email, role, organization, password, regNumber } = req.body;
  if (!fullName || !email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Full name, email, and password are required.',
    });
  }

  const existing = await query('SELECT id FROM users WHERE email = ? LIMIT 1', [email.trim()]);
  if (existing.length > 0) {
    return res.status(409).json({
      success: false,
      message: 'An account with this email already exists.',
    });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const result = await query(
    `INSERT INTO users (full_name, email, role, organization, reg_number, password_hash)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      fullName.trim(),
      email.trim(),
      role || 'Pharmacist',
      organization || '',
      regNumber || '',
      passwordHash,
    ]
  );

  return res.status(201).json({
    success: true,
    message: 'Professional account created successfully.',
    data: {
      id: result.insertId,
      fullName: fullName.trim(),
      email: email.trim(),
      role: role || 'Pharmacist',
      organization: organization || '',
    },
  });
});

export const getRegisteredUsers = asyncHandler(async (_req, res) => {
  const rows = await query(
    'SELECT id, full_name AS fullName, email, role, organization, reg_number AS regNumber, created_at AS createdAt FROM users ORDER BY created_at DESC'
  );
  return res.json({ success: true, data: rows });
});

export const deleteRegisteredUser = asyncHandler(async (req, res) => {
  await query('DELETE FROM users WHERE id = ?', [req.params.id]);
  return res.json({ success: true, message: 'User removed.' });
});
