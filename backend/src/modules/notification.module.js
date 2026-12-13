import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db/prisma.js';
import { authenticate } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

router.get(
  '/',
  authenticate,
  asyncHandler(async (req, res) => {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ notifications });
  })
);

router.patch(
  '/:id/read',
  authenticate,
  validateBody(z.object({ read: z.boolean().default(true) })),
  asyncHandler(async (req, res) => {
    const notif = await prisma.notification.findUnique({
      where: { id: req.params.id },
    });
    if (!notif || notif.userId !== req.user.id) {
      throw new AppError('Notification not found.', 404);
    }
    const updated = await prisma.notification.update({
      where: { id: notif.id },
      data: { read: req.body.read },
    });
    res.json({ notification: updated });
  })
);

router.patch(
  '/mark-all-read',
  authenticate,
  asyncHandler(async (req, res) => {
    await prisma.notification.updateMany({
      where: { userId: req.user.id },
      data: { read: true },
    });
    res.json({ ok: true });
  })
);

export default router;
