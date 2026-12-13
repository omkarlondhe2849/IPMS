import { Router } from 'express';
import { prisma } from '../db/prisma.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

export function evaluateEligibilityRules(student, opening) {
  const allowedBranches = Array.isArray(opening.allowedBranches)
    ? opening.allowedBranches
    : opening.eligibility?.allowedBranches || [];

  const minCgpa = opening.minCgpa ?? opening.eligibility?.minCgpa;
  const maxBacklogs = opening.maxBacklogs ?? opening.eligibility?.maxBacklogs;
  const graduationYear = opening.graduationYear ?? opening.eligibility?.graduationYear;

  const cgpaPassed = Number(student.cgpa) >= Number(minCgpa);
  const backlogsPassed = Number(student.backlogs) <= Number(maxBacklogs);
  const branchPassed = allowedBranches.includes(student.branch);
  const gradYearPassed = Number(student.graduationYear) === Number(graduationYear);

  const checks = [
    {
      key: 'cgpa',
      label: `Minimum CGPA ≥ ${minCgpa}`,
      passed: cgpaPassed,
      reason: cgpaPassed
        ? `Your CGPA (${student.cgpa}) meets the ${minCgpa} threshold.`
        : `Your CGPA (${student.cgpa}) is below the required ${minCgpa}.`,
    },
    {
      key: 'backlogs',
      label: `Active backlogs ≤ ${maxBacklogs}`,
      passed: backlogsPassed,
      reason: backlogsPassed
        ? `Your active backlogs (${student.backlogs}) are within the limit (${maxBacklogs}).`
        : `You have ${student.backlogs} active backlogs; maximum allowed is ${maxBacklogs}.`,
    },
    {
      key: 'branch',
      label: `Branch in [${allowedBranches.join(', ')}]`,
      passed: branchPassed,
      reason: branchPassed
        ? `Your branch (${student.branch}) is eligible.`
        : `Your branch (${student.branch}) is not in [${allowedBranches.join(', ')}].`,
    },
    {
      key: 'gradYear',
      label: `Graduation year = ${graduationYear}`,
      passed: gradYearPassed,
      reason: gradYearPassed
        ? `Your graduation year (${student.graduationYear}) matches.`
        : `Your graduation year (${student.graduationYear}) does not match ${graduationYear}.`,
    },
  ];

  return {
    eligible: checks.every((c) => c.passed),
    checks,
  };
}

router.get(
  '/:openingId',
  authenticate,
  requireRole('Student'),
  asyncHandler(async (req, res) => {
    const student = req.user.student;
    if (!student) throw new AppError('Student profile not found.', 404);

    const opening = await prisma.opening.findUnique({
      where: { id: req.params.openingId },
    });
    if (!opening) throw new AppError('Opening not found.', 404);

    res.json(evaluateEligibilityRules(student, opening));
  })
);

export default router;
