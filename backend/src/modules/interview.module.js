import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db/prisma.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { sendMail } from '../adapters/mail.adapter.js';
import { createNotification, recordAudit, todayIso } from '../utils/helpers.js';

const router = Router();

const scheduleSchema = z.object({
  applicationId: z.string(),
  roundName: z.string().min(2),
  date: z.string(),
  startTime: z.string(),
  endTime: z.string(),
  mode: z.enum(['Online', 'Offline']),
  venueOrLink: z.string().min(2),
  notes: z.string().optional().default(''),
});

const resultSchema = z.object({
  result: z.enum(['Passed', 'Failed']),
});

function toMinutes(t) {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

function overlaps(aStart, aEnd, bStart, bEnd) {
  return toMinutes(aStart) < toMinutes(bEnd) && toMinutes(bStart) < toMinutes(aEnd);
}

router.get(
  '/',
  authenticate,
  asyncHandler(async (_req, res) => {
    const interviews = await prisma.interview.findMany({
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
    });
    res.json({ interviews });
  })
);

router.post(
  '/',
  authenticate,
  requireRole('Recruiter', 'Admin'),
  validateBody(scheduleSchema),
  asyncHandler(async (req, res) => {
    const { applicationId, roundName, date, startTime, endTime, mode, venueOrLink, notes } =
      req.body;

    if (endTime <= startTime) {
      throw new AppError('End time must be after start time.', 400);
    }

    const app = await prisma.application.findUnique({
      where: { id: applicationId },
      include: { opening: true, student: true },
    });
    if (!app) throw new AppError('Application not found.', 404);
    if (
      req.user.role === 'Recruiter' &&
      app.opening.companyId !== req.user.company?.id
    ) {
      throw new AppError('Cannot schedule interviews for another company.', 403);
    }

    const sameDayInterviews = await prisma.interview.findMany({
      where: { date },
      include: { opening: true },
    });
    const clashes = sameDayInterviews.filter((intv) => {
      if (!overlaps(startTime, endTime, intv.startTime, intv.endTime)) return false;
      return (
        intv.studentId === app.studentId ||
        intv.opening.companyId === app.opening.companyId
      );
    });

    const count = await prisma.interview.count();
    const id = `INT-${301 + count}`;

    const interview = await prisma.$transaction(async (tx) => {
      const created = await tx.interview.create({
        data: {
          id,
          applicationId,
          openingId: app.openingId,
          studentId: app.studentId,
          roundName,
          date,
          startTime,
          endTime,
          mode,
          venueOrLink,
          notes,
          result: 'Pending',
        },
      });

      const history = Array.isArray(app.history) ? app.history : [];
      await tx.application.update({
        where: { id: app.id },
        data: {
          status: 'Interview Scheduled',
          history: [
            ...history,
            {
              status: 'Interview Scheduled',
              date: todayIso(),
              note: `${roundName} scheduled on ${date} (${startTime}-${endTime}).`,
            },
          ],
        },
      });

      await createNotification(tx, {
        userId: app.student.userId,
        title: `Interview Scheduled — ${app.opening.title}`,
        message: `${roundName} on ${date} from ${startTime} to ${endTime}.`,
        category: 'Interview',
      });

      await recordAudit(tx, {
        actor: `${req.user.name} (${req.user.role})`,
        role: req.user.role,
        actionType: 'INTERVIEW_SCHEDULED',
        target: `${app.student.name} (${app.opening.title})`,
        details: `Scheduled ${roundName} on ${date} ${startTime}.`,
      });

      return created;
    });

    await sendMail({
      to: app.student.email,
      subject: `IPMS Interview Scheduled: ${app.opening.title}`,
      text: `${roundName} scheduled on ${date} (${startTime}-${endTime}) via ${mode}: ${venueOrLink}`,
    });

    res.status(201).json({ interview, clashesDetected: clashes.length });
  })
);

router.patch(
  '/:id/result',
  authenticate,
  requireRole('Recruiter', 'Admin'),
  validateBody(resultSchema),
  asyncHandler(async (req, res) => {
    const { result } = req.body;
    const intv = await prisma.interview.findUnique({
      where: { id: req.params.id },
      include: { application: true, opening: true, student: true },
    });
    if (!intv) throw new AppError('Interview not found.', 404);
    if (
      req.user.role === 'Recruiter' &&
      intv.opening.companyId !== req.user.company?.id
    ) {
      throw new AppError('Unauthorized.', 403);
    }

    const nextAppStatus = result === 'Passed' ? 'Selected' : 'Rejected';

    const updated = await prisma.$transaction(async (tx) => {
      const row = await tx.interview.update({
        where: { id: intv.id },
        data: { result },
      });

      const history = Array.isArray(intv.application.history)
        ? intv.application.history
        : [];
      await tx.application.update({
        where: { id: intv.applicationId },
        data: {
          status: nextAppStatus,
          history: [
            ...history,
            {
              status: nextAppStatus,
              date: todayIso(),
              note: `Interview (${intv.roundName}) marked ${result}.`,
            },
          ],
        },
      });

      await recordAudit(tx, {
        actor: `${req.user.name} (${req.user.role})`,
        role: req.user.role,
        actionType: 'INTERVIEW_RESULT_RECORDED',
        target: `${intv.student.name} — ${intv.roundName}`,
        details: `Recorded result: ${result}.`,
      });

      return row;
    });

    res.json({ interview: updated, applicationStatus: nextAppStatus });
  })
);

export default router;
