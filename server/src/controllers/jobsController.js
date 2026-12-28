import fs from 'fs/promises';
import path from 'path';
import { query } from '../config/db.js';
import { env } from '../config/env.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { formatJob, parseJsonField } from '../utils/parseJson.js';
import { getEmailSettings } from '../utils/emailSettings.js';
import {
  sendEmail,
  buildEmailShell,
  escapeHtml,
} from '../services/emailService.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9+()\-.\s]{7,25}$/;

async function removeStoredResume(fileName) {
  if (!fileName) return;
  try {
    await fs.unlink(path.join(env.resumesDir, path.basename(fileName)));
  } catch {
    // Resume file may already have been removed from disk.
  }
}

export const getJobs = asyncHandler(async (req, res) => {
  const includeInactive = req.query.all === 'true';
  const rows = await query(
    `SELECT * FROM jobs ${includeInactive ? '' : 'WHERE is_active = 1'} ORDER BY created_at DESC, id DESC`
  );
  res.json({ success: true, data: rows.map(formatJob) });
});

export const createJob = asyncHandler(async (req, res) => {
  const {
    title,
    company,
    department = 'Quality Assurance',
    location = 'Kathmandu, Nepal',
    type = 'Full Time',
    salary = 'Negotiable',
    experience = '1-3 Years',
    qualification = 'B.Pharm / M.Pharm',
    deadline = 'Dec 31, 2026',
    openings = 1,
    description = '',
    responsibilities = [],
    requirements = [],
    showInSidebar = true,
    displayOrder = 0,
    isActive = true,
  } = req.body;

  if (!title || !company) {
    return res.status(400).json({ success: false, message: 'Job title and company are required.' });
  }

  const respArray = Array.isArray(responsibilities) ? responsibilities : [];
  const reqArray = Array.isArray(requirements) ? requirements : [];
  const cleanDepartment = String(department || '').trim() || 'Quality Assurance';

  const result = await query(
    `INSERT INTO jobs
     (title, company, department, location, job_type, salary, experience, qualification, deadline, openings, description, responsibilities, requirements, show_in_sidebar, display_order, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      title,
      company,
      cleanDepartment,
      location,
      type,
      salary,
      experience,
      qualification,
      deadline,
      Number(openings) || 1,
      description,
      JSON.stringify(respArray),
      JSON.stringify(reqArray),
      showInSidebar ? 1 : 0,
      Number(displayOrder) || 0,
      isActive ? 1 : 0,
    ]
  );

  const rows = await query('SELECT * FROM jobs WHERE id = ?', [result.insertId]);
  return res.status(201).json({ success: true, data: formatJob(rows[0]) });
});

export const updateJob = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const existing = await query('SELECT * FROM jobs WHERE id = ?', [id]);
  if (!existing[0]) {
    return res.status(404).json({ success: false, message: 'Job vacancy not found.' });
  }
  const prev = existing[0];

  const {
    title = prev.title,
    company = prev.company,
    department = prev.department,
    location = prev.location,
    type = prev.job_type,
    salary = prev.salary,
    experience = prev.experience,
    qualification = prev.qualification,
    deadline = prev.deadline,
    openings = prev.openings,
    description = prev.description,
    responsibilities = parseJsonField(prev.responsibilities, []),
    requirements = parseJsonField(prev.requirements, []),
    showInSidebar = Boolean(prev.show_in_sidebar),
    displayOrder = prev.display_order,
    isActive = Boolean(prev.is_active),
  } = req.body;

  const cleanDepartment = String(department || '').trim() || prev.department || 'General';

  await query(
    `UPDATE jobs SET
      title = ?, company = ?, department = ?, location = ?, job_type = ?,
      salary = ?, experience = ?, qualification = ?, deadline = ?, openings = ?,
      description = ?, responsibilities = ?, requirements = ?, show_in_sidebar = ?,
      display_order = ?, is_active = ?
     WHERE id = ?`,
    [
      title,
      company,
      cleanDepartment,
      location,
      type,
      salary,
      experience,
      qualification,
      deadline,
      Number(openings) || 1,
      description,
      JSON.stringify(Array.isArray(responsibilities) ? responsibilities : []),
      JSON.stringify(Array.isArray(requirements) ? requirements : []),
      showInSidebar ? 1 : 0,
      Number(displayOrder) || 0,
      isActive ? 1 : 0,
      id,
    ]
  );

  const rows = await query('SELECT * FROM jobs WHERE id = ?', [id]);
  return res.json({ success: true, data: formatJob(rows[0]) });
});

export const deleteJob = asyncHandler(async (req, res) => {
  const resumeRows = await query(
    `SELECT ja.resume_file_name
     FROM job_applications ja
     WHERE ja.job_id = ? AND ja.resume_file_name != ''`,
    [req.params.id]
  );
  await query('DELETE FROM jobs WHERE id = ?', [req.params.id]);
  await Promise.all(resumeRows.map((row) => removeStoredResume(row.resume_file_name)));
  res.json({ success: true, message: 'Job vacancy deleted.' });
});

export const applyToJob = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const resumeFile = req.file || null;

  const cleanupUploadedFile = async () => {
    if (!resumeFile?.path) return;
    try {
      await fs.unlink(resumeFile.path);
    } catch {
      // Ignore cleanup errors.
    }
  };

  try {
    const existing = await query(
      'SELECT id, title, company, is_active FROM jobs WHERE id = ?',
      [id]
    );
    if (!existing[0] || !Number(existing[0].is_active)) {
      await cleanupUploadedFile();
      return res.status(404).json({ success: false, message: 'Job vacancy is not available.' });
    }

    const applicantName = String(req.body?.applicantName || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const phone = String(req.body?.phone || '').trim();
    const npcNumber = String(req.body?.npcNumber || '').trim();
    const qualification = String(req.body?.qualification || '').trim();
    const coverNote = String(req.body?.coverNote || '').trim();

    const fail = async (message) => {
      await cleanupUploadedFile();
      return res.status(400).json({ success: false, message });
    };

    if (!applicantName) return fail('Please enter your full name.');
    if (applicantName.length > 150) return fail('Name must be 150 characters or fewer.');
    if (!EMAIL_REGEX.test(email) || email.length > 190) {
      return fail('Please enter a valid email address.');
    }
    if (!PHONE_REGEX.test(phone)) {
      return fail('Please enter a valid phone number (7–25 digits).');
    }
    if (!resumeFile) return fail('Please upload your CV as a PDF, DOC, or DOCX file.');
    if (npcNumber.length > 80) return fail('NPC number must be 80 characters or fewer.');
    if (qualification.length > 150) return fail('Qualification must be 150 characters or fewer.');
    if (coverNote.length > 2000) return fail('Cover note must be 2000 characters or fewer.');

    const result = await query(
      `INSERT INTO job_applications
       (job_id, applicant_name, email, phone, npc_number, qualification, cover_note, resume_file_name, resume_original_name)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        applicantName,
        email,
        phone,
        npcNumber,
        qualification,
        coverNote,
        resumeFile.filename,
        resumeFile.originalname.slice(0, 255),
      ]
    );

    let emailSent = false;
    try {
      const settings = await getEmailSettings();
      const appliedAt = new Date().toLocaleString('en-US', {
        timeZone: 'Asia/Kathmandu',
        dateStyle: 'medium',
        timeStyle: 'short',
      });
      const html = buildEmailShell({
        preheader: `${applicantName} applied for ${existing[0].title}`,
        title: 'New Job Application',
        message: 'A candidate has submitted a job application through the Nepal Pharma Times career portal. The CV is attached to this email.',
        rows: [
          { label: 'Position', value: existing[0].title },
          { label: 'Company', value: existing[0].company },
          { label: 'Candidate Name', value: applicantName },
          { label: 'Email', value: email },
          { label: 'Phone', value: phone },
          { label: 'NPC Number', value: npcNumber || '—' },
          { label: 'Qualification', value: qualification || '—' },
          {
            label: 'Cover Note',
            value: `<div style="white-space:pre-wrap;">${escapeHtml(coverNote || '—')}</div>`,
            html: true,
          },
          { label: 'CV File', value: resumeFile.originalname },
          { label: 'Applied At', value: appliedAt },
        ],
        footer: 'Reply directly to this email to contact the candidate. The application and CV are also available in the admin Jobs & Applications dashboard.',
      });
      const emailResult = await sendEmail({
        to: settings.jobRecipients,
        fromName: settings.senderName,
        replyTo: email,
        subject: `New job application: ${applicantName} — ${existing[0].title}`,
        text: `New job application\n\nPosition: ${existing[0].title}\nCompany: ${existing[0].company}\nCandidate: ${applicantName}\nEmail: ${email}\nPhone: ${phone}\nNPC Number: ${npcNumber || '—'}\nQualification: ${qualification || '—'}\nApplied At: ${appliedAt}\n\nCover Note:\n${coverNote || '—'}\n\nCV: ${resumeFile.originalname} (attached)`,
        html,
        attachments: [
          {
            filename: resumeFile.originalname,
            path: resumeFile.path,
            contentType: resumeFile.mimetype,
          },
        ],
      });
      emailSent = Boolean(emailResult.sent);
    } catch (err) {
      console.error('[Job Application] Notification email error:', err.message);
    }

    return res.status(201).json({
      success: true,
      message: `Application submitted for ${existing[0].title} at ${existing[0].company}.`,
      data: { id: result.insertId, emailSent },
    });
  } catch (err) {
    await cleanupUploadedFile();
    throw err;
  }
});

