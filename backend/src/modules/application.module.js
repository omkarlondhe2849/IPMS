import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db/prisma.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { evaluateEligibilityRules } from './eligibility.module.js';
import { createNotification, recordAudit, todayIso } from '../utils/helpers.js';

const router = Router();

const applySchema = z.object({
  openingId: z.string(),
  resumeId: z.string(),
});

const bulkStatusSchema = z.object({
  applicationIds: z.array(z.string()).min(1),
  status: z.enum(['Shortlisted', 'Rejected']),
  note: z.string().optional().default(''),
});

router.get(
  '/',
  authenticate,
  asyncHandler(async (_req, res) => {
    const applications = await prisma.application.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.json({ applications });
  })
);

router.post(
  '/',
  authenticate,
  requireRole('Student'),
  validateBody(applySchema),
  asyncHandler(async (req, res) => {
    const student = req.user.student;
    if (!student) throw new AppError('Student profile not found.', 404);

    const { openingId, resumeId } = req.body;
    const opening = await prisma.opening.findUnique({ where: { id: openingId } });
    if (!opening || opening.approvalStatus !== 'Approved') {
      throw new AppError('Opening is not open for applications.', 400);
    }

    const settings = await prisma.systemSetting.findUnique({ where: { id: 1 } });
    if (settings?.requireVerificationToApply && student.status !== 'Verified') {
      throw new AppError('TPO verification is required before applying.', 403);
    }

    const { eligible } = evaluateEligibilityRules(student, opening);
    if (!eligible) {
      throw new AppError('Student does not meet eligibility criteria for this opening.', 400);
    }

    const existing = await prisma.application.findUnique({
      where: {
        studentId_openingId: { studentId: student.id, openingId },
      },
    });
    if (existing && existing.status !== 'Withdrawn') {
      throw new AppError('You have already applied to this opening.', 409);
    }

    const appId = `APP-${Date.now().toString().slice(-5)}`;
    const appData = {
      status: 'Applied',
      resumeId,
      appliedAt: todayIso(),
      history: [
        { status: 'Applied', date: todayIso(), note: 'Application submitted via IPMS.' },
      ],
    };

    const application = existing
      ? await prisma.application.update({
          where: { id: existing.id },
          data: appData,
        })
      : await prisma.application.create({
          data: {
            id: appId,
            openingId,
            studentId: student.id,
            ...appData,
          },
        });

    await recordAudit(prisma, {
      actor: `${student.name} (Student)`,
      role: 'Student',
      actionType: 'APPLICATION_SUBMITTED',
      target: opening.title,
      details: `Applied using resume ${resumeId}.`,
    });

    await createNotification(prisma, {
      userId: req.user.id,
      title: `Application Submitted — ${opening.title}`,
      message: `Your application for ${opening.title} has been submitted successfully.`,
      category: 'Application',
    });

    res.status(201).json({ application });
  })
);

router.patch(
  '/:id/withdraw',
  authenticate,
  requireRole('Student'),
  asyncHandler(async (req, res) => {
    const app = await prisma.application.findUnique({
      where: { id: req.params.id },
      include: { opening: true },
    });
    if (!app) throw new AppError('Application not found.', 404);
    if (app.studentId !== req.user.student?.id) {
      throw new AppError('Unauthorized.', 403);
    }
    if (!['Applied', 'Shortlisted'].includes(app.status)) {
      throw new AppError('Only Applied or Shortlisted applications can be withdrawn.', 400);
    }

    const history = Array.isArray(app.history) ? app.history : [];
    const updated = await prisma.application.update({
      where: { id: app.id },
      data: {
        status: 'Withdrawn',
        history: [
          ...history,
          { status: 'Withdrawn', date: todayIso(), note: 'Withdrawn by student.' },
        ],
      },
    });

    await recordAudit(prisma, {
      actor: `${req.user.name} (Student)`,
      role: 'Student',
      actionType: 'APPLICATION_WITHDRAWN',
      target: app.opening?.title || app.openingId,
      details: 'Student withdrew active application.',
    });

    res.json({ application: updated });
  })
);

router.patch(
  '/bulk-status',
  authenticate,
  requireRole('Recruiter', 'Admin'),
  validateBody(bulkStatusSchema),
  asyncHandler(async (req, res) => {
    const { applicationIds, status, note } = req.body;
    const apps = await prisma.application.findMany({
      where: { id: { in: applicationIds } },
      include: { opening: true, student: true },
    });

    const updated = [];
    for (const app of apps) {
      if (
        req.user.role === 'Recruiter' &&
        app.opening.companyId !== req.user.company?.id
      ) {
        throw new AppError('Cannot modify applicants of another company.', 403);
      }

      const history = Array.isArray(app.history) ? app.history : [];
      const row = await prisma.application.update({
        where: { id: app.id },
        data: {
          status,
          history: [
            ...history,
            {
              status,
              date: todayIso(),
              note: note || `Status updated to ${status} by Recruiter.`,
            },
          ],
        },
      });
      updated.push(row);

      await createNotification(prisma, {
        userId: app.student.userId,
        title: `Application ${status} — ${app.opening.title}`,
        message: note || `Your application status changed to ${status}.`,
        category: 'Application',
      });
    }

    await recordAudit(prisma, {
      actor: `${req.user.name} (${req.user.role})`,
      role: req.user.role,
      actionType:
        status === 'Shortlisted' ? 'APPLICANT_SHORTLISTED' : 'APPLICANT_REJECTED',
      target: `${updated.length} applicant(s)`,
      details: `Status updated to ${status}.`,
    });

    res.json({ applications: updated });
  })
);

export default router;
