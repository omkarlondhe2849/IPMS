import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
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
} from '../data/mockData';
import { timesOverlap } from '../utils/eligibility';
import {
  IS_API_ENABLED,
  apiRequest,
  getApiToken,
  setApiToken,
  setOnUnauthorized,
} from '../services/apiClient';

const IPMSContext = createContext(null);

function cloneData(val) {
  return JSON.parse(JSON.stringify(val));
}

function nowTimestamp() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function todayIso() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function IPMSProvider({ children }) {
  const [students, setStudents] = useState(() =>
    IS_API_ENABLED ? [] : cloneData(INITIAL_STUDENTS)
  );
  const [companies, setCompanies] = useState(() =>
    IS_API_ENABLED ? [] : cloneData(INITIAL_COMPANIES)
  );
  const [openings, setOpenings] = useState(() =>
    IS_API_ENABLED ? [] : cloneData(INITIAL_OPENINGS)
  );
  const [applications, setApplications] = useState(() =>
    IS_API_ENABLED ? [] : cloneData(INITIAL_APPLICATIONS)
  );
  const [interviews, setInterviews] = useState(() =>
    IS_API_ENABLED ? [] : cloneData(INITIAL_INTERVIEWS)
  );
  const [offers, setOffers] = useState(() =>
    IS_API_ENABLED ? [] : cloneData(INITIAL_OFFERS)
  );
  const [drives, setDrives] = useState(() =>
    IS_API_ENABLED ? [] : cloneData(INITIAL_DRIVES)
  );
  const [notifications, setNotifications] = useState(() =>
    IS_API_ENABLED ? [] : cloneData(INITIAL_NOTIFICATIONS)
  );
  const [users, setUsers] = useState(() =>
    IS_API_ENABLED ? [] : cloneData(INITIAL_USERS)
  );
  const [settings, setSettings] = useState(() => cloneData(INITIAL_SETTINGS));
  const [auditLogs, setAuditLogs] = useState(() =>
    IS_API_ENABLED ? [] : cloneData(INITIAL_AUDIT_LOGS)
  );

  const [auth, setAuth] = useState({
    role: null,
    userName: '',
    email: '',
    activeStudentId: IS_API_ENABLED ? null : 'STU-001',
    activeCompanyId: IS_API_ENABLED ? null : 'CMP-01',
    pendingVerifyEmail: '',
    resetEmail: '',
  });
  const [authLoading, setAuthLoading] = useState(() =>
    Boolean(IS_API_ENABLED && getApiToken())
  );
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((message, type = 'success', onUndo = null) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type, onUndo }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5500);
  }, []);

  const applyBootstrapData = useCallback((data) => {
    if (!data) return;
    setStudents(data.students || []);
    setCompanies(data.companies || []);
    setOpenings(data.openings || []);
    setApplications(data.applications || []);
    setInterviews(data.interviews || []);
    setOffers(data.offers || []);
    setDrives(data.drives || []);
    setNotifications(data.notifications || []);
    setUsers(data.users || []);
    if (data.settings) setSettings(data.settings);
    setAuditLogs(data.auditLogs || []);
  }, []);

  const hydrateFromBackend = useCallback(async () => {
    if (!IS_API_ENABLED) return;
    const data = await apiRequest('/bootstrap');
    applyBootstrapData(data);
  }, [applyBootstrapData]);

  // Restore JWT session across browser refreshes when connected to backend
  useEffect(() => {
    if (!IS_API_ENABLED) return;

    setOnUnauthorized(() => {
      setAuth({
        role: null,
        userName: '',
        email: '',
        activeStudentId: null,
        activeCompanyId: null,
        pendingVerifyEmail: '',
        resetEmail: '',
      });
    });

    const token = getApiToken();
    if (!token) {
      setAuthLoading(false);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const me = await apiRequest('/auth/me');
        await hydrateFromBackend();
        if (!cancelled && me?.user) {
          setAuth((prev) => ({
            ...prev,
            role: me.user.role,
            userName: me.user.name,
            email: me.user.email,
            activeStudentId: me.user.studentId || null,
            activeCompanyId: me.user.companyId || null,
          }));
        }
      } catch {
        setApiToken(null);
      } finally {
        if (!cancelled) setAuthLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [hydrateFromBackend]);

  const runApiMutation = useCallback(
    async (fn) => {
      if (!IS_API_ENABLED) return;
      try {
        const result = await fn();
        await hydrateFromBackend();
        return result;
      } catch (err) {
        addToast(err.message || 'Server request failed.', 'error');
        throw err;
      }
    },
    [hydrateFromBackend, addToast]
  );

  const appendAudit = useCallback((actor, role, actionType, target, details) => {
    setAuditLogs((prev) => [
      {
        id: `LOG-${Date.now().toString().slice(-4)}-${Math.floor(Math.random() * 90 + 10)}`,
        timestamp: nowTimestamp(),
        actor,
        role,
        actionType,
        target,
        details,
      },
      ...prev,
    ]);
  }, []);

  const pushNotification = useCallback((userId, title, message, category = 'General') => {
    setNotifications((prev) => [
      {
        id: `NTF-${Date.now().toString().slice(-4)}-${Math.floor(Math.random() * 90 + 10)}`,
        userId,
        title,
        message,
        date: nowTimestamp(),
        read: false,
        category,
      },
      ...prev,
    ]);
  }, []);

  // Auth & Demo Login (only called from Landing page or Sign In)
  const switchDemoRole = useCallback(
    async (role, options = {}) => {
      if (IS_API_ENABLED) {
        try {
          const res = await apiRequest('/auth/demo-login', {
            method: 'POST',
            body: {
              role,
              studentId: options.studentId,
              companyId: options.companyId,
            },
          });
          setApiToken(res.token);
          if (res.bootstrap) {
            applyBootstrapData(res.bootstrap);
          } else {
            await hydrateFromBackend();
          }
          setAuth((prev) => ({
            ...prev,
            role: res.user.role,
            userName: res.user.name,
            email: res.user.email,
            activeStudentId: res.user.studentId || null,
            activeCompanyId: res.user.companyId || null,
          }));
          addToast(`Signed in as ${res.user.name} (${role})`, 'success');
          return res.user.role;
        } catch (err) {
          addToast(err.message, 'error');
          return null;
        }
      }

      setAuth((prev) => ({
        ...prev,
        role,
        userName: '',
        activeStudentId: options.studentId || prev.activeStudentId || 'STU-001',
        activeCompanyId: options.companyId || prev.activeCompanyId || 'CMP-01',
      }));
      addToast(`Signed in to ${role} Portal`, 'info');
      return role;
    },
    [hydrateFromBackend, addToast]
  );

  const loginWithCredentials = useCallback(
    async (email, password) => {
      if (IS_API_ENABLED) {
        try {
          const res = await apiRequest('/auth/login', {
            method: 'POST',
            body: { email, password },
          });
          setApiToken(res.token);
          if (res.bootstrap) {
            applyBootstrapData(res.bootstrap);
          } else {
            await hydrateFromBackend();
          }
          setAuth((prev) => ({
            ...prev,
            role: res.user.role,
            userName: res.user.name,
            email: res.user.email,
            activeStudentId: res.user.studentId || null,
            activeCompanyId: res.user.companyId || null,
          }));
          addToast(`Signed in as ${res.user.name} (${res.user.role})`, 'success');
          return { role: res.user.role, error: null };
        } catch (err) {
          addToast(err.message, 'error');
          return { role: null, error: err.message };
        }
      }

      const normalized = email.trim().toLowerCase();
      const matchedUser = users.find((u) => u.email.toLowerCase() === normalized);
      if (matchedUser) {
        if (matchedUser.status !== 'Active') {
          const msg = 'Account is deactivated. Contact the Administrator.';
          addToast(msg, 'error');
          return { role: null, error: msg };
        }
        setAuth((prev) => ({
          ...prev,
          role: matchedUser.role,
          userName: matchedUser.name,
          email: matchedUser.email,
          activeStudentId: matchedUser.linkedStudentId || prev.activeStudentId,
          activeCompanyId: matchedUser.linkedCompanyId || prev.activeCompanyId,
        }));
        addToast(`Signed in as ${matchedUser.name} (${matchedUser.role})`, 'success');
        return { role: matchedUser.role, error: null };
      }

      const matchedStudent = students.find((s) => s.email.toLowerCase() === normalized);
      if (matchedStudent) {
        setAuth((prev) => ({
          ...prev,
          role: 'Student',
          userName: matchedStudent.name,
          email: matchedStudent.email,
          activeStudentId: matchedStudent.id,
        }));
        addToast(`Signed in as ${matchedStudent.name} (Student)`, 'success');
        return { role: 'Student', error: null };
      }

      if (normalized.includes('tpo')) {
        setAuth((prev) => ({ ...prev, role: 'TPO', userName: 'Dr. Kavita Kulkarni' }));
        addToast('Signed in as Training & Placement Officer', 'success');
        return { role: 'TPO', error: null };
      }
      if (normalized.includes('admin')) {
        setAuth((prev) => ({ ...prev, role: 'Admin', userName: 'Ramesh Deshpande' }));
        addToast('Signed in as System Administrator', 'success');
        return { role: 'Admin', error: null };
      }
      if (normalized.includes('recruiter') || !normalized.endsWith('@college.edu')) {
        setAuth((prev) => ({ ...prev, role: 'Recruiter', userName: 'Ananya Verma' }));
        addToast('Signed in as Recruiter (Infosys Technologies)', 'success');
        return { role: 'Recruiter', error: null };
      }

      const msg = 'No matching account found for that email.';
      addToast(msg, 'error');
      return { role: null, error: msg };
    },
    [users, students, hydrateFromBackend, addToast]
  );

  const logout = useCallback(async () => {
    if (IS_API_ENABLED) {
      await apiRequest('/auth/logout', { method: 'POST' }).catch(() => {});
      setApiToken(null);
      setStudents([]);
      setCompanies([]);
      setOpenings([]);
      setApplications([]);
      setInterviews([]);
      setOffers([]);
      setDrives([]);
      setNotifications([]);
      setUsers([]);
      setAuditLogs([]);
    }
    setAuth({
      role: null,
      userName: '',
      email: '',
      activeStudentId: IS_API_ENABLED ? null : 'STU-001',
      activeCompanyId: IS_API_ENABLED ? null : 'CMP-01',
      pendingVerifyEmail: '',
      resetEmail: '',
    });
    addToast('Signed out cleanly.', 'info');
  }, [addToast]);

  const registerStudent = useCallback(
    async (payload) => {
      if (IS_API_ENABLED) {
        try {
          const res = await apiRequest('/auth/register', {
            method: 'POST',
            body: payload,
          });
          setApiToken(res.token);
          if (res.bootstrap) {
            applyBootstrapData(res.bootstrap);
          } else {
            await hydrateFromBackend();
          }
          setAuth((prev) => ({
            ...prev,
            userName: res.user.name,
            email: res.user.email,
            activeStudentId: res.student.id,
            pendingVerifyEmail: res.student.email,
          }));
          addToast('Registration created! Verify your institute email to continue.', 'success');
          return { student: res.student, error: null };
        } catch (err) {
          addToast(err.message, 'error');
          return { student: null, error: err.message };
        }
      }

      const { name, email, prn, branch, graduationYear } = payload;
      const newId = `STU-${String(students.length + 1).padStart(3, '0')}`;
      const newStudent = {
        id: newId,
        name: name.trim(),
        email: email.trim(),
        prn: prn.trim().toUpperCase(),
        branch: branch || 'COMP',
        graduationYear: Number(graduationYear) || 2026,
        cgpa: 8.0,
        backlogs: 0,
        phone: '',
        status: 'Pending',
        verificationComment: '',
        skills: ['Java', 'SQL'],
        semesterCgpas: [
          { sem: 'Sem 1', sgpa: 8.0 },
          { sem: 'Sem 2', sgpa: 8.0 },
          { sem: 'Sem 3', sgpa: 8.0 },
          { sem: 'Sem 4', sgpa: 8.0 },
          { sem: 'Sem 5', sgpa: 8.0 },
          { sem: 'Sem 6', sgpa: 8.0 },
        ],
        resumes: [],
      };
      setStudents((prev) => [newStudent, ...prev]);
      setUsers((prev) => [
        {
          id: `USR-${Date.now().toString().slice(-4)}`,
          name: newStudent.name,
          email: newStudent.email,
          role: 'Student',
          department: newStudent.branch,
          status: 'Active',
          linkedStudentId: newId,
        },
        ...prev,
      ]);
      setAuth((prev) => ({
        ...prev,
        userName: newStudent.name,
        email: newStudent.email,
        activeStudentId: newId,
        pendingVerifyEmail: newStudent.email,
      }));
      appendAudit(
        `${newStudent.name} (Student)`,
        'Student',
        'STUDENT_REGISTERED',
        `${newStudent.name} (${newStudent.prn})`,
        'New student registered via self-service portal.'
      );
      addToast('Registration created! Verify your institute email to continue.', 'success');
      return { student: newStudent, error: null };
    },
    [students.length, hydrateFromBackend, appendAudit, addToast]
  );

  const completeEmailVerification = useCallback(
    async (code = '482910') => {
      if (IS_API_ENABLED && auth.pendingVerifyEmail) {
        try {
          await apiRequest('/auth/verify-email', {
            method: 'POST',
            body: { email: auth.pendingVerifyEmail, code },
          });
          await hydrateFromBackend();
        } catch (err) {
          addToast(err.message, 'error');
          return false;
        }
      }
      setAuth((prev) => ({ ...prev, pendingVerifyEmail: '', role: 'Student' }));
      addToast('Email verified! Welcome to your Student Portal.', 'success');
      return true;
    },
    [auth.pendingVerifyEmail, hydrateFromBackend, addToast]
  );

  const requestPasswordReset = useCallback(
    async (email) => {
      if (IS_API_ENABLED) {
        await apiRequest('/auth/forgot-password', {
          method: 'POST',
          body: { email },
        });
      }
      setAuth((prev) => ({ ...prev, resetEmail: email }));
      addToast('Password reset instructions dispatched.', 'success');
    },
    [addToast]
  );

  const confirmPasswordReset = useCallback(
    async (email, password) => {
      if (IS_API_ENABLED) {
        await apiRequest('/auth/reset-password', {
          method: 'POST',
          body: { email, password },
        });
      }
      setAuth((prev) => ({ ...prev, resetEmail: '' }));
      addToast('Password updated! You can now sign in with your new password.', 'success');
    },
    [addToast]
  );

  // Student Actions
  const updateStudentProfile = useCallback(
    async (studentId, updates) => {
      if (IS_API_ENABLED) {
        await runApiMutation(() =>
          apiRequest(`/students/${studentId}/profile`, {
            method: 'PATCH',
            body: updates,
          })
        );
        addToast('Profile updated successfully.', 'success');
        return;
      }

      setStudents((prev) =>
        prev.map((s) => (s.id === studentId ? { ...s, ...updates } : s))
      );
      const stu = students.find((s) => s.id === studentId);
      appendAudit(
        `${stu?.name || 'Student'} (Student)`,
        'Student',
        'PROFILE_UPDATED',
        stu?.prn || studentId,
        'Updated personal, academic, or skill details.'
      );
      addToast('Profile updated successfully.', 'success');
    },
    [students, runApiMutation, appendAudit, addToast]
  );

  const addStudentResume = useCallback(
    async (studentId, fileMeta) => {
      if (IS_API_ENABLED) {
        const formData = new FormData();
        const fileObj =
          fileMeta.rawFile ||
          new File(
            [new Blob(['%PDF-1.4\n%Demo IPMS Resume'], { type: 'application/pdf' })],
            fileMeta.fileName,
            { type: 'application/pdf' }
          );
        formData.append('file', fileObj);
        await runApiMutation(() =>
          apiRequest(`/students/${studentId}/resumes`, {
            method: 'POST',
            body: formData,
          })
        );
        addToast(`Uploaded ${fileMeta.fileName} and set as active resume.`, 'success');
        return;
      }

      const newRes = {
        id: `RES-${Date.now().toString().slice(-4)}`,
        fileName: fileMeta.fileName,
        sizeKb: fileMeta.sizeKb,
        uploadedAt: todayIso(),
        isActive: true,
      };
      setStudents((prev) =>
        prev.map((s) => {
          if (s.id !== studentId) return s;
          return {
            ...s,
            resumes: [
              newRes,
              ...s.resumes.map((r) => ({ ...r, isActive: false })),
            ],
          };
        })
      );
      addToast(`Uploaded ${fileMeta.fileName} and set as active resume.`, 'success');
    },
    [runApiMutation, addToast]
  );

  const setActiveResume = useCallback(
    async (studentId, resumeId) => {
      if (IS_API_ENABLED) {
        await runApiMutation(() =>
          apiRequest(`/students/${studentId}/resumes/${resumeId}/active`, {
            method: 'PATCH',
          })
        );
        addToast('Active resume updated.', 'success');
        return;
      }

      setStudents((prev) =>
        prev.map((s) => {
          if (s.id !== studentId) return s;
          return {
            ...s,
            resumes: s.resumes.map((r) => ({ ...r, isActive: r.id === resumeId })),
          };
        })
      );
      addToast('Active resume updated.', 'success');
    },
    [runApiMutation, addToast]
  );

  const deleteStudentResume = useCallback(
    async (studentId, resumeId) => {
      if (IS_API_ENABLED) {
        await runApiMutation(() =>
          apiRequest(`/students/${studentId}/resumes/${resumeId}`, {
            method: 'DELETE',
          })
        );
        addToast('Resume removed.', 'info');
        return;
      }

      const targetStudent = students.find((s) => s.id === studentId);
      const removed = targetStudent?.resumes.find((r) => r.id === resumeId);
      const prevResumes = targetStudent?.resumes || [];
      setStudents((prev) =>
        prev.map((s) => {
          if (s.id !== studentId) return s;
          const remaining = s.resumes.filter((r) => r.id !== resumeId);
          if (remaining.length > 0 && !remaining.some((r) => r.isActive)) {
            remaining[0] = { ...remaining[0], isActive: true };
          }
          return { ...s, resumes: remaining };
        })
      );
      addToast(
        `Removed ${removed?.fileName || 'resume'}`,
        'info',
        removed
          ? () => {
              setStudents((prev) =>
                prev.map((s) => (s.id === studentId ? { ...s, resumes: prevResumes } : s))
              );
              addToast('Resume restored.', 'info');
            }
          : null
      );
    },
    [students, runApiMutation, addToast]
  );

  const openResumeFile = useCallback(
    async (studentId, resume) => {
      if (!IS_API_ENABLED || resume.storageKey?.startsWith('seed/')) {
        return { openedPdf: false };
      }
      try {
        const res = await apiRequest(
          `/students/${studentId}/resumes/${resume.id}/download`
        );
        if (res instanceof Blob) {
          const url = URL.createObjectURL(res);
          window.open(url, '_blank', 'noopener,noreferrer');
          setTimeout(() => URL.revokeObjectURL(url), 60000);
          return { openedPdf: true };
        }
        return { openedPdf: false };
      } catch {
        return { openedPdf: false };
      }
    },
    []
  );

  const applyToOpening = useCallback(
    async (studentId, openingId, resumeId) => {
      const opening = openings.find((o) => o.id === openingId);

      if (IS_API_ENABLED) {
        const res = await runApiMutation(() =>
          apiRequest('/applications', {
            method: 'POST',
            body: { openingId, resumeId },
          })
        );
        addToast(`Applied to ${opening?.title || 'opening'}!`, 'success');
        return res.application;
      }

      const exists = applications.some(
        (a) => a.studentId === studentId && a.openingId === openingId && a.status !== 'Withdrawn'
      );
      if (exists) {
        addToast('You have already applied to this opening.', 'error');
        return null;
      }
      const student = students.find((s) => s.id === studentId);
      const newApp = {
        id: `APP-${Date.now().toString().slice(-4)}`,
        openingId,
        studentId,
        resumeId,
        status: 'Applied',
        appliedAt: todayIso(),
        history: [
          {
            status: 'Applied',
            date: todayIso(),
            note: 'Application submitted via IPMS.',
          },
        ],
      };
      setApplications((prev) => [newApp, ...prev]);
      appendAudit(
        `${student?.name || 'Student'} (Student)`,
        'Student',
        'APPLICATION_SUBMITTED',
        opening?.title || openingId,
        `Applied using resume ${resumeId}.`
      );
      pushNotification(
        studentId,
        `Application Submitted — ${opening?.title}`,
        `Your application for ${opening?.title} has been submitted successfully.`,
        'Application'
      );
      addToast(`Applied to ${opening?.title || 'opening'}!`, 'success');
      return newApp;
    },
    [applications, students, openings, runApiMutation, appendAudit, pushNotification, addToast]
  );

  const withdrawApplication = useCallback(
    async (applicationId) => {
      if (IS_API_ENABLED) {
        await runApiMutation(() =>
          apiRequest(`/applications/${applicationId}/withdraw`, { method: 'PATCH' })
        );
        addToast('Application withdrawn.', 'info');
        return;
      }

      const target = applications.find((a) => a.id === applicationId);
      if (!target) return;
      const previousSnapshot = cloneData(target);
      setApplications((prev) =>
        prev.map((a) =>
          a.id === applicationId
            ? {
                ...a,
                status: 'Withdrawn',
                history: [
                  ...a.history,
                  { status: 'Withdrawn', date: todayIso(), note: 'Withdrawn by student.' },
                ],
              }
            : a
        )
      );
      const stu = students.find((s) => s.id === target.studentId);
      const op = openings.find((o) => o.id === target.openingId);
      appendAudit(
        `${stu?.name || 'Student'} (Student)`,
        'Student',
        'APPLICATION_WITHDRAWN',
        op?.title || target.openingId,
        'Student withdrew active application.'
      );
      addToast('Application withdrawn.', 'info', () => {
        setApplications((prev) =>
          prev.map((a) => (a.id === applicationId ? previousSnapshot : a))
        );
        addToast('Application withdrawal undone.', 'success');
      });
    },
    [applications, students, openings, runApiMutation, appendAudit, addToast]
  );

  const respondToOffer = useCallback(
    async (offerId, decision) => {
      const offer = offers.find((o) => o.id === offerId);
      const op = openings.find((o) => o.id === offer?.openingId);

      if (IS_API_ENABLED) {
        await runApiMutation(() =>
          apiRequest(`/offers/${offerId}/respond`, {
            method: 'PATCH',
            body: { decision },
          })
        );
        addToast(
          decision === 'Accepted'
            ? `Congratulations! Offer for ${op?.title} accepted.`
            : `Offer for ${op?.title} declined.`,
          decision === 'Accepted' ? 'success' : 'info'
        );
        return;
      }

      if (!offer) return;
      const newAppStatus = decision === 'Accepted' ? 'Offer Accepted' : 'Offer Declined';
      setOffers((prev) =>
        prev.map((o) => (o.id === offerId ? { ...o, status: decision } : o))
      );
      setApplications((prev) =>
        prev.map((a) =>
          a.id === offer.applicationId
            ? {
                ...a,
                status: newAppStatus,
                history: [
                  ...a.history,
                  {
                    status: newAppStatus,
                    date: todayIso(),
                    note: `Student ${decision.toLowerCase()} the offer (${offer.packageLabel}).`,
                  },
                ],
              }
            : a
        )
      );
      const stu = students.find((s) => s.id === offer.studentId);
      appendAudit(
        `${stu?.name || 'Student'} (Student)`,
        'Student',
        decision === 'Accepted' ? 'OFFER_ACCEPTED' : 'OFFER_DECLINED',
        `${op?.title || offer.openingId}`,
        `Offer ${decision.toLowerCase()} (${offer.packageLabel}).`
      );
      addToast(
        decision === 'Accepted'
          ? `Congratulations! Offer for ${op?.title} accepted.`
          : `Offer for ${op?.title} declined.`,
        decision === 'Accepted' ? 'success' : 'info'
      );
    },
    [offers, students, openings, runApiMutation, appendAudit, addToast]
  );

  const markNotificationRead = useCallback(
    async (notificationId, read = true) => {
      if (IS_API_ENABLED) {
        await runApiMutation(() =>
          apiRequest(`/notifications/${notificationId}/read`, {
            method: 'PATCH',
            body: { read },
          })
        );
        addToast(read ? 'Notification marked as read.' : 'Marked as unread.', 'info');
        return;
      }

      setNotifications((prev) =>
        prev.map((n) => (n.id === notificationId ? { ...n, read } : n))
      );
      addToast(
        read ? 'Notification marked as read.' : 'Marked as unread.',
        'info',
        () => {
          setNotifications((prev) =>
            prev.map((n) => (n.id === notificationId ? { ...n, read: !read } : n))
          );
        }
      );
    },
    [runApiMutation, addToast]
  );

  const markAllNotificationsRead = useCallback(
    async (userId) => {
      if (IS_API_ENABLED) {
        await runApiMutation(() =>
          apiRequest('/notifications/mark-all-read', { method: 'PATCH' })
        );
        addToast('All notifications marked as read.', 'success');
        return;
      }

      const prevSnapshot = cloneData(notifications);
      setNotifications((prev) =>
        prev.map((n) => (n.userId === userId ? { ...n, read: true } : n))
      );
      addToast('All notifications marked as read.', 'success', () => {
        setNotifications(prevSnapshot);
        addToast('Notification read state restored.', 'info');
      });
    },
    [notifications, runApiMutation, addToast]
  );

  // TPO Actions
  const verifyStudentProfile = useCallback(
    async (studentId, decision, comment) => {
      const prevStu = students.find((s) => s.id === studentId);
      if (IS_API_ENABLED) {
        await runApiMutation(() =>
          apiRequest(`/students/${studentId}/verify`, {
            method: 'PATCH',
            body: { decision, comment },
          })
        );
        addToast(
          `${prevStu?.name || 'Student'} marked as ${decision}.`,
          decision === 'Verified' ? 'success' : 'info'
        );
        return;
      }

      setStudents((prev) =>
        prev.map((s) =>
          s.id === studentId
            ? { ...s, status: decision, verificationComment: comment || '' }
            : s
        )
      );
      appendAudit(
        'Dr. Kavita Kulkarni (TPO)',
        'TPO',
        decision === 'Verified' ? 'STUDENT_VERIFIED' : 'STUDENT_REJECTED',
        `${prevStu?.name || studentId} (${prevStu?.prn || ''})`,
        comment || `Profile marked as ${decision}.`
      );
      pushNotification(
        studentId,
        `Profile ${decision} by TPO`,
        comment || `Your academic profile status is now ${decision}.`,
        'Verification'
      );
      addToast(
        `${prevStu?.name || 'Student'} marked as ${decision}.`,
        decision === 'Verified' ? 'success' : 'info'
      );
    },
    [students, runApiMutation, appendAudit, pushNotification, addToast]
  );

  const reviewCompany = useCallback(
    async (companyId, decision, comment) => {
      const cmp = companies.find((c) => c.id === companyId);
      if (IS_API_ENABLED) {
        await runApiMutation(() =>
          apiRequest(`/companies/${companyId}/review`, {
            method: 'PATCH',
            body: { decision, comment },
          })
        );
        addToast(
          `${cmp?.name || 'Company'} ${decision.toLowerCase()}.`,
          decision === 'Approved' ? 'success' : 'info'
        );
        return;
      }

      setCompanies((prev) =>
        prev.map((c) =>
          c.id === companyId
            ? { ...c, status: decision, reviewComment: comment || '' }
            : c
        )
      );
      appendAudit(
        'Dr. Kavita Kulkarni (TPO)',
        'TPO',
        decision === 'Approved' ? 'COMPANY_APPROVED' : 'COMPANY_REJECTED',
        cmp?.name || companyId,
        comment || `Company status changed to ${decision}.`
      );
      addToast(
        `${cmp?.name || 'Company'} ${decision.toLowerCase()}.`,
        decision === 'Approved' ? 'success' : 'info'
      );
    },
    [companies, runApiMutation, appendAudit, addToast]
  );

  const reviewOpening = useCallback(
    async (openingId, decision, comment) => {
      const op = openings.find((o) => o.id === openingId);
      if (IS_API_ENABLED) {
        await runApiMutation(() =>
          apiRequest(`/openings/${openingId}/review`, {
            method: 'PATCH',
            body: { decision, comment },
          })
        );
        addToast(
          `Opening "${op?.title}" ${decision.toLowerCase()}.`,
          decision === 'Approved' ? 'success' : 'info'
        );
        return;
      }

      setOpenings((prev) =>
        prev.map((o) =>
          o.id === openingId
            ? { ...o, approvalStatus: decision, tpoComment: comment || '' }
            : o
        )
      );
      appendAudit(
        'Dr. Kavita Kulkarni (TPO)',
        'TPO',
        decision === 'Approved' ? 'OPENING_APPROVED' : 'OPENING_REJECTED',
        `${op?.id} — ${op?.title}`,
        comment || `Opening ${decision.toLowerCase()}.`
      );
      addToast(
        `Opening "${op?.title}" ${decision.toLowerCase()}.`,
        decision === 'Approved' ? 'success' : 'info'
      );
    },
    [openings, runApiMutation, appendAudit, addToast]
  );

  const createDrive = useCallback(
    async (drivePayload) => {
      if (IS_API_ENABLED) {
        const res = await runApiMutation(() =>
          apiRequest('/drives', { method: 'POST', body: drivePayload })
        );
        addToast(`Placement drive "${drivePayload.name}" created.`, 'success');
        return res.drive;
      }

      const newDrive = {
        id: `DRV-${String(drives.length + 1).padStart(2, '0')}`,
        ...drivePayload,
        status: 'Active',
        openingIds: drivePayload.openingIds || [],
      };
      setDrives((prev) => [newDrive, ...prev]);
      if (newDrive.openingIds.length > 0) {
        setOpenings((prev) =>
          prev.map((o) =>
            newDrive.openingIds.includes(o.id) ? { ...o, driveId: newDrive.id } : o
          )
        );
      }
      appendAudit(
        'Dr. Kavita Kulkarni (TPO)',
        'TPO',
        'DRIVE_CREATED',
        newDrive.name,
        `Created placement drive with ${newDrive.openingIds.length} linked openings.`
      );
      addToast(`Placement drive "${newDrive.name}" created.`, 'success');
      return newDrive;
    },
    [drives.length, runApiMutation, appendAudit, addToast]
  );

  const toggleDriveOpening = useCallback(
    async (driveId, openingId) => {
      if (IS_API_ENABLED) {
        await runApiMutation(() =>
          apiRequest(`/drives/${driveId}/openings/${openingId}`, { method: 'PATCH' })
        );
        addToast('Drive opening links updated.', 'success');
        return;
      }

      setDrives((prev) =>
        prev.map((d) => {
          if (d.id !== driveId) return d;
          const exists = d.openingIds.includes(openingId);
          return {
            ...d,
            openingIds: exists
              ? d.openingIds.filter((id) => id !== openingId)
              : [...d.openingIds, openingId],
          };
        })
      );
      setOpenings((prev) =>
        prev.map((o) =>
          o.id === openingId
            ? { ...o, driveId: o.driveId === driveId ? null : driveId }
            : o
        )
      );
      addToast('Drive opening links updated.', 'success');
    },
    [runApiMutation, addToast]
  );

  // Recruiter Actions
  const updateCompanyProfile = useCallback(
    async (companyId, updates) => {
      if (IS_API_ENABLED) {
        await runApiMutation(() =>
          apiRequest(`/companies/${companyId}`, { method: 'PATCH', body: updates })
        );
        addToast('Company profile saved.', 'success');
        return;
      }

      setCompanies((prev) =>
        prev.map((c) => (c.id === companyId ? { ...c, ...updates } : c))
      );
      const cmp = companies.find((c) => c.id === companyId);
      appendAudit(
        `${cmp?.contactName || 'Recruiter'} (Recruiter)`,
        'Recruiter',
        'COMPANY_PROFILE_UPDATED',
        cmp?.name || companyId,
        'Updated company profile details.'
      );
      addToast('Company profile saved.', 'success');
    },
    [companies, runApiMutation, appendAudit, addToast]
  );

  const saveOpening = useCallback(
    async (openingData, submitForApproval) => {
      if (IS_API_ENABLED) {
        const res = await runApiMutation(() =>
          apiRequest('/openings', {
            method: 'POST',
            body: { ...openingData, submitForApproval },
          })
        );
        addToast(
          submitForApproval
            ? `Opening "${openingData.title}" submitted for TPO approval.`
            : `Opening "${openingData.title}" saved as draft.`,
          'success'
        );
        return res.opening.id;
      }

      const status = submitForApproval ? 'Pending Approval' : 'Draft';
      const cmp = companies.find((c) => c.id === openingData.companyId);

      if (openingData.id) {
        setOpenings((prev) =>
          prev.map((o) =>
            o.id === openingData.id ? { ...o, ...openingData, approvalStatus: status } : o
          )
        );
        appendAudit(
          `${cmp?.contactName || 'Recruiter'} (Recruiter)`,
          'Recruiter',
          submitForApproval ? 'OPENING_SUBMITTED' : 'OPENING_DRAFT_SAVED',
          openingData.title,
          `Opening updated as ${status}.`
        );
        addToast(
          submitForApproval
            ? `Opening "${openingData.title}" submitted for TPO approval.`
            : `Draft "${openingData.title}" updated.`,
          'success'
        );
        return openingData.id;
      }

      const newId = `OP-${101 + openings.length}`;
      const newOpening = {
        ...openingData,
        id: newId,
        approvalStatus: status,
        tpoComment: '',
        driveId: null,
      };
      setOpenings((prev) => [newOpening, ...prev]);
      appendAudit(
        `${cmp?.contactName || 'Recruiter'} (Recruiter)`,
        'Recruiter',
        submitForApproval ? 'OPENING_SUBMITTED' : 'OPENING_DRAFT_SAVED',
        `${newId} — ${newOpening.title}`,
        `Created by ${cmp?.name || 'Recruiter'} (${status}).`
      );
      addToast(
        submitForApproval
          ? `Opening "${newOpening.title}" submitted for TPO approval.`
          : `Opening "${newOpening.title}" saved as draft.`,
        'success'
      );
      return newId;
    },
    [companies, openings.length, runApiMutation, appendAudit, addToast]
  );

  const updateApplicationStatus = useCallback(
    async (applicationIds, newStatus, note = '') => {
      const ids = Array.isArray(applicationIds) ? applicationIds : [applicationIds];

      if (IS_API_ENABLED) {
        await runApiMutation(() =>
          apiRequest('/applications/bulk-status', {
            method: 'PATCH',
            body: { applicationIds: ids, status: newStatus, note },
          })
        );
        addToast(
          `${ids.length} application${ids.length > 1 ? 's' : ''} marked ${newStatus}.`,
          newStatus === 'Rejected' ? 'info' : 'success'
        );
        return;
      }

      const prevAppsSnapshot = cloneData(
        applications.filter((a) => ids.includes(a.id))
      );

      setApplications((prev) =>
        prev.map((a) => {
          if (!ids.includes(a.id)) return a;
          return {
            ...a,
            status: newStatus,
            history: [
              ...a.history,
              {
                status: newStatus,
                date: todayIso(),
                note: note || `Status updated to ${newStatus} by Recruiter.`,
              },
            ],
          };
        })
      );

      ids.forEach((appId) => {
        const app = applications.find((a) => a.id === appId);
        if (app) {
          const op = openings.find((o) => o.id === app.openingId);
          pushNotification(
            app.studentId,
            `Application ${newStatus} — ${op?.title || 'Opening'}`,
            note || `Your application status changed to ${newStatus}.`,
            'Application'
          );
        }
      });

      const cmp = companies.find((c) => c.id === auth.activeCompanyId);
      appendAudit(
        `${cmp?.contactName || 'Recruiter'} (Recruiter)`,
        'Recruiter',
        newStatus === 'Shortlisted' ? 'APPLICANT_SHORTLISTED' : 'APPLICANT_REJECTED',
        `${ids.length} applicant(s)`,
        `Bulk/single status change to ${newStatus}.`
      );

      const undoFn =
        newStatus === 'Shortlisted'
          ? () => {
              setApplications((prev) =>
                prev.map((a) => prevAppsSnapshot.find((p) => p.id === a.id) || a)
              );
              addToast('Shortlist action undone.', 'info');
            }
          : null;

      addToast(
        `${ids.length} application${ids.length > 1 ? 's' : ''} marked ${newStatus}.`,
        newStatus === 'Rejected' ? 'info' : 'success',
        undoFn
      );
    },
    [
      applications,
      openings,
      companies,
      auth.activeCompanyId,
      runApiMutation,
      pushNotification,
      appendAudit,
      addToast,
    ]
  );

  const checkInterviewClash = useCallback(
    (studentId, openingId, date, startTime, endTime) => {
      const opening = openings.find((o) => o.id === openingId);
      const companyId = opening?.companyId;
      return interviews.filter((intv) => {
        if (intv.date !== date) return false;
        if (!timesOverlap(startTime, endTime, intv.startTime, intv.endTime)) return false;
        const intvOpening = openings.find((o) => o.id === intv.openingId);
        const sameStudent = intv.studentId === studentId;
        const sameCompany = companyId && intvOpening?.companyId === companyId;
        return sameStudent || sameCompany;
      });
    },
    [interviews, openings]
  );

  const scheduleInterview = useCallback(
    async (payload) => {
      const stu = students.find((s) => s.id === payload.studentId);
      if (IS_API_ENABLED) {
        const res = await runApiMutation(() =>
          apiRequest('/interviews', { method: 'POST', body: payload })
        );
        addToast(`Interview scheduled for ${stu?.name || 'candidate'}.`, 'success');
        return res.interview;
      }

      const newInt = {
        id: `INT-${301 + interviews.length}`,
        ...payload,
        result: 'Pending',
      };
      setInterviews((prev) => [newInt, ...prev]);
      setApplications((prev) =>
        prev.map((a) =>
          a.id === payload.applicationId
            ? {
                ...a,
                status: 'Interview Scheduled',
                history: [
                  ...a.history,
                  {
                    status: 'Interview Scheduled',
                    date: todayIso(),
                    note: `${payload.roundName} scheduled on ${payload.date} (${payload.startTime}-${payload.endTime}).`,
                  },
                ],
              }
            : a
        )
      );
      const op = openings.find((o) => o.id === payload.openingId);
      pushNotification(
        payload.studentId,
        `Interview Scheduled — ${op?.title}`,
        `${payload.roundName} on ${payload.date} from ${payload.startTime} to ${payload.endTime}.`,
        'Interview'
      );
      appendAudit(
        'Recruiter',
        'Recruiter',
        'INTERVIEW_SCHEDULED',
        `${stu?.name || payload.studentId} (${op?.title || payload.openingId})`,
        `Scheduled ${payload.roundName} on ${payload.date} ${payload.startTime}.`
      );
      addToast(`Interview scheduled for ${stu?.name || 'candidate'}.`, 'success');
      return newInt;
    },
    [interviews.length, students, openings, runApiMutation, pushNotification, appendAudit, addToast]
  );

  const recordInterviewResult = useCallback(
    async (interviewId, result) => {
      if (IS_API_ENABLED) {
        await runApiMutation(() =>
          apiRequest(`/interviews/${interviewId}/result`, {
            method: 'PATCH',
            body: { result },
          })
        );
        addToast(`Interview result recorded as ${result}.`, 'success');
        return;
      }

      const intv = interviews.find((i) => i.id === interviewId);
      if (!intv) return;
      setInterviews((prev) =>
        prev.map((i) => (i.id === interviewId ? { ...i, result } : i))
      );
      if (result === 'Passed' || result === 'Failed') {
        const nextStatus = result === 'Passed' ? 'Selected' : 'Rejected';
        setApplications((prev) =>
          prev.map((a) =>
            a.id === intv.applicationId
              ? {
                  ...a,
                  status: nextStatus,
                  history: [
                    ...a.history,
                    {
                      status: nextStatus,
                      date: todayIso(),
                      note: `Interview (${intv.roundName}) marked ${result}.`,
                    },
                  ],
                }
              : a
          )
        );
      }
      const stu = students.find((s) => s.id === intv.studentId);
      appendAudit(
        'Recruiter',
        'Recruiter',
        'INTERVIEW_RESULT_RECORDED',
        `${stu?.name || intv.studentId} — ${intv.roundName}`,
        `Recorded result: ${result}.`
      );
      addToast(`Interview result recorded as ${result}.`, 'success');
    },
    [interviews, students, runApiMutation, appendAudit, addToast]
  );

  const issueOffer = useCallback(
    async (payload) => {
      const stu = students.find((s) => s.id === payload.studentId);
      if (IS_API_ENABLED) {
        const res = await runApiMutation(() =>
          apiRequest('/offers', { method: 'POST', body: payload })
        );
        addToast(`Offer issued to ${stu?.name || 'candidate'}.`, 'success');
        return res.offer;
      }

      const newOffer = {
        id: `OFR-${401 + offers.length}`,
        ...payload,
        status: 'Pending',
        issuedAt: todayIso(),
      };
      setOffers((prev) => [newOffer, ...prev]);
      setApplications((prev) =>
        prev.map((a) =>
          a.id === payload.applicationId
            ? {
                ...a,
                status: 'Offered',
                history: [
                  ...a.history,
                  {
                    status: 'Offered',
                    date: todayIso(),
                    note: `Offer issued: ${payload.packageLabel}, respond by ${payload.respondBy}.`,
                  },
                ],
              }
            : a
        )
      );
      const op = openings.find((o) => o.id === payload.openingId);
      pushNotification(
        payload.studentId,
        `New Offer Received — ${op?.title}`,
        `Package: ${payload.packageLabel}. Respond by ${payload.respondBy}.`,
        'Offer'
      );
      appendAudit(
        'Recruiter',
        'Recruiter',
        'OFFER_ISSUED',
        `${stu?.name || payload.studentId} (${op?.title || payload.openingId})`,
        `Issued offer at ${payload.packageLabel}.`
      );
      addToast(`Offer issued to ${stu?.name || 'candidate'}.`, 'success');
      return newOffer;
    },
    [offers.length, students, openings, runApiMutation, pushNotification, appendAudit, addToast]
  );

  // Admin Actions
  const addUser = useCallback(
    async (userPayload) => {
      if (IS_API_ENABLED) {
        const res = await runApiMutation(() =>
          apiRequest('/admin/users', { method: 'POST', body: userPayload })
        );
        addToast(`User ${userPayload.name} added as ${userPayload.role}.`, 'success');
        return res.user;
      }

      const newUser = {
        id: `USR-${Date.now().toString().slice(-4)}`,
        ...userPayload,
        status: 'Active',
      };
      setUsers((prev) => [newUser, ...prev]);
      appendAudit(
        'Ramesh Deshpande (Admin)',
        'Admin',
        'USER_CREATED',
        `${newUser.name} (${newUser.role})`,
        `Created user account for ${newUser.email}.`
      );
      addToast(`User ${newUser.name} added as ${newUser.role}.`, 'success');
      return newUser;
    },
    [runApiMutation, appendAudit, addToast]
  );

  const updateUserRole = useCallback(
    async (userId, newRole) => {
      const target = users.find((u) => u.id === userId);
      if (IS_API_ENABLED) {
        await runApiMutation(() =>
          apiRequest(`/admin/users/${userId}/role`, {
            method: 'PATCH',
            body: { role: newRole },
          })
        );
        addToast(`Updated ${target?.name}'s role to ${newRole}.`, 'success');
        return;
      }

      const prevRole = target?.role;
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
      );
      appendAudit(
        'Ramesh Deshpande (Admin)',
        'Admin',
        'USER_ROLE_CHANGED',
        `${target?.name || userId}`,
        `Changed role from ${prevRole} to ${newRole}.`
      );
      addToast(`Updated ${target?.name}'s role to ${newRole}.`, 'success', () => {
        setUsers((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, role: prevRole } : u))
        );
        addToast('Role change undone.', 'info');
      });
    },
    [users, runApiMutation, appendAudit, addToast]
  );

  const toggleUserStatus = useCallback(
    async (userId) => {
      const target = users.find((u) => u.id === userId);
      const nextStatus = target?.status === 'Active' ? 'Inactive' : 'Active';

      if (IS_API_ENABLED) {
        await runApiMutation(() =>
          apiRequest(`/admin/users/${userId}/status`, { method: 'PATCH' })
        );
        addToast(
          `${target?.name} is now ${nextStatus}.`,
          nextStatus === 'Active' ? 'success' : 'info'
        );
        return;
      }

      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, status: nextStatus } : u))
      );
      appendAudit(
        'Ramesh Deshpande (Admin)',
        'Admin',
        nextStatus === 'Inactive' ? 'USER_DEACTIVATED' : 'USER_ACTIVATED',
        `${target?.name || userId}`,
        `User account status changed to ${nextStatus}.`
      );
      addToast(
        `${target?.name} is now ${nextStatus}.`,
        nextStatus === 'Active' ? 'success' : 'info'
      );
    },
    [users, runApiMutation, appendAudit, addToast]
  );

  const updateSettings = useCallback(
    async (newSettings) => {
      if (IS_API_ENABLED) {
        await runApiMutation(() =>
          apiRequest('/admin/settings', { method: 'PUT', body: newSettings })
        );
        addToast('System settings saved.', 'success');
        return;
      }

      setSettings(newSettings);
      appendAudit(
        'Ramesh Deshpande (Admin)',
        'Admin',
        'POLICY_UPDATED',
        'System Settings',
        `Updated branches (${newSettings.branches.join(', ')}) and placement policies.`
      );
      addToast('System settings saved.', 'success');
    },
    [runApiMutation, appendAudit, addToast]
  );

  const resetDemoData = useCallback(async () => {
    if (IS_API_ENABLED) {
      try {
        await apiRequest('/demo/reset', { method: 'POST' });
        if (auth.role) {
          const res = await apiRequest('/auth/demo-login', {
            method: 'POST',
            body: { role: auth.role },
          });
          setApiToken(res.token);
          if (res.bootstrap) {
            applyBootstrapData(res.bootstrap);
          } else {
            await hydrateFromBackend();
          }
          setAuth((prev) => ({
            ...prev,
            role: res.user.role,
            userName: res.user.name,
            email: res.user.email,
            activeStudentId: res.user.studentId || null,
            activeCompanyId: res.user.companyId || null,
          }));
        }
        addToast('Neon PostgreSQL demo data reset to initial state.', 'success');
      } catch (err) {
        addToast(err.message || 'Failed to reset demo data.', 'error');
      }
      return;
    }

    setStudents(cloneData(INITIAL_STUDENTS));
    setCompanies(cloneData(INITIAL_COMPANIES));
    setOpenings(cloneData(INITIAL_OPENINGS));
    setApplications(cloneData(INITIAL_APPLICATIONS));
    setInterviews(cloneData(INITIAL_INTERVIEWS));
    setOffers(cloneData(INITIAL_OFFERS));
    setDrives(cloneData(INITIAL_DRIVES));
    setNotifications(cloneData(INITIAL_NOTIFICATIONS));
    setUsers(cloneData(INITIAL_USERS));
    setSettings(cloneData(INITIAL_SETTINGS));
    setAuditLogs(cloneData(INITIAL_AUDIT_LOGS));
    setAuth((prev) => ({
      ...prev,
      activeStudentId: 'STU-001',
      activeCompanyId: 'CMP-01',
    }));
    addToast('Demo data reset to initial state.', 'success');
  }, [auth.role, hydrateFromBackend, addToast]);

  const activeStudent = auth.activeStudentId
    ? students.find((s) => s.id === auth.activeStudentId) || students[0] || null
    : students[0] || null;
  const activeCompany = auth.activeCompanyId
    ? companies.find((c) => c.id === auth.activeCompanyId) || companies[0] || null
    : companies[0] || null;

  const value = {
    students,
    companies,
    openings,
    applications,
    interviews,
    offers,
    drives,
    notifications,
    users,
    settings,
    auditLogs,
    auth,
    authLoading,
    activeStudent,
    activeCompany,
    toasts,
    dismissToast,
    addToast,
    switchDemoRole,
    loginWithCredentials,
    logout,
    registerStudent,
    completeEmailVerification,
    requestPasswordReset,
    confirmPasswordReset,
    updateStudentProfile,
    addStudentResume,
    setActiveResume,
    deleteStudentResume,
    openResumeFile,
    applyToOpening,
    withdrawApplication,
    respondToOffer,
    markNotificationRead,
    markAllNotificationsRead,
    verifyStudentProfile,
    reviewCompany,
    reviewOpening,
    createDrive,
    toggleDriveOpening,
    updateCompanyProfile,
    saveOpening,
    updateApplicationStatus,
    checkInterviewClash,
    scheduleInterview,
    recordInterviewResult,
    issueOffer,
    addUser,
    updateUserRole,
    toggleUserStatus,
    updateSettings,
    resetDemoData,
  };

  return <IPMSContext.Provider value={value}>{children}</IPMSContext.Provider>;
}

export function useIPMS() {
  const ctx = useContext(IPMSContext);
  if (!ctx) throw new Error('useIPMS must be used inside IPMSProvider');
  return ctx;
}
