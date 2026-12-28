import fs from 'fs/promises';
import path from 'path';
import { query } from '../config/db.js';
import { env } from '../config/env.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const handleImageUpload = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No image file provided.' });
  }

  const publicPath = `/uploads/images/${req.file.filename}`;
  const result = await query(
    `INSERT INTO media_files (original_name, file_name, file_path, mime_type, size_bytes, category)
     VALUES (?, ?, ?, ?, ?, 'image')`,
    [req.file.originalname, req.file.filename, publicPath, req.file.mimetype, req.file.size]
  );

  return res.status(201).json({
    success: true,
    data: {
      id: result.insertId,
      originalName: req.file.originalname,
      fileName: req.file.filename,
      url: publicPath,
      mimeType: req.file.mimetype,
      sizeBytes: req.file.size,
      category: 'image',
    },
  });
});

export const handleDocumentUpload = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No document file provided.' });
  }

  const publicPath = `/uploads/documents/${req.file.filename}`;
  const result = await query(
    `INSERT INTO media_files (original_name, file_name, file_path, mime_type, size_bytes, category)
     VALUES (?, ?, ?, ?, ?, 'document')`,
    [req.file.originalname, req.file.filename, publicPath, req.file.mimetype, req.file.size]
  );

  return res.status(201).json({
    success: true,
    data: {
      id: result.insertId,
      originalName: req.file.originalname,
      fileName: req.file.filename,
      url: publicPath,
      mimeType: req.file.mimetype,
      sizeBytes: req.file.size,
      category: 'document',
    },
  });
});

export const listMediaFiles = asyncHandler(async (_req, res) => {
  const rows = await query('SELECT * FROM media_files ORDER BY created_at DESC');
  res.json({
    success: true,
    data: rows.map((r) => ({
      id: r.id,
      originalName: r.original_name,
      fileName: r.file_name,
      url: r.file_path,
      mimeType: r.mime_type,
      sizeBytes: r.size_bytes,
      category: r.category,
      createdAt: r.created_at,
    })),
  });
});

export const deleteMediaFile = asyncHandler(async (req, res) => {
  const rows = await query('SELECT * FROM media_files WHERE id = ?', [req.params.id]);
  if (!rows[0]) {
    return res.status(404).json({ success: false, message: 'Media file not found.' });
  }
  const fileRecord = rows[0];
  const diskFolder = fileRecord.category === 'document' ? 'documents' : 'images';
  const diskPath = path.join(env.uploadsDir, diskFolder, fileRecord.file_name);

  try {
    await fs.unlink(diskPath);
  } catch {
    // Ignore if already removed from disk
  }

  await query('DELETE FROM media_files WHERE id = ?', [req.params.id]);
  return res.json({ success: true, message: 'Media file deleted.' });
});

