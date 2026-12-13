export const DEMO_TODAY = new Date('2026-12-13T09:00:00');

export function daysUntil(dateStr) {
  if (!dateStr) return 0;
  const target = new Date(`${dateStr}T23:59:59`);
  const diffMs = target.getTime() - DEMO_TODAY.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function formatDeadlineCountdown(dateStr) {
  const days = daysUntil(dateStr);
  if (days < 0) return 'Closed';
  if (days === 0) return 'Closes today';
  if (days === 1) return '1 day left';
  return `${days} days left`;
}

export function evaluateEligibility(student, opening) {
  if (!student || !opening) {
    return { eligible: false, checks: [] };
  }

  const { eligibility } = opening;
  const cgpaPassed = Number(student.cgpa) >= Number(eligibility.minCgpa);
  const backlogsPassed = Number(student.backlogs) <= Number(eligibility.maxBacklogs);
  const branchPassed = eligibility.allowedBranches.includes(student.branch);
  const gradYearPassed = Number(student.graduationYear) === Number(eligibility.graduationYear);

  const checks = [
    {
      key: 'cgpa',
      label: `Minimum CGPA ≥ ${eligibility.minCgpa}`,
      passed: cgpaPassed,
      reason: cgpaPassed
        ? `Your CGPA (${student.cgpa}) meets the ${eligibility.minCgpa} threshold.`
        : `Your CGPA (${student.cgpa}) is below the required ${eligibility.minCgpa}.`,
    },
    {
      key: 'backlogs',
      label: `Active backlogs ≤ ${eligibility.maxBacklogs}`,
      passed: backlogsPassed,
      reason: backlogsPassed
        ? `Your active backlogs (${student.backlogs}) are within the limit (${eligibility.maxBacklogs}).`
        : `You have ${student.backlogs} active backlogs; maximum allowed is ${eligibility.maxBacklogs}.`,
    },
    {
      key: 'branch',
      label: `Branch in [${eligibility.allowedBranches.join(', ')}]`,
      passed: branchPassed,
      reason: branchPassed
        ? `Your branch (${student.branch}) is eligible.`
        : `Your branch (${student.branch}) is not in the allowed list (${eligibility.allowedBranches.join(', ')}).`,
    },
    {
      key: 'gradYear',
      label: `Graduation year = ${eligibility.graduationYear}`,
      passed: gradYearPassed,
      reason: gradYearPassed
        ? `Your graduation year (${student.graduationYear}) matches.`
        : `Your graduation year (${student.graduationYear}) does not match ${eligibility.graduationYear}.`,
    },
  ];

  return {
    eligible: checks.every((c) => c.passed),
    checks,
  };
}

export function calculateProfileCompletion(student) {
  if (!student) return 0;
  let score = 0;
  if (student.name && student.email && student.prn) score += 25;
  if (student.phone) score += 15;
  if (student.semesterCgpas && student.semesterCgpas.length >= 6) score += 20;
  if (student.skills && student.skills.length >= 3) score += 20;
  if (student.resumes && student.resumes.length >= 1) score += 20;
  return Math.min(100, score);
}

export function timesOverlap(startA, endA, startB, endB) {
  const toMinutes = (t) => {
    const [h, m] = t.split(':').map(Number);
    return h * 60 + m;
  };
  const a1 = toMinutes(startA);
  const a2 = toMinutes(endA);
  const b1 = toMinutes(startB);
  const b2 = toMinutes(endB);
  return a1 < b2 && b1 < a2;
}
