import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../db/prisma.js';
import { authenticate, signAuthToken } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimit.js';
import { validateBody } from '../middleware/validate.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { sendMail } from '../adapters/mail.adapter.js';
import { recordAudit } from '../utils/helpers.js';
import { buildBootstrapPayload } from './admin.module.js';

const router = Router();

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

const registerSchema = z.object({
  name: z.string().min(2, 'Full name is required.'),
  email: z
    .string()
    .email('Invalid email.')
    .refine((e) => e.toLowerCase().endsWith('@college.edu'), {
      message: 'Email must belong to the @college.edu domain.',
    }),
  prn: z.string().min(6, 'PRN must be at least 6 characters.'),
  branch: z.string().min(2),
  graduationYear: z.coerce.number().int().min(2020).max(2035),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
});

const demoLoginSchema = z.object({
  role: z.enum(['Student', 'Recruiter', 'TPO', 'Admin']),
  studentId: z.string().optional(),
  companyId: z.string().optional(),
});

function setSessionCookie(res, token) {
  res.cookie('ipms_token', token, {
    httpOnly: true,
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

router.post(
  '/login',
  authLimiter,
  validateBody(loginSchema),
  asyncHandler(async (req, res) => {
    const email = req.body.email.trim().toLowerCase();
    const user = await prisma.user.findUnique({
      where: { email },
      include: { student: true, company: true },
    });

    if (!user) {
      throw new AppError('Invalid email or password.', 401);
    }
    if (user.status !== 'Active') {
      throw new AppError('Account is deactivated. Contact Administrator.', 403);
    }

    const valid = await bcrypt.compare(req.body.password, user.passwordHash);
    if (!valid) {
      throw new AppError('Invalid email or password.', 401);
    }

    const token = signAuthToken(user);
    setSessionCookie(res, token);
    const bootstrap = await buildBootstrapPayload(prisma, user);

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        studentId: user.student?.id || null,
        companyId: user.company?.id || null,
      },
      bootstrap,
    });
  })
);

router.post(
  '/demo-login',
  validateBody(demoLoginSchema),
  asyncHandler(async (req, res) => {
    const { role, studentId, companyId } = req.body;
    let fullUser = null;

    if (role === 'Student' && studentId) {
      const stu = await prisma.student.findUnique({
        where: { id: studentId },
        include: { user: { include: { student: true, company: true } } },
      });
      fullUser = stu?.user || null;
    } else if (role === 'Recruiter' && companyId) {
      const cmp = await prisma.company.findUnique({
        where: { id: companyId },
        include: { recruiterUser: { include: { student: true, company: true } } },
      });
      fullUser = cmp?.recruiterUser || null;
    }

    if (!fullUser) {
      fullUser = await prisma.user.findFirst({
        where: { role, status: 'Active' },
        include: { student: true, company: true },
        orderBy: { id: 'asc' },
      });
    }

    if (!fullUser) {
      throw new AppError(`No active ${role} demo account available.`, 404);
    }

    const token = signAuthToken(fullUser);
    setSessionCookie(res, token);
    const bootstrap = await buildBootstrapPayload(prisma, fullUser);

    res.json({
      token,
      user: {
        id: fullUser.id,
        name: fullUser.name,
        email: fullUser.email,
        role: fullUser.role,
        department: fullUser.department,
        studentId: fullUser.student?.id || null,
        companyId: fullUser.company?.id || null,
      },
      bootstrap,
    });
  })
);

router.post(
  '/register',
  authLimiter,
  validateBody(registerSchema),
  asyncHandler(async (req, res) => {
    const { name, prn, branch, graduationYear, password } = req.body;
    const email = req.body.email.trim().toLowerCase();

    const passwordHash = await bcrypt.hash(password, 10);
    const count = await prisma.student.count();
    const studentId = `STU-${String(count + 1).padStart(3, '0')}`;
    const userId = `USR-${Date.now().toString().slice(-5)}`;

    const created = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          id: userId,
          name: name.trim(),
          email,
          passwordHash,
          role: 'Student',
          department: branch,
          status: 'Active',
          emailVerified: false,
        },
      });

      const student = await tx.student.create({
        data: {
          id: studentId,
          userId: user.id,
          name: name.trim(),
          email,
          prn: prn.trim().toUpperCase(),
          branch,
          graduationYear,
          cgpa: 8.0,
          backlogs: 0,
          status: 'Pending',
          skills: ['Java', 'SQL'],
          semesterCgpas: [
            { sem: 'Sem 1', sgpa: 8.0 },
            { sem: 'Sem 2', sgpa: 8.0 },
            { sem: 'Sem 3', sgpa: 8.0 },
            { sem: 'Sem 4', sgpa: 8.0 },
            { sem: 'Sem 5', sgpa: 8.0 },
            { sem: 'Sem 6', sgpa: 8.0 },
          ],
        },
      });

      await recordAudit(tx, {
        actor: `${student.name} (Student)`,
        role: 'Student',
        actionType: 'STUDENT_REGISTERED',
        target: `${student.name} (${student.prn})`,
        details: 'New student registered via self-service portal.',
      });

      return { user, student };
    });

    await sendMail({
      to: email,
      subject: 'IPMS — Verify your institute email',
      text: `Welcome ${name}. Your demo verification code is 482910.`,
    });

    const token = signAuthToken(created.user);
    setSessionCookie(res, token);

    res.status(201).json({
      token,
      student: { ...created.student, resumes: [] },
      user: {
        id: created.user.id,
        name: created.user.name,
        email: created.user.email,
        role: created.user.role,
        studentId: created.student.id,
      },
    });
  })
);

router.post(
  '/verify-email',
  validateBody(z.object({ email: z.string().email(), code: z.string().length(6) })),
  asyncHandler(async (req, res) => {
    const email = req.body.email.trim().toLowerCase();
    const user = await prisma.user.update({
      where: { email },
      data: { emailVerified: true },
    });
    res.json({ verified: true, email: user.email });
  })
);

router.post(
  '/forgot-password',
  authLimiter,
  validateBody(z.object({ email: z.string().email() })),
  asyncHandler(async (req, res) => {
    const email = req.body.email.trim().toLowerCase();
    await sendMail({
      to: email,
      subject: 'IPMS — Password Reset Request',
      text: 'Use the Reset Password screen to update your IPMS password.',
    });
    res.json({ sent: true });
  })
);

router.post(
  '/reset-password',
  authLimiter,
  validateBody(
    z.object({
      email: z.string().email(),
      password: z.string().min(8),
    })
  ),
  asyncHandler(async (req, res) => {
    const email = req.body.email.trim().toLowerCase();
    const passwordHash = await bcrypt.hash(req.body.password, 10);
    await prisma.user.update({
      where: { email },
      data: { passwordHash },
    });
    res.json({ updated: true });
  })
);

router.get(
  '/me',
  authenticate,
  asyncHandler(async (req, res) => {
    res.json({
      user: {
        id: req.user.id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        department: req.user.department,
        studentId: req.user.student?.id || null,
        companyId: req.user.company?.id || null,
      },
    });
  })
);

router.post('/logout', (_req, res) => {
  res.clearCookie('ipms_token');
  res.json({ ok: true });
});

export default router;
