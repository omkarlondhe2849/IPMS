import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';

import { apiLimiter } from './middleware/rateLimit.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { cacheInvalidationMiddleware, getCacheHealth } from './adapters/cache.adapter.js';

import authRoutes from './modules/auth.module.js';
import studentRoutes from './modules/student.module.js';
import companyRoutes from './modules/company.module.js';
import opportunityRoutes from './modules/opportunity.module.js';
import eligibilityRoutes from './modules/eligibility.module.js';
import applicationRoutes from './modules/application.module.js';
import driveRoutes from './modules/drive.module.js';
import interviewRoutes from './modules/interview.module.js';
import offerRoutes from './modules/offer.module.js';
import notificationRoutes from './modules/notification.module.js';
import reportRoutes from './modules/report.module.js';
import adminRoutes from './modules/admin.module.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.use(helmet());

  const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        if (origin.endsWith('.vercel.app')) {
          return callback(null, true);
        }
        return callback(new Error('Not allowed by CORS'));
      },
      credentials: true,
      exposedHeaders: ['X-Cache', 'X-Cache-Backend'],
    })
  );

  app.use(express.json({ limit: '2mb' }));
  app.use(cookieParser());
  app.use('/api/v1', apiLimiter);
  app.use('/api/v1', cacheInvalidationMiddleware);

  app.get('/api/v1/health', async (_req, res) => {
    const cache = await getCacheHealth();
    res.json({ ok: true, service: 'ipms-backend', version: 'v1', cache });
  });

  // 12 Modular Monolith Domain Modules
  app.use('/api/v1/auth', authRoutes);          // AUTH
  app.use('/api/v1/students', studentRoutes);     // STU
  app.use('/api/v1/companies', companyRoutes);    // COM
  app.use('/api/v1/openings', opportunityRoutes); // OPP
  app.use('/api/v1/eligibility', eligibilityRoutes); // ELG
  app.use('/api/v1/applications', applicationRoutes); // APP
  app.use('/api/v1/drives', driveRoutes);         // DRV
  app.use('/api/v1/interviews', interviewRoutes); // INT
  app.use('/api/v1/offers', offerRoutes);         // OFR
  app.use('/api/v1/notifications', notificationRoutes); // NTF
  app.use('/api/v1/reports', reportRoutes);       // RPT
  app.use('/api/v1/admin', adminRoutes);          // ADM
  app.use('/api/v1', adminRoutes);                // /bootstrap & /demo/reset

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
