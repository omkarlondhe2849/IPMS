import fs from 'node:fs/promises';
import path from 'node:path';
import multer from 'multer';
import { AppError } from '../middleware/errorHandler.js';

const UPLOAD_DIR = path.resolve(
  process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads')
);

export async function ensureUploadDir() {
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
}

export const pdfUploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 2 * 1024 * 1024, // 2 MB strict limit
  },
  fileFilter: (_req, file, cb) => {
    const isPdf =
      file.mimetype === 'application/pdf' ||
      file.originalname.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      return cb(new AppError('Only PDF files are accepted.', 400));
    }
    cb(null, true);
  },
});

export async function saveResumeFile(studentId, originalName, buffer) {
  await ensureUploadDir();
  const safeName = originalName.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storageKey = `${studentId}_${Date.now()}_${safeName}`;
  const fullPath = path.join(UPLOAD_DIR, storageKey);
  await fs.writeFile(fullPath, buffer);
  return storageKey;
}

export async function readResumeFile(storageKey) {
  const fullPath = path.join(UPLOAD_DIR, path.basename(storageKey));
  return fs.readFile(fullPath);
}

export async function deleteResumeFile(storageKey) {
  if (!storageKey || storageKey.startsWith('seed/')) return;
  const fullPath = path.join(UPLOAD_DIR, path.basename(storageKey));
  await fs.unlink(fullPath).catch(() => {});
}
