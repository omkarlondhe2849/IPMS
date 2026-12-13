import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { IPMSProvider } from './context/IPMSContext';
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

export default function App() {
  return (
    <IPMSProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/" element={<LandingSignInPage />} />
          <Route path="/login" element={<LandingSignInPage />} />
          <Route path="/register" element={<StudentRegisterPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />

          {/* Student Portal */}
          <Route path="/student" element={<Navigate to="/student/dashboard" replace />} />
          <Route path="/student/dashboard" element={<StudentDashboard />} />
          <Route path="/student/profile" element={<StudentProfile />} />
          <Route path="/student/opportunities" element={<StudentOpportunities />} />
          <Route path="/student/opportunities/:id" element={<StudentOpportunityDetail />} />
          <Route path="/student/opportunities/:id/apply" element={<StudentApplyConfirm />} />
          <Route path="/student/applications" element={<StudentApplications />} />
          <Route path="/student/interviews" element={<StudentInterviews />} />
          <Route path="/student/offers" element={<StudentOffers />} />
          <Route path="/student/notifications" element={<StudentNotifications />} />

          {/* Recruiter Portal */}
          <Route path="/recruiter" element={<Navigate to="/recruiter/dashboard" replace />} />
          <Route path="/recruiter/dashboard" element={<RecruiterDashboard />} />
          <Route path="/recruiter/company" element={<RecruiterCompanyProfile />} />
          <Route path="/recruiter/post-opening" element={<RecruiterPostOpening />} />
          <Route path="/recruiter/applicants" element={<RecruiterApplicants />} />
          <Route path="/recruiter/interviews" element={<RecruiterInterviews />} />
          <Route path="/recruiter/offers" element={<RecruiterOffers />} />

          {/* TPO Portal */}
          <Route path="/tpo" element={<Navigate to="/tpo/dashboard" replace />} />
          <Route path="/tpo/dashboard" element={<TPODashboard />} />
          <Route path="/tpo/verifications" element={<TPOVerifications />} />
          <Route path="/tpo/companies" element={<TPOCompanies />} />
          <Route path="/tpo/openings" element={<TPOOpenings />} />
          <Route path="/tpo/drives" element={<TPODrives />} />
          <Route path="/tpo/applications" element={<TPOApplicationsOverview />} />
          <Route path="/tpo/reports" element={<TPOReports />} />

          {/* Administrator Portal */}
          <Route path="/admin" element={<Navigate to="/admin/users" replace />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/settings" element={<AdminSettings />} />
          <Route path="/admin/audit-logs" element={<AdminAuditLogs />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastContainer />
      </BrowserRouter>
    </IPMSProvider>
  );
}
