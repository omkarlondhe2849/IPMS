import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db/prisma.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import {
  pdfUploadMiddleware,
  saveResumeFile,
  readResumeFile,
  deleteResumeFile,
} from '../adapters/storage.adapter.js';
import { createNotification, recordAudit, todayIso } from '../utils/helpers.js';

const router = Router();

const updateProfileSchema = z.object({
  name: z.string().min(2),
  phone: z.string().optional().default(''),
  branch: z.string().min(2),
  graduationYear: z.coerce.number().int(),
  cgpa: z.coerce.number().min(0).max(10),
  backlogs: z.coerce.number().int().min(0),
  skills: z.array(z.string()).default([]),
  semesterCgpas: z
    .array(z.object({ sem: z.string(), sgpa: z.coerce.number().min(0).max(10) }))
    .default([]),
});

const verifySchema = z.object({
  decision: z.enum(['Verified', 'Rejected']),
  comment: z.string().optional().default(''),
});

router.get(
  '/',
  authenticate,
  asyncHandler(async (_req, res) => {
    const students = await prisma.student.findMany({
      include: { resumes: { orderBy: { createdAt: 'desc' } } },
      orderBy: { id: 'asc' },
    });
    res.json({ students });
  })
);

router.patch(
  '/:id/profile',
  authenticate,
  requireRole('Student', 'Admin'),
  validateBody(updateProfileSchema),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (req.user.role === 'Student' && req.user.student?.id !== id) {
      throw new AppError('Students can only edit their own profile.', 403);
    }

    const updated = await prisma.student.update({
      where: { id },
      data: req.body,
      include: { resumes: { orderBy: { createdAt: 'desc' } } },
    });

    await recordAudit(prisma, {
      actor: `${updated.name} (${req.user.role})`,
      role: req.user.role,
      actionType: 'PROFILE_UPDATED',
      target: updated.prn,
      details: 'Updated personal, academic, or skill details.',
    });

    res.json({ student: updated });
  })
);

router.post(
  '/:id/resumes',
  authenticate,
  requireRole('Student'),
  pdfUploadMiddleware.single('file'),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (req.user.student?.id !== id) {
      throw new AppError('Students can only upload resumes to their own profile.', 403);
    }
    if (!req.file) {
      throw new AppError('PDF resume file is required.', 400);
    }

    const storageKey = await saveResumeFile(id, req.file.originalname, req.file.buffer);
    const resumeId = `RES-${Date.now().toString().slice(-5)}`;

    const resume = await prisma.$transaction(async (tx) => {
      await tx.resume.updateMany({
        where: { studentId: id },
        data: { isActive: false },
      });

      return tx.resume.create({
        data: {
          id: resumeId,
          studentId: id,
          fileName: req.file.originalname,
          storageKey,
          sizeKb: Math.max(1, Math.round(req.file.size / 1024)),
          uploadedAt: todayIso(),
          isActive: true,
        },
      });
    });

    res.status(201).json({ resume });
  })
);

router.patch(
  '/:id/resumes/:resumeId/active',
  authenticate,
  requireRole('Student'),
  asyncHandler(async (req, res) => {
    const { id, resumeId } = req.params;
    if (req.user.student?.id !== id) {
      throw new AppError('Unauthorized.', 403);
    }

    await prisma.$transaction([
      prisma.resume.updateMany({ where: { studentId: id }, data: { isActive: false } }),
      prisma.resume.update({ where: { id: resumeId }, data: { isActive: true } }),
    ]);

    res.json({ ok: true });
  })
);

router.get(
  '/:id/resumes/:resumeId/download',
  authenticate,
  asyncHandler(async (req, res) => {
    const { id, resumeId } = req.params;
    if (req.user.role === 'Student' && req.user.student?.id !== id) {
      throw new AppError('Students can only download their own resumes.', 403);
    }

    const resume = await prisma.resume.findUnique({ where: { id: resumeId } });
    if (!resume || resume.studentId !== id) throw new AppError('Resume not found.', 404);

    if (resume.storageKey.startsWith('seed/')) {
      return res.json({
        fileName: resume.fileName,
        sizeKb: resume.sizeKb,
        note: 'Seeded demo PDF metadata.',
      });
    }

    const buffer = await readResumeFile(resume.storageKey);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${resume.fileName}"`);
    res.send(buffer);
  })
);

router.delete(
  '/:id/resumes/:resumeId',
  authenticate,
  requireRole('Student'),
  asyncHandler(async (req, res) => {
    const { id, resumeId } = req.params;
    if (req.user.student?.id !== id) {
      throw new AppError('Unauthorized.', 403);
    }

    const resume = await prisma.resume.findUnique({ where: { id: resumeId } });
    if (!resume || resume.studentId !== id) {
      throw new AppError('Resume not found.', 404);
    }

    await prisma.resume.delete({ where: { id: resumeId } });
    await deleteResumeFile(resume.storageKey);

    const remaining = await prisma.resume.findMany({
      where: { studentId: id },
      orderBy: { createdAt: 'desc' },
    });
    if (remaining.length > 0 && !remaining.some((r) => r.isActive)) {
      await prisma.resume.update({
        where: { id: remaining[0].id },
        data: { isActive: true },
      });
    }

    res.json({ ok: true });
  })
);

router.patch(
  '/:id/verify',
  authenticate,
  requireRole('TPO', 'Admin'),
  validateBody(verifySchema),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { decision, comment } = req.body;

    if (decision === 'Rejected' && !comment.trim()) {
      throw new AppError('Rejection requires a typed reason.', 400);
    }

    const student = await prisma.student.update({
      where: { id },
      data: { status: decision, verificationComment: comment.trim() },
      include: { resumes: true },
    });

    await recordAudit(prisma, {
      actor: `${req.user.name} (${req.user.role})`,
      role: req.user.role,
      actionType: decision === 'Verified' ? 'STUDENT_VERIFIED' : 'STUDENT_REJECTED',
      target: `${student.name} (${student.prn})`,
      details: comment.trim() || `Profile marked ${decision}.`,
    });

    await createNotification(prisma, {
      userId: student.userId,
      title: `Profile ${decision} by TPO`,
      message: comment.trim() || `Your academic profile status is now ${decision}.`,
      category: 'Verification',
    });

    res.json({ student });
  })
);

export default router;
