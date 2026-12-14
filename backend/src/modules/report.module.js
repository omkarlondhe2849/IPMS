import { Router } from 'express';
import { prisma } from '../db/prisma.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { withCacheAside } from '../adapters/cache.adapter.js';

const router = Router();

router.get(
  '/placements',
  authenticate,
  requireRole('TPO', 'Admin'),
  asyncHandler(async (req, res) => {
    const { year = 'All', branch = 'All', companyId = 'All', format } = req.query;
    const cacheKey = `ipms:reports:placements:${year}:${branch}:${companyId}`;

    const filtered = await withCacheAside(res, cacheKey, 45, async () => {
      const apps = await prisma.application.findMany({
        include: {
          student: true,
          opening: { include: { company: true } },
        },
        orderBy: { appliedAt: 'desc' },
      });

      return apps.filter((a) => {
        if (year !== 'All' && Number(a.student.graduationYear) !== Number(year)) {
          return false;
        }
        if (branch !== 'All' && a.student.branch !== branch) {
          return false;
        }
        if (companyId !== 'All' && a.opening.companyId !== companyId) {
          return false;
        }
        return true;
      });
    });

    if (format === 'csv') {
      const header = [
        'Application ID',
        'Student Name',
        'PRN',
        'Branch',
        'Batch',
        'CGPA',
        'Company',
        'Role',
        'Package',
        'Status',
        'Applied Date',
      ];
      const csvRows = filtered.map((a) => [
        a.id,
        a.student.name,
        a.student.prn,
        a.student.branch,
        a.student.graduationYear,
        a.student.cgpa,
        a.opening.company.name,
        a.opening.title,
        a.opening.packageLabel,
        a.status,
        a.appliedAt,
      ]);
      const csv = [header, ...csvRows]
        .map((line) => line.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
        .join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader(
        'Content-Disposition',
        'attachment; filename="IPMS_Placement_Report.csv"'
      );
      return res.send(csv);
    }

    res.json({ rows: filtered });
  })
);

export default router;