export const getJobApplications = asyncHandler(async (_req, res) => {
  const rows = await query(
    `SELECT ja.*, j.title AS job_title, j.company AS job_company, j.department AS job_department
     FROM job_applications ja
     JOIN jobs j ON ja.job_id = j.id
     ORDER BY ja.created_at DESC`
  );
  res.json({
    success: true,
    data: rows.map((r) => ({
      id: r.id,
      jobId: r.job_id,
      jobTitle: r.job_title,
      jobCompany: r.job_company,
      jobDepartment: r.job_department,
      applicantName: r.applicant_name,
      email: r.email,
      phone: r.phone,
      npcNumber: r.npc_number,
      qualification: r.qualification,
      coverNote: r.cover_note,
      resumeUrl: r.resume_file_name ? `/api/jobs/applications/${r.id}/resume` : '',
      resumeOriginalName: r.resume_original_name || '',
      status: r.status,
      createdAt: r.created_at,
    })),
  });
});

export const updateApplicationStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const allowed = new Set(['pending', 'reviewed', 'shortlisted', 'rejected']);
  if (!allowed.has(status)) {
    return res.status(400).json({ success: false, message: 'Invalid status.' });
  }
  await query('UPDATE job_applications SET status = ? WHERE id = ?', [status, req.params.id]);
  res.json({ success: true, message: 'Application status updated.' });
});

export const downloadApplicationResume = asyncHandler(async (req, res) => {
  const rows = await query(
    'SELECT resume_file_name, resume_original_name FROM job_applications WHERE id = ? LIMIT 1',
    [req.params.id]
  );
  if (!rows[0] || !rows[0].resume_file_name) {
    return res.status(404).json({ success: false, message: 'No CV attached to this application.' });
  }
  const storedPath = path.join(env.resumesDir, path.basename(rows[0].resume_file_name));
  try {
    await fs.access(storedPath);
  } catch {
    return res.status(404).json({ success: false, message: 'CV file could not be found.' });
  }
  return res.download(storedPath, rows[0].resume_original_name || 'candidate-cv');
});

export const deleteApplication = asyncHandler(async (req, res) => {
  const rows = await query(
    'SELECT resume_file_name FROM job_applications WHERE id = ? LIMIT 1',
    [req.params.id]
  );
  await query('DELETE FROM job_applications WHERE id = ?', [req.params.id]);
  if (rows[0]?.resume_file_name) {
    await removeStoredResume(rows[0].resume_file_name);
  }
  res.json({ success: true, message: 'Application removed.' });
});

