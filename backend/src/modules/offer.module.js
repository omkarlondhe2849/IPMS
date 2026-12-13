import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db/prisma.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { sendMail } from '../adapters/mail.adapter.js';
import { createNotification, recordAudit, todayIso } from '../utils/helpers.js';

const router = Router();

const issueOfferSchema = z.object({
  applicationId: z.string(),
  packageLabel: z.string().min(1),
  joiningDate: z.string().min(4),
  respondBy: z.string().min(4),
  notes: z.string().optional().default(''),
});

const respondSchema = z.object({
  decision: z.enum(['Accepted', 'Declined']),
});

router.get(
  '/',
  authenticate,
  asyncHandler(async (_req, res) => {
    const offers = await prisma.offer.findMany({ orderBy: { createdAt: 'desc' } });
    res.json({ offers });
  })
);

router.post(
  '/',
  authenticate,
  requireRole('Recruiter', 'Admin'),
  validateBody(issueOfferSchema),
  asyncHandler(async (req, res) => {
    const { applicationId, packageLabel, joiningDate, respondBy, notes } = req.body;
    const app = await prisma.application.findUnique({
      where: { id: applicationId },
      include: { opening: true, student: true },
    });
    if (!app) throw new AppError('Application not found.', 404);
    if (
      req.user.role === 'Recruiter' &&
      app.opening.companyId !== req.user.company?.id
    ) {
      throw new AppError('Unauthorized.', 403);
    }

    const count = await prisma.offer.count();
    const id = `OFR-${401 + count}`;

    const offer = await prisma.$transaction(async (tx) => {
      const created = await tx.offer.create({
        data: {
          id,
          applicationId,
          openingId: app.openingId,
          studentId: app.studentId,
          packageLabel,
          joiningDate,
          respondBy,
          status: 'Pending',
          issuedAt: todayIso(),
          notes,
        },
      });

      const history = Array.isArray(app.history) ? app.history : [];
      await tx.application.update({
        where: { id: app.id },
        data: {
          status: 'Offered',
          history: [
            ...history,
            {
              status: 'Offered',
              date: todayIso(),
              note: `Offer issued: ${packageLabel}, respond by ${respondBy}.`,
            },
          ],
        },
      });

      await createNotification(tx, {
        userId: app.student.userId,
        title: `New Offer Received — ${app.opening.title}`,
        message: `Package: ${packageLabel}. Respond by ${respondBy}.`,
        category: 'Offer',
      });

      await recordAudit(tx, {
        actor: `${req.user.name} (${req.user.role})`,
        role: req.user.role,
        actionType: 'OFFER_ISSUED',
        target: `${app.student.name} (${app.opening.title})`,
        details: `Issued offer at ${packageLabel}.`,
      });

      return created;
    });

    await sendMail({
      to: app.student.email,
      subject: `IPMS Offer Received: ${app.opening.title}`,
      text: `You received an offer (${packageLabel}). Respond by ${respondBy}.`,
    });

    res.status(201).json({ offer });
  })
);

router.patch(
  '/:id/respond',
  authenticate,
  requireRole('Student'),
  validateBody(respondSchema),
  asyncHandler(async (req, res) => {
    const { decision } = req.body;
    const offer = await prisma.offer.findUnique({
      where: { id: req.params.id },
      include: { application: true, opening: true, student: true },
    });
    if (!offer) throw new AppError('Offer not found.', 404);
    if (offer.studentId !== req.user.student?.id) {
      throw new AppError('Unauthorized.', 403);
    }

    const nextAppStatus = decision === 'Accepted' ? 'Offer Accepted' : 'Offer Declined';

    const updated = await prisma.$transaction(async (tx) => {
      const row = await tx.offer.update({
        where: { id: offer.id },
        data: { status: decision },
      });

      const history = Array.isArray(offer.application.history)
        ? offer.application.history
        : [];
      await tx.application.update({
        where: { id: offer.applicationId },
        data: {
          status: nextAppStatus,
          history: [
            ...history,
            {
              status: nextAppStatus,
              date: todayIso(),
              note: `Student ${decision.toLowerCase()} the offer (${offer.packageLabel}).`,
            },
          ],
        },
      });

      await recordAudit(tx, {
        actor: `${offer.student.name} (Student)`,
        role: 'Student',
        actionType: decision === 'Accepted' ? 'OFFER_ACCEPTED' : 'OFFER_DECLINED',
        target: offer.opening.title,
        details: `Offer ${decision.toLowerCase()} (${offer.packageLabel}).`,
      });

      return row;
    });

    res.json({ offer: updated, applicationStatus: nextAppStatus });
  })
);

export default router;
