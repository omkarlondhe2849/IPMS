import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db/prisma.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { recordAudit } from '../utils/helpers.js';
import { withCacheAside } from '../adapters/cache.adapter.js';

const router = Router();

const createDriveSchema = z.object({
  name: z.string().min(2),
  academicYear: z.coerce.number().int(),
  startDate: z.string(),
  endDate: z.string(),
  coordinator: z.string().min(2),
  description: z.string().optional().default(''),
  openingIds: z.array(z.string()).default([]),
});

router.get(
  '/',
  authenticate,
  asyncHandler(async (_req, res) => {
    const drives = await withCacheAside(res, 'ipms:drives:all', 60, async () => {
      const rows = await prisma.placementDrive.findMany({
        include: { openings: { select: { id: true } } },
        orderBy: { id: 'asc' },
      });
      return rows.map((d) => ({
        ...d,
        openingIds: d.openings.map((o) => o.id),
      }));
    });
    res.json({ drives });
  })
);

router.post(
  '/',
  authenticate,
  requireRole('TPO', 'Admin'),
  validateBody(createDriveSchema),
  asyncHandler(async (req, res) => {
    const { openingIds, ...rest } = req.body;
    const count = await prisma.placementDrive.count();
    const id = `DRV-${String(count + 1).padStart(2, '0')}`;

    const drive = await prisma.$transaction(async (tx) => {
      const created = await tx.placementDrive.create({
        data: { id, ...rest, status: 'Active' },
      });

      if (openingIds.length > 0) {
        await tx.opening.updateMany({
          where: { id: { in: openingIds } },
          data: { driveId: id },
        });
      }

      await recordAudit(tx, {
        actor: `${req.user.name} (${req.user.role})`,
        role: req.user.role,
        actionType: 'DRIVE_CREATED',
        target: created.name,
        details: `Created drive with ${openingIds.length} linked opening(s).`,
      });

      return created;
    });

    res.status(201).json({ drive: { ...drive, openingIds } });
  })
);

router.patch(
  '/:id/openings/:openingId',
  authenticate,
  requireRole('TPO', 'Admin'),
  asyncHandler(async (req, res) => {
    const { id, openingId } = req.params;
    const opening = await prisma.opening.findUnique({ where: { id: openingId } });
    if (!opening) throw new AppError('Opening not found.', 404);

    const nextDriveId = opening.driveId === id ? null : id;
    await prisma.opening.update({
      where: { id: openingId },
      data: { driveId: nextDriveId },
    });

    res.json({ openingId, driveId: nextDriveId });
  })
);

export default router;
