import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db/prisma.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { recordAudit } from '../utils/helpers.js';
import { withCacheAside } from '../adapters/cache.adapter.js';

const router = Router();

const updateCompanySchema = z.object({
  name: z.string().min(2),
  industry: z.string().min(2),
  type: z.enum(['Placement', 'Internship']),
  location: z.string().min(2),
  website: z.string().optional().default(''),
  contactName: z.string().min(2),
  contactEmail: z.string().email(),
  contactPhone: z.string().optional().default(''),
  description: z.string().optional().default(''),
});

const reviewSchema = z.object({
  decision: z.enum(['Approved', 'Rejected']),
  comment: z.string().optional().default(''),
});

router.get(
  '/',
  authenticate,
  asyncHandler(async (_req, res) => {
    const companies = await withCacheAside(res, 'ipms:companies:all', 60, () =>
      prisma.company.findMany({ orderBy: { id: 'asc' } })
    );
    res.json({ companies });
  })
);

router.patch(
  '/:id',
  authenticate,
  requireRole('Recruiter', 'Admin'),
  validateBody(updateCompanySchema),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (req.user.role === 'Recruiter' && req.user.company?.id !== id) {
      throw new AppError('Recruiters can only update their own company profile.', 403);
    }

    const company = await prisma.company.update({
      where: { id },
      data: req.body,
    });

    await recordAudit(prisma, {
      actor: `${req.user.name} (${req.user.role})`,
      role: req.user.role,
      actionType: 'COMPANY_PROFILE_UPDATED',
      target: company.name,
      details: 'Updated company profile details.',
    });

    res.json({ company });
  })
);

router.patch(
  '/:id/review',
  authenticate,
  requireRole('TPO', 'Admin'),
  validateBody(reviewSchema),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { decision, comment } = req.body;
    if (decision === 'Rejected' && !comment.trim()) {
      throw new AppError('Rejection comment is required.', 400);
    }

    const company = await prisma.company.update({
      where: { id },
      data: { status: decision, reviewComment: comment.trim() },
    });

    await recordAudit(prisma, {
      actor: `${req.user.name} (${req.user.role})`,
      role: req.user.role,
      actionType: decision === 'Approved' ? 'COMPANY_APPROVED' : 'COMPANY_REJECTED',
      target: company.name,
      details: comment.trim() || `Company status changed to ${decision}.`,
    });

    res.json({ company });
  })
);

export default router;
