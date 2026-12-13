import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { IPMSProvider, useIPMS } from './context/IPMSContext';
import { ToastContainer } from './components/ui/ToastContainer';

// Public
import { LandingSignInPage } from './pages/public/LandingSignInPage';
import { StudentRegisterPage } from './pages/public/StudentRegisterPage';
import { VerifyEmailPage } from './pages/public/VerifyEmailPage';
import { ForgotPasswordPage } from './pages/public/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/public/ResetPasswordPage';

// Student
import { StudentDashboard } from './pages/student/StudentDashboard';
import { StudentProfile } from './pages/student/StudentProfile';
import { StudentOpportunities } from './pages/student/StudentOpportunities';
import { StudentOpportunityDetail } from './pages/student/StudentOpportunityDetail';
import { StudentApplyConfirm } from './pages/student/StudentApplyConfirm';
import { StudentApplications } from './pages/student/StudentApplications';
import { StudentInterviews } from './pages/student/StudentInterviews';
import { StudentOffers } from './pages/student/StudentOffers';
import { StudentNotifications } from './pages/student/StudentNotifications';

// Recruiter
import { RecruiterDashboard } from './pages/recruiter/RecruiterDashboard';
import { RecruiterCompanyProfile } from './pages/recruiter/RecruiterCompanyProfile';
import { RecruiterPostOpening } from './pages/recruiter/RecruiterPostOpening';
import { RecruiterApplicants } from './pages/recruiter/RecruiterApplicants';
import { RecruiterInterviews } from './pages/recruiter/RecruiterInterviews';
import { RecruiterOffers } from './pages/recruiter/RecruiterOffers';

// TPO
import { TPODashboard } from './pages/tpo/TPODashboard';
import { TPOVerifications } from './pages/tpo/TPOVerifications';
import { TPOCompanies } from './pages/tpo/TPOCompanies';
import { TPOOpenings } from './pages/tpo/TPOOpenings';
import { TPODrives } from './pages/tpo/TPODrives';
import { TPOApplicationsOverview } from './pages/tpo/TPOApplicationsOverview';
import { TPOReports } from './pages/tpo/TPOReports';

// Admin
import { AdminUsers } from './pages/admin/AdminUsers';
import { AdminSettings } from './pages/admin/AdminSettings';
import { AdminAuditLogs } from './pages/admin/AdminAuditLogs';

const ROLE_HOME = {
  Student: '/student/dashboard',
  Recruiter: '/recruiter/dashboard',
  TPO: '/tpo/dashboard',
  Admin: '/admin/users',
};

function ProtectedRoute({ allowedRoles, children }) {
  const { auth, authLoading, activeStudent, activeCompany } = useIPMS();

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#ebf3ff] flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl border border-[#E7EAF0] p-6 shadow-sm flex items-center gap-3">
          <span
            className="w-5 h-5 border-2 border-[#0037b3] border-t-transparent rounded-full motion-safe:animate-spin"
            aria-hidden="true"
          />
          <span className="text-sm font-semibold text-[#002068]">
            Restoring your session...
          </span>
        </div>
      </div>
    );
  }

  if (!auth.role) {
    return <Navigate to="/" replace />;
  }

  if (!allowedRoles.includes(auth.role)) {
    return <Navigate to={ROLE_HOME[auth.role] || '/'} replace />;
  }

  if (auth.role === 'Student' && !activeStudent) {
    return <Navigate to="/" replace />;
  }

  if (auth.role === 'Recruiter' && !activeCompany) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<LandingSignInPage />} />
      <Route path="/login" element={<LandingSignInPage />} />
      <Route path="/register" element={<StudentRegisterPage />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      {/* Student Portal */}
      <Route
        path="/student"
        element={
          <ProtectedRoute allowedRoles={['Student']}>
            <Navigate to="/student/dashboard" replace />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/dashboard"
        element={
          <ProtectedRoute allowedRoles={['Student']}>
            <StudentDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/profile"
        element={
          <ProtectedRoute allowedRoles={['Student']}>
            <StudentProfile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/opportunities"
        element={
          <ProtectedRoute allowedRoles={['Student']}>
            <StudentOpportunities />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/opportunities/:id"
        element={
          <ProtectedRoute allowedRoles={['Student']}>
            <StudentOpportunityDetail />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/opportunities/:id/apply"
        element={
          <ProtectedRoute allowedRoles={['Student']}>
            <StudentApplyConfirm />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/applications"
        element={
          <ProtectedRoute allowedRoles={['Student']}>
            <StudentApplications />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/interviews"
        element={
          <ProtectedRoute allowedRoles={['Student']}>
            <StudentInterviews />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/offers"
        element={
          <ProtectedRoute allowedRoles={['Student']}>
            <StudentOffers />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/notifications"
        element={
          <ProtectedRoute allowedRoles={['Student']}>
            <StudentNotifications />
          </ProtectedRoute>
        }
      />

      {/* Recruiter Portal */}
      <Route
        path="/recruiter"
        element={
          <ProtectedRoute allowedRoles={['Recruiter']}>
            <Navigate to="/recruiter/dashboard" replace />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recruiter/dashboard"
        element={
          <ProtectedRoute allowedRoles={['Recruiter']}>
            <RecruiterDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recruiter/company"
        element={
          <ProtectedRoute allowedRoles={['Recruiter']}>
            <RecruiterCompanyProfile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recruiter/post-opening"
        element={
          <ProtectedRoute allowedRoles={['Recruiter']}>
            <RecruiterPostOpening />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recruiter/applicants"
        element={
          <ProtectedRoute allowedRoles={['Recruiter']}>
            <RecruiterApplicants />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recruiter/interviews"
        element={
          <ProtectedRoute allowedRoles={['Recruiter']}>
            <RecruiterInterviews />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recruiter/offers"
        element={
          <ProtectedRoute allowedRoles={['Recruiter']}>
            <RecruiterOffers />
          </ProtectedRoute>
        }
      />

      {/* TPO Portal */}
      <Route
        path="/tpo"
        element={
          <ProtectedRoute allowedRoles={['TPO']}>
            <Navigate to="/tpo/dashboard" replace />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tpo/dashboard"
        element={
          <ProtectedRoute allowedRoles={['TPO']}>
            <TPODashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tpo/verifications"
        element={
          <ProtectedRoute allowedRoles={['TPO']}>
            <TPOVerifications />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tpo/companies"
        element={
          <ProtectedRoute allowedRoles={['TPO']}>
            <TPOCompanies />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tpo/openings"
        element={
          <ProtectedRoute allowedRoles={['TPO']}>
            <TPOOpenings />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tpo/drives"
        element={
          <ProtectedRoute allowedRoles={['TPO']}>
            <TPODrives />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tpo/applications"
        element={
          <ProtectedRoute allowedRoles={['TPO']}>
            <TPOApplicationsOverview />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tpo/reports"
        element={
          <ProtectedRoute allowedRoles={['TPO']}>
            <TPOReports />
          </ProtectedRoute>
        }
      />

      {/* Administrator Portal */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <Navigate to="/admin/users" replace />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <AdminUsers />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/settings"
        element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <AdminSettings />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/audit-logs"
        element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <AdminAuditLogs />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <IPMSProvider>
      <BrowserRouter>
        <AppRoutes />
        <ToastContainer />
      </BrowserRouter>
    </IPMSProvider>
  );
}
