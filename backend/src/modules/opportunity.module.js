import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db/prisma.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { formatOpening, recordAudit } from '../utils/helpers.js';
import { withCacheAside } from '../adapters/cache.adapter.js';

const router = Router();

const saveOpeningSchema = z.object({
  id: z.string().nullable().optional(),
  companyId: z.string(),
  title: z.string().min(2),
  type: z.enum(['Placement', 'Internship']),
  packageLabel: z.string().min(1),
  packageNumericLpa: z.coerce.number().optional().default(0),
  location: z.string().min(2),
  deadline: z.string().min(4),
  description: z.string().min(5),
  responsibilities: z.array(z.string()).default([]),
  submitForApproval: z.boolean().default(false),
  eligibility: z.object({
    minCgpa: z.coerce.number().min(0).max(10),
    maxBacklogs: z.coerce.number().int().min(0),
    allowedBranches: z.array(z.string()).min(1),
    graduationYear: z.coerce.number().int(),
  }),
});

const reviewSchema = z.object({
  decision: z.enum(['Approved', 'Rejected']),
  comment: z.string().optional().default(''),
});

router.get(
  '/',
  authenticate,
  asyncHandler(async (req, res) => {
    const scope = req.user.role === 'Student' ? 'student' : 'all';
    const openings = await withCacheAside(res, `ipms:openings:${scope}`, 60, async () => {
      const where = scope === 'student' ? { approvalStatus: 'Approved' } : {};
      const rows = await prisma.opening.findMany({
        where,
        orderBy: { id: 'asc' },
      });
      return rows.map(formatOpening);
    });
    res.json({ openings });
  })
);

router.post(
  '/',
  authenticate,
  requireRole('Recruiter', 'Admin'),
  validateBody(saveOpeningSchema),
  asyncHandler(async (req, res) => {
    const {
      id,
      companyId,
      submitForApproval,
      eligibility,
      responsibilities,
      ...rest
    } = req.body;

    if (req.user.role === 'Recruiter' && req.user.company?.id !== companyId) {
      throw new AppError('Recruiters can only post openings for their own company.', 403);
    }

    const approvalStatus = submitForApproval ? 'Pending Approval' : 'Draft';
    const data = {
      ...rest,
      companyId,
      responsibilities,
      approvalStatus,
      minCgpa: eligibility.minCgpa,
      maxBacklogs: eligibility.maxBacklogs,
      allowedBranches: eligibility.allowedBranches,
      graduationYear: eligibility.graduationYear,
    };

    let saved;
    if (id) {
      saved = await prisma.opening.update({ where: { id }, data });
    } else {
      const count = await prisma.opening.count();
      const newId = `OP-${101 + count}`;
      saved = await prisma.opening.create({
        data: { id: newId, ...data },
      });
    }

    await recordAudit(prisma, {
      actor: `${req.user.name} (${req.user.role})`,
      role: req.user.role,
      actionType: submitForApproval ? 'OPENING_SUBMITTED' : 'OPENING_DRAFT_SAVED',
      target: `${saved.id} — ${saved.title}`,
      details: `Opening saved with status ${approvalStatus}.`,
    });

    res.status(id ? 200 : 201).json({ opening: formatOpening(saved) });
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

    const saved = await prisma.opening.update({
      where: { id },
      data: { approvalStatus: decision, tpoComment: comment.trim() },
    });

    await recordAudit(prisma, {
      actor: `${req.user.name} (${req.user.role})`,
      role: req.user.role,
      actionType: decision === 'Approved' ? 'OPENING_APPROVED' : 'OPENING_REJECTED',
      target: `${saved.id} — ${saved.title}`,
      details: comment.trim() || `Opening ${decision.toLowerCase()}.`,
    });

    res.json({ opening: formatOpening(saved) });
  })
);

export default router;
