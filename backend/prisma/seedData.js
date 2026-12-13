import bcrypt from 'bcryptjs';
import {
  INITIAL_STUDENTS,
  INITIAL_COMPANIES,
  INITIAL_OPENINGS,
  INITIAL_APPLICATIONS,
  INITIAL_INTERVIEWS,
  INITIAL_OFFERS,
  INITIAL_DRIVES,
  INITIAL_NOTIFICATIONS,
  INITIAL_USERS,
  INITIAL_SETTINGS,
  INITIAL_AUDIT_LOGS,
} from './seedConstants.js';

export async function resetAndSeedDatabase(prisma) {
  const defaultPasswordHash = await bcrypt.hash('Demo@1234', 10);

  // Clear in dependency-safe order
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.offer.deleteMany();
  await prisma.interview.deleteMany();
  await prisma.application.deleteMany();
  await prisma.opening.deleteMany();
  await prisma.placementDrive.deleteMany();
  await prisma.resume.deleteMany();
  await prisma.student.deleteMany();
  await prisma.company.deleteMany();
  await prisma.user.deleteMany();
  await prisma.systemSetting.deleteMany();

  // 1. Settings
  await prisma.systemSetting.create({
    data: {
      id: 1,
      branches: INITIAL_SETTINGS.branches,
      academicYears: INITIAL_SETTINGS.academicYears,
      activeAcademicYear: INITIAL_SETTINGS.activeAcademicYear,
      requireVerificationToApply: INITIAL_SETTINGS.policies.requireVerificationToApply,
      maxActiveOffersPerStudent: INITIAL_SETTINGS.policies.maxActiveOffersPerStudent,
      allowOfferDecline: INITIAL_SETTINGS.policies.allowOfferDecline,
      dreamOfferThresholdLpa: INITIAL_SETTINGS.policies.dreamOfferThresholdLpa,
      maxResumeSizeMb: INITIAL_SETTINGS.policies.maxResumeSizeMb,
    },
  });

  // 2. Users (TPO, Admin, Recruiters, and all 12 Students)
  const studentUserMap = {};
  for (const stu of INITIAL_STUDENTS) {
    const existing = INITIAL_USERS.find((u) => u.linkedStudentId === stu.id);
    const userId = existing?.id || `USR-${stu.id}`;
    await prisma.user.create({
      data: {
        id: userId,
        name: stu.name,
        email: stu.email,
        passwordHash: defaultPasswordHash,
        role: 'Student',
        department: stu.branch,
        status: existing?.status || 'Active',
        emailVerified: true,
      },
    });
    studentUserMap[stu.id] = userId;
  }

  const companyUserMap = {};
  for (const cmp of INITIAL_COMPANIES) {
    const existing = INITIAL_USERS.find((u) => u.linkedCompanyId === cmp.id);
    const userId = existing?.id || `USR-${cmp.id}`;
    await prisma.user.create({
      data: {
        id: userId,
        name: cmp.contactName,
        email: cmp.contactEmail,
        passwordHash: defaultPasswordHash,
        role: 'Recruiter',
        department: cmp.name,
        status: existing?.status || 'Active',
        emailVerified: true,
      },
    });
    companyUserMap[cmp.id] = userId;
  }

  for (const u of INITIAL_USERS) {
    if (u.role === 'TPO' || u.role === 'Admin') {
      await prisma.user.create({
        data: {
          id: u.id,
          name: u.name,
          email: u.email,
          passwordHash: defaultPasswordHash,
          role: u.role,
          department: u.department,
          status: u.status,
          emailVerified: true,
        },
      });
    }
  }

  // 3. Students & Resumes
  for (const stu of INITIAL_STUDENTS) {
    await prisma.student.create({
      data: {
        id: stu.id,
        userId: studentUserMap[stu.id],
        name: stu.name,
        email: stu.email,
        prn: stu.prn,
        branch: stu.branch,
        graduationYear: stu.graduationYear,
        cgpa: stu.cgpa,
        backlogs: stu.backlogs,
        phone: stu.phone || '',
        status: stu.status,
        verificationComment: stu.verificationComment || '',
        skills: stu.skills,
        semesterCgpas: stu.semesterCgpas,
      },
    });

    for (const res of stu.resumes) {
      await prisma.resume.create({
        data: {
          id: res.id,
          studentId: stu.id,
          fileName: res.fileName,
          storageKey: `seed/${res.fileName}`,
          sizeKb: res.sizeKb,
          uploadedAt: res.uploadedAt,
          isActive: res.isActive,
        },
      });
    }
  }

  // 4. Companies
  for (const cmp of INITIAL_COMPANIES) {
    await prisma.company.create({
      data: {
        id: cmp.id,
        recruiterUserId: companyUserMap[cmp.id],
        name: cmp.name,
        type: cmp.type,
        status: cmp.status,
        industry: cmp.industry,
        location: cmp.location,
        website: cmp.website,
        contactName: cmp.contactName,
        contactEmail: cmp.contactEmail,
        contactPhone: cmp.contactPhone,
        description: cmp.description,
        reviewComment: cmp.reviewComment || '',
      },
    });
  }

  // 5. Placement Drives
  for (const drv of INITIAL_DRIVES) {
    await prisma.placementDrive.create({
      data: {
        id: drv.id,
        name: drv.name,
        academicYear: drv.academicYear,
        startDate: drv.startDate,
        endDate: drv.endDate,
        status: drv.status,
        coordinator: drv.coordinator,
        description: drv.description,
      },
    });
  }

  // 6. Openings
  for (const op of INITIAL_OPENINGS) {
    await prisma.opening.create({
      data: {
        id: op.id,
        companyId: op.companyId,
        driveId: op.driveId || null,
        title: op.title,
        type: op.type,
        packageLabel: op.packageLabel,
        packageNumericLpa: op.packageNumericLpa || 0,
        location: op.location,
        deadline: op.deadline,
        approvalStatus: op.approvalStatus,
        tpoComment: op.tpoComment || '',
        description: op.description,
        responsibilities: op.responsibilities || [],
        minCgpa: op.eligibility.minCgpa,
        maxBacklogs: op.eligibility.maxBacklogs,
        allowedBranches: op.eligibility.allowedBranches,
        graduationYear: op.eligibility.graduationYear,
      },
    });
  }

  // 7. Applications
  for (const app of INITIAL_APPLICATIONS) {
    await prisma.application.create({
      data: {
        id: app.id,
        openingId: app.openingId,
        studentId: app.studentId,
        resumeId: app.resumeId,
        status: app.status,
        appliedAt: app.appliedAt,
        history: app.history,
      },
    });
  }

  // 8. Interviews
  for (const intv of INITIAL_INTERVIEWS) {
    await prisma.interview.create({
      data: {
        id: intv.id,
        applicationId: intv.applicationId,
        openingId: intv.openingId,
        studentId: intv.studentId,
        roundName: intv.roundName,
        date: intv.date,
        startTime: intv.startTime,
        endTime: intv.endTime,
        mode: intv.mode,
        venueOrLink: intv.venueOrLink,
        notes: intv.notes || '',
        result: intv.result,
      },
    });
  }

  // 9. Offers
  for (const ofr of INITIAL_OFFERS) {
    await prisma.offer.create({
      data: {
        id: ofr.id,
        applicationId: ofr.applicationId,
        openingId: ofr.openingId,
        studentId: ofr.studentId,
        packageLabel: ofr.packageLabel,
        joiningDate: ofr.joiningDate,
        respondBy: ofr.respondBy,
        status: ofr.status,
        issuedAt: ofr.issuedAt,
        notes: ofr.notes || '',
      },
    });
  }

  // 10. Notifications
  for (const ntf of INITIAL_NOTIFICATIONS) {
    const userId = studentUserMap[ntf.userId] || ntf.userId;
    await prisma.notification.create({
      data: {
        id: ntf.id,
        userId,
        title: ntf.title,
        message: ntf.message,
        date: ntf.date,
        read: ntf.read,
        category: ntf.category,
      },
    });
  }

  // 11. Audit Logs
  for (const log of INITIAL_AUDIT_LOGS) {
    await prisma.auditLog.create({
      data: {
        id: log.id,
        timestamp: log.timestamp,
        actor: log.actor,
        role: log.role,
        actionType: log.actionType,
        target: log.target,
        details: log.details,
      },
    });
  }
}
