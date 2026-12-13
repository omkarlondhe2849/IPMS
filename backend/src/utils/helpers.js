export function nowTimestamp() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function todayIso() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function formatOpening(op) {
  if (!op) return null;
  return {
    id: op.id,
    companyId: op.companyId,
    title: op.title,
    type: op.type,
    packageLabel: op.packageLabel,
    packageNumericLpa: op.packageNumericLpa,
    location: op.location,
    deadline: op.deadline,
    approvalStatus: op.approvalStatus,
    tpoComment: op.tpoComment,
    description: op.description,
    responsibilities: op.responsibilities || [],
    eligibility: {
      minCgpa: op.minCgpa,
      maxBacklogs: op.maxBacklogs,
      allowedBranches: op.allowedBranches || [],
      graduationYear: op.graduationYear,
    },
    driveId: op.driveId,
  };
}

export function formatSettings(row) {
  return {
    branches: row.branches,
    academicYears: row.academicYears,
    activeAcademicYear: row.activeAcademicYear,
    policies: {
      requireVerificationToApply: row.requireVerificationToApply,
      maxActiveOffersPerStudent: row.maxActiveOffersPerStudent,
      allowOfferDecline: row.allowOfferDecline,
      dreamOfferThresholdLpa: row.dreamOfferThresholdLpa,
      maxResumeSizeMb: row.maxResumeSizeMb,
    },
  };
}

export async function recordAudit(prisma, { actor, role, actionType, target, details }) {
  const id = `LOG-${Date.now().toString().slice(-5)}-${Math.floor(Math.random() * 90 + 10)}`;
  return prisma.auditLog.create({
    data: {
      id,
      timestamp: nowTimestamp(),
      actor,
      role,
      actionType,
      target,
      details,
    },
  });
}

export async function createNotification(prisma, { userId, title, message, category = 'General' }) {
  if (!userId) return null;
  const id = `NTF-${Date.now().toString().slice(-5)}-${Math.floor(Math.random() * 90 + 10)}`;
  return prisma.notification.create({
    data: {
      id,
      userId,
      title,
      message,
      date: nowTimestamp(),
      read: false,
      category,
    },
  });
}
