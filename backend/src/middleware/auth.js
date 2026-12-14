import jwt from 'jsonwebtoken';
import { prisma } from '../db/prisma.js';
import { AppError } from './errorHandler.js';
import { cacheGet, cacheSet } from '../adapters/cache.adapter.js';

const JWT_SECRET = process.env.JWT_SECRET || 'ipms-dev-secret-change-in-production';

export function signAuthToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export async function authenticate(req, _res, next) {
  try {
    const authHeader = req.headers.authorization;
    const token =
      (authHeader && authHeader.startsWith('Bearer ')
        ? authHeader.slice(7)
        : null) || req.cookies?.ipms_token;

    if (!token) {
      throw new AppError('Authentication required.', 401);
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const cacheKey = `ipms:auth:user:${decoded.sub}`;
    const cached = await cacheGet(cacheKey);
    let user = cached.value;

    if (!user) {
      const dbUser = await prisma.user.findUnique({
        where: { id: decoded.sub },
        include: { student: true, company: true },
      });
      if (dbUser) {
        const { passwordHash: _omitted, ...safeUser } = dbUser;
        user = safeUser;
        await cacheSet(cacheKey, user, 30);
      }
    }

    if (!user) {
      throw new AppError('User session no longer exists.', 401);
    }
    if (user.status !== 'Active') {
      throw new AppError('User account is deactivated.', 403);
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
      return next(new AppError('Invalid or expired session token.', 401));
    }
    next(err);
  }
}

export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401));
    }
    if (!roles.includes(req.user.role)) {
      return next(
        new AppError(
          `Access denied. Requires role: ${roles.join(' or ')}.`,
          403
        )
      );
    }
    next();
  };
}
