import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  UserPlus,
  CheckCircle2,
  CalendarClock,
  Award,
  ArrowRight,
  GraduationCap,
  Building2,
  ShieldCheck,
  UserCog,
} from 'lucide-react';
import { PublicNavbar } from '../../components/layout/PublicNavbar';
import { Button } from '../../components/ui/Button';
import { useIPMS } from '../../context/IPMSContext';

const JOURNEY_STEPS = [
  {
    step: '01',
    title: 'Register & Verify Profile',
    description:
      'Students submit academic records, skills, and resumes; TPO verifies credentials once.',
    icon: UserPlus,
    tint: 'bg-[#EFF6FF] text-[#0037b3]',
  },
  {
    step: '02',
    title: 'Eligibility & Apply',
    description:
      'Automated CGPA, backlog, branch, and batch checks prevent invalid applications.',
    icon: CheckCircle2,
    tint: 'bg-[#ECFDF3] text-[#15803D]',
  },
  {
    step: '03',
    title: 'Shortlist & Interviews',
    description:
      'Recruiters shortlist candidates, schedule clash-free rounds, and record evaluations.',
    icon: CalendarClock,
    tint: 'bg-[#FFF7ED] text-[#EA580C]',
  },
  {
    step: '04',
    title: 'Offers & Placement Analytics',
    description:
      'Receive official offers, respond online, and track institute-wide placement outcomes.',
    icon: Award,
    tint: 'bg-[#F5F3FF] text-[#002068]',
  },
];

const ROLE_BUTTONS = [
  { role: 'Student', route: '/student/dashboard', icon: GraduationCap, hint: 'Aarav Kulkarni' },
  { role: 'Recruiter', route: '/recruiter/dashboard', icon: Building2, hint: 'Infosys Tech' },
  { role: 'TPO', route: '/tpo/dashboard', icon: ShieldCheck, hint: 'Dr. K. Kulkarni' },
  { role: 'Admin', route: '/admin/users', icon: UserCog, hint: 'R. Deshpande' },
];

const ROLE_HOME = {
  Student: '/student/dashboard',
  Recruiter: '/recruiter/dashboard',
  TPO: '/tpo/dashboard',
  Admin: '/admin/users',
};

