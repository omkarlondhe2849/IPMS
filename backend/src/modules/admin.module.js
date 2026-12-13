import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../db/prisma.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { formatOpening, formatSettings, recordAudit } from '../utils/helpers.js';
import { resetAndSeedDatabase } from '../../prisma/seedData.js';

const router = Router();

const createUserSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  role: z.enum(['TPO', 'Admin', 'Student', 'Recruiter']),
  department: z.string().min(2),
});

const roleSchema = z.object({
  role: z.enum(['TPO', 'Admin', 'Student', 'Recruiter']),
});

const settingsSchema = z.object({
  branches: z.array(z.string()).min(1),
  academicYears: z.array(z.coerce.number().int()).min(1),
  activeAcademicYear: z.coerce.number().int(),
  policies: z.object({
    requireVerificationToApply: z.boolean(),
    maxActiveOffersPerStudent: z.coerce.number().int().min(1),
    allowOfferDecline: z.boolean(),
    dreamOfferThresholdLpa: z.coerce.number().positive(),
    maxResumeSizeMb: z.coerce.number().int().min(1),
  }),
});

// Role-scoped bootstrap endpoint for the SPA
router.get(
  '/bootstrap',
  authenticate,
  asyncHandler(async (req, res) => {
    const role = req.user.role;
    const settingsRow = await prisma.systemSetting.findUnique({ where: { id: 1 } });
    const settings = settingsRow ? formatSettings(settingsRow) : null;

    if (role === 'Student') {
      const studentId = req.user.student?.id;
      const [student, companies, openings, applications, interviews, offers, notifications] =
        await Promise.all([
          studentId
            ? prisma.student.findUnique({
                where: { id: studentId },
                include: { resumes: { orderBy: { createdAt: 'desc' } } },
              })
            : null,
          prisma.company.findMany({ where: { status: 'Approved' }, orderBy: { id: 'asc' } }),
          prisma.opening.findMany({
            where: { approvalStatus: 'Approved' },
            orderBy: { id: 'asc' },
          }),
          studentId
            ? prisma.application.findMany({
                where: { studentId },
                orderBy: { createdAt: 'desc' },
              })
            : [],
          studentId
            ? prisma.interview.findMany({
                where: { studentId },
                orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
              })
            : [],
          studentId
            ? prisma.offer.findMany({
                where: { studentId },
                orderBy: { createdAt: 'desc' },
              })
            : [],
          prisma.notification.findMany({
            where: { userId: req.user.id },
            orderBy: { createdAt: 'desc' },
          }),
        ]);

      return res.json({
        students: student ? [student] : [],
        companies,
        openings: openings.map(formatOpening),
        applications,
        interviews,
        offers,
        drives: [],
        notifications: notifications.map((n) => ({
          ...n,
          userId: student?.id || n.userId,
        })),
        users: [],
        settings,
        auditLogs: [],
      });
    }

    if (role === 'Recruiter') {
      const companyId = req.user.company?.id;
      const [company, openings] = await Promise.all([
        companyId ? prisma.company.findUnique({ where: { id: companyId } }) : null,
        companyId
          ? prisma.opening.findMany({
              where: { companyId },
              orderBy: { id: 'asc' },
            })
          : [],
      ]);
      const openingIds = openings.map((o) => o.id);
      const [applications, interviews, offers] = await Promise.all([
        openingIds.length > 0
          ? prisma.application.findMany({
              where: { openingId: { in: openingIds } },
              orderBy: { createdAt: 'desc' },
            })
          : [],
        openingIds.length > 0
          ? prisma.interview.findMany({
              where: { openingId: { in: openingIds } },
              orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
            })
          : [],
        openingIds.length > 0
          ? prisma.offer.findMany({
              where: { openingId: { in: openingIds } },
              orderBy: { createdAt: 'desc' },
            })
          : [],
      ]);
      const applicantStudentIds = Array.from(
        new Set(applications.map((a) => a.studentId))
      );
      const students =
        applicantStudentIds.length > 0
          ? await prisma.student.findMany({
              where: { id: { in: applicantStudentIds } },
              include: { resumes: { orderBy: { createdAt: 'desc' } } },
            })
          : [];

      return res.json({
        students,
        companies: company ? [company] : [],
        openings: openings.map(formatOpening),
        applications,
        interviews,
        offers,
        drives: [],
        notifications: [],
        users: [],
        settings,
        auditLogs: [],
      });
    }

    if (role === 'TPO') {
      const [students, companies, openings, applications, interviews, offers, drives] =
        await Promise.all([
          prisma.student.findMany({
            include: { resumes: { orderBy: { createdAt: 'desc' } } },
            orderBy: { id: 'asc' },
          }),
          prisma.company.findMany({ orderBy: { id: 'asc' } }),
          prisma.opening.findMany({ orderBy: { id: 'asc' } }),
          prisma.application.findMany({ orderBy: { createdAt: 'desc' } }),
          prisma.interview.findMany({ orderBy: [{ date: 'asc' }, { startTime: 'asc' }] }),
          prisma.offer.findMany({ orderBy: { createdAt: 'desc' } }),
          prisma.placementDrive.findMany({
            include: { openings: { select: { id: true } } },
            orderBy: { id: 'asc' },
          }),
        ]);

      return res.json({
        students,
        companies,
        openings: openings.map(formatOpening),
        applications,
        interviews,
        offers,
        drives: drives.map((d) => ({
          ...d,
          openingIds: d.openings.map((o) => o.id),
        })),
        notifications: [],
        users: [],
        settings,
        auditLogs: [],
      });
    }

    // Admin
    const [users, auditLogs] = await Promise.all([
      prisma.user.findMany({
        include: { student: { select: { id: true } }, company: { select: { id: true } } },
        orderBy: { id: 'asc' },
      }),
      prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' } }),
    ]);

    return res.json({
      students: [],
      companies: [],
      openings: [],
      applications: [],
      interviews: [],
      offers: [],
      drives: [],
      notifications: [],
      users: users.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        department: u.department,
        status: u.status,
        linkedStudentId: u.student?.id || undefined,
        linkedCompanyId: u.company?.id || undefined,
      })),
      settings,
      auditLogs,
    });
  })
);