export function LandingSignInPage() {
  const navigate = useNavigate();
  const { auth, loginWithCredentials, switchDemoRole, logout } = useIPMS();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [demoLoadingRole, setDemoLoadingRole] = useState(null);

  const handleSignIn = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!email.trim()) {
      nextErrors.email = 'Institute or recruiter email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      nextErrors.password = 'Password is required.';
    } else if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setLoading(true);
    const result = await loginWithCredentials(email, password);
    setLoading(false);

    if (result?.error) {
      setErrors({ form: result.error });
      return;
    }

    if (result?.role && ROLE_HOME[result.role]) {
      navigate(ROLE_HOME[result.role]);
    }
  };

  const handleDemoOpen = async (role, route) => {
    if (demoLoadingRole) return;
    setDemoLoadingRole(role);
    const loggedRole = await switchDemoRole(role);
    setDemoLoadingRole(null);
    if (loggedRole) {
      navigate(route);
    }
  };

  return (
    <div className="min-h-screen bg-[#ebf3ff] font-['Hanken_Grotesk']">
      <PublicNavbar />

      <main className="max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12">
        {auth.role && (
          <div className="mb-6 bg-white rounded-2xl border border-[#0037b3] p-4 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-[#002068]">
                Active Session: {auth.userName || auth.role} ({auth.role} Portal)
              </p>
              <p className="text-xs text-[#6B7280]">
                You are currently signed in. Continue to your portal or sign out to switch accounts.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => logout()}
              >
                Sign Out
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => navigate(ROLE_HOME[auth.role] || '/')}
              >
                Go to {auth.role} Portal
              </Button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Hero & Placement Journey */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white rounded-2xl border border-[#E7EAF0] p-6 md:p-8 shadow-[0px_2px_12px_rgba(0,0,0,0.04)]">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#EEF4FF] text-[#002068] px-3 py-1 text-xs font-semibold uppercase tracking-wide">
                Department of Computer Engineering • Batch 2026
              </span>
              <h1 className="mt-4 font-['Montserrat'] text-3xl md:text-4xl font-bold text-[#002068] leading-tight">
                Internship &amp; Placement Management System
              </h1>
              <p className="mt-3 text-base text-[#6B7280] leading-relaxed">
                One unified campus recruitment platform connecting Students, Recruiters, Training &amp; Placement Officers, and Administrators — replacing fragmented spreadsheets and notice boards.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  to="/register"
                  className="bg-[#1a3c6e] text-white hover:bg-[#15305a] px-5 py-2.5 rounded text-base font-medium shadow-xl motion-safe:transition-colors duration-200 inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037b3] focus-visible:ring-offset-2"
                >
                  Student Registration
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <a
                  href="#placement-journey"
                  className="border-2 border-[#1a3c6e] text-[#1a3c6e] bg-white hover:bg-[#1a3c6e] hover:text-white px-5 py-2.5 rounded text-base font-medium shadow-xl motion-safe:transition-colors duration-200 inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037b3] focus-visible:ring-offset-2"
                >
                  How IPMS Works
                </a>
              </div>
            </div>

            {/* 4-Step Placement Journey */}
            <section id="placement-journey" aria-labelledby="journey-heading">
              <h2 id="journey-heading" className="text-2xl font-bold text-[#002068] mb-4">
                Four-Step Campus Placement Journey
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {JOURNEY_STEPS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.step}
                      className="bg-white rounded-2xl border border-[#E7EAF0] p-5 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] hover:shadow-md motion-safe:transition-shadow duration-200"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${item.tint}`}>
                          <Icon className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <span className="text-xs font-bold text-[#64748B] tracking-wider">
                          STEP {item.step}
                        </span>
                      </div>
                      <h3 className="mt-3 text-xl font-bold text-[#002068]">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-[#6B7280] leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right Sign In + Demo Switcher Card */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl border border-[#E7EAF0] p-6 md:p-8 shadow-[0px_2px_12px_rgba(0,0,0,0.04)]">
              <h2 className="text-2xl font-bold text-[#002068]">Sign In to IPMS</h2>
              <p className="mt-1 text-sm text-[#6B7280]">
                Use your institute `@college.edu` or recruiter email address.
              </p>

              {errors.form && (
                <div
                  role="alert"
                  className="mt-4 rounded-lg bg-[#FEE2E2] border border-[#DC2626] px-3.5 py-2.5 text-xs font-semibold text-[#DC2626]"
                >
                  {errors.form}
                </div>
              )}

              <form onSubmit={handleSignIn} noValidate className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="signin-email"
                    className="block text-lg font-semibold text-[#374151] mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="signin-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email || errors.form)
                        setErrors((p) => ({ ...p, email: '', form: '' }));
                    }}
                    placeholder="aarav.kulkarni@college.edu"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'signin-email-error' : undefined}
                    className="w-full rounded-lg border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-[#374151] focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                  />
                  {errors.email && (
                    <p id="signin-email-error" className="mt-1 text-xs font-medium text-[#DC2626]">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="signin-password"
                      className="block text-lg font-semibold text-[#374151]"
                    >
                      Password
                    </label>
                    <Link
                      to="/forgot-password"
                      className="text-xs font-semibold text-[#0037b3] hover:text-[#002c84] underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037b3] rounded"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <input
                    id="signin-password"
                    type="password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errors.password || errors.form)
                        setErrors((p) => ({ ...p, password: '', form: '' }));
                    }}
                    placeholder="Enter your password"
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={errors.password ? 'signin-password-error' : undefined}
                    className="w-full rounded-lg border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-[#374151] focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                  />
                  {errors.password && (
                    <p id="signin-password-error" className="mt-1 text-xs font-medium text-[#DC2626]">
                      {errors.password}
                    </p>
                  )}
                </div>

                <Button type="submit" variant="auth" loading={loading}>
                  Sign In
                </Button>
              </form>

              <p className="mt-3 text-xs text-[#64748B]">
                Seeded demo password: <code className="font-semibold text-[#002068]">Demo@1234</code>
              </p>

              <div className="mt-4 pt-3 border-t border-[#E7EAF0] flex items-center justify-between text-xs text-[#6B7280]">
                <span>New student?</span>
                <Link
                  to="/register"
                  className="font-semibold text-[#0037b3] hover:text-[#002c84] underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037b3] rounded"
                >
                  Create student account
                </Link>
              </div>
            </div>

            {/* Demo Role Switcher */}
            <div className="bg-white rounded-2xl border border-[#E7EAF0] p-6 shadow-[0px_2px_12px_rgba(0,0,0,0.04)]">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xl font-bold text-[#002068]">
                  Demo: open as →
                </h3>
                <span className="bg-[#EEF4FF] text-[#002068] rounded-full px-2.5 py-0.5 text-xs font-semibold">
                  Role Login
                </span>
              </div>
              <p className="mt-1 text-sm text-[#6B7280]">
                Sign in directly into any portal for demo evaluation. To switch roles later, sign out from the sidebar.
              </p>

              <div className="mt-4 grid grid-cols-2 gap-3">
                {ROLE_BUTTONS.map((item) => {
                  const Icon = item.icon;
                  const isLoading = demoLoadingRole === item.role;
                  return (
                    <button
                      key={item.role}
                      type="button"
                      disabled={Boolean(demoLoadingRole)}
                      onClick={() => handleDemoOpen(item.role, item.route)}
                      className="flex flex-col items-start gap-1.5 p-3.5 rounded-xl border border-[#E7EAF0] bg-[#F8F9FF] hover:border-[#0037b3] hover:bg-[#EEF4FF] disabled:opacity-60 motion-safe:transition-colors text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037b3]"
                    >
                      <div className="flex items-center gap-2 text-[#002068] font-bold text-sm">
                        <Icon className="w-4 h-4 text-[#0037b3]" aria-hidden="true" />
                        <span>{isLoading ? 'Signing in...' : item.role}</span>
                      </div>
                      <span className="text-xs text-[#64748B]">{item.hint}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