// Demo Reset endpoint for live presentations
router.post(
  '/demo/reset',
  asyncHandler(async (_req, res) => {
    await resetAndSeedDatabase(prisma);
    res.json({ reset: true });
  })
);

router.get(
  '/users',
  authenticate,
  requireRole('Admin'),
  asyncHandler(async (_req, res) => {
    const users = await prisma.user.findMany({
      include: { student: { select: { id: true } }, company: { select: { id: true } } },
      orderBy: { id: 'asc' },
    });
    res.json({
      users: users.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        department: u.department,
        status: u.status,
        linkedStudentId: u.student?.id,
        linkedCompanyId: u.company?.id,
      })),
    });
  })
);

router.post(
  '/users',
  authenticate,
  requireRole('Admin'),
  validateBody(createUserSchema),
  asyncHandler(async (req, res) => {
    const passwordHash = await bcrypt.hash('Demo@1234', 10);
    const id = `USR-${Date.now().toString().slice(-5)}`;
    const user = await prisma.user.create({
      data: {
        id,
        name: req.body.name.trim(),
        email: req.body.email.trim().toLowerCase(),
        passwordHash,
        role: req.body.role,
        department: req.body.department.trim(),
        status: 'Active',
        emailVerified: true,
      },
    });

    await recordAudit(prisma, {
      actor: `${req.user.name} (Admin)`,
      role: 'Admin',
      actionType: 'USER_CREATED',
      target: `${user.name} (${user.role})`,
      details: `Created user account for ${user.email}.`,
    });

    res.status(201).json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        status: user.status,
      },
    });
  })
);

router.patch(
  '/users/:id/role',
  authenticate,
  requireRole('Admin'),
  validateBody(roleSchema),
  asyncHandler(async (req, res) => {
    const existing = await prisma.user.findUnique({ where: { id: req.params.id } });
    const updated = await prisma.user.update({
      where: { id: req.params.id },
      data: { role: req.body.role },
    });

    await recordAudit(prisma, {
      actor: `${req.user.name} (Admin)`,
      role: 'Admin',
      actionType: 'USER_ROLE_CHANGED',
      target: updated.name,
      details: `Changed role from ${existing?.role} to ${req.body.role}.`,
    });

    res.json({ user: updated });
  })
);

router.patch(
  '/users/:id/status',
  authenticate,
  requireRole('Admin'),
  asyncHandler(async (req, res) => {
    const existing = await prisma.user.findUnique({ where: { id: req.params.id } });
    const nextStatus = existing?.status === 'Active' ? 'Inactive' : 'Active';
    const updated = await prisma.user.update({
      where: { id: req.params.id },
      data: { status: nextStatus },
    });

    await recordAudit(prisma, {
      actor: `${req.user.name} (Admin)`,
      role: 'Admin',
      actionType: nextStatus === 'Inactive' ? 'USER_DEACTIVATED' : 'USER_ACTIVATED',
      target: updated.name,
      details: `User account status changed to ${nextStatus}.`,
    });

    res.json({ user: updated });
  })
);

router.get(
  '/settings',
  authenticate,
  asyncHandler(async (_req, res) => {
    const row = await prisma.systemSetting.findUnique({ where: { id: 1 } });
    res.json({ settings: row ? formatSettings(row) : null });
  })
);

router.put(
  '/settings',
  authenticate,
  requireRole('Admin'),
  validateBody(settingsSchema),
  asyncHandler(async (req, res) => {
    const { branches, academicYears, activeAcademicYear, policies } = req.body;
    const row = await prisma.systemSetting.upsert({
      where: { id: 1 },
      update: {
        branches,
        academicYears,
        activeAcademicYear,
        ...policies,
      },
      create: {
        id: 1,
        branches,
        academicYears,
        activeAcademicYear,
        ...policies,
      },
    });

    await recordAudit(prisma, {
      actor: `${req.user.name} (Admin)`,
      role: 'Admin',
      actionType: 'POLICY_UPDATED',
      target: 'System Settings',
      details: `Updated branches (${branches.join(', ')}) and placement policies.`,
    });

    res.json({ settings: formatSettings(row) });
  })
);

router.get(
  '/audit-logs',
  authenticate,
  requireRole('Admin'),
  asyncHandler(async (_req, res) => {
    const auditLogs = await prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.json({ auditLogs });
  })
);

export default router;
