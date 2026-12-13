import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, X } from 'lucide-react';
import { PublicNavbar } from '../../components/layout/PublicNavbar';
import { Button } from '../../components/ui/Button';
import { useIPMS } from '../../context/IPMSContext';

export function StudentRegisterPage() {
  const navigate = useNavigate();
  const { settings, registerStudent } = useIPMS();

  const [form, setForm] = useState({
    name: '',
    email: '',
    prn: '',
    branch: settings.branches[0] || 'COMP',
    graduationYear: settings.activeAcademicYear || 2026,
    password: '',
    consent: false,
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const passwordRules = [
    { label: 'At least 8 characters', passed: form.password.length >= 8 },
    { label: 'One uppercase letter (A-Z)', passed: /[A-Z]/.test(form.password) },
    { label: 'One lowercase letter (a-z)', passed: /[a-z]/.test(form.password) },
    { label: 'One number or special character', passed: /[\d\W]/.test(form.password) },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};

    if (!form.name.trim()) nextErrors.name = 'Full name is required.';
    if (!form.email.trim()) {
      nextErrors.email = 'Institute email is required.';
    } else if (!/^[^\s@]+@college\.edu$/i.test(form.email.trim())) {
      nextErrors.email = 'Email must belong to the @college.edu domain.';
    }

    if (!form.prn.trim()) {
      nextErrors.prn = 'PRN (Permanent Registration Number) is required.';
    } else if (form.prn.trim().length < 6) {
      nextErrors.prn = 'PRN must be at least 6 characters.';
    }

    if (!passwordRules.every((r) => r.passed)) {
      nextErrors.password = 'Password must satisfy all four strength rules below.';
    }

    if (!form.consent) {
      nextErrors.consent = 'You must agree to share verified academic records with TPO and recruiters.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setLoading(true);
    const result = await registerStudent(form);
    setLoading(false);
    if (result?.error) {
      setErrors({ email: result.error });
      return;
    }
    if (result?.student) {
      navigate('/verify-email');
    }
  };

  return (
    <div className="min-h-screen bg-[#ebf3ff] font-['Hanken_Grotesk']">
      <PublicNavbar />

      <main className="max-w-xl mx-auto px-4 md:px-6 py-10">
        <div className="bg-white rounded-2xl border border-[#E7EAF0] p-6 md:p-8 shadow-[0px_2px_12px_rgba(0,0,0,0.04)]">
          <h1 className="text-2xl md:text-3xl font-bold text-[#002068]">
            Student Registration
          </h1>
          <p className="mt-1.5 text-sm text-[#6B7280]">
            Create your placement profile using your official `@college.edu` email address.
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <label htmlFor="reg-name" className="block text-lg font-semibold text-[#374151] mb-1">
                Full Name
              </label>
              <input
                id="reg-name"
                type="text"
                value={form.name}
                onChange={(e) => {
                  setForm((p) => ({ ...p, name: e.target.value }));
                  if (errors.name) setErrors((p) => ({ ...p, name: '' }));
                }}
                placeholder="e.g. Aditya Kulkarni"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'reg-name-err' : undefined}
                className="w-full rounded-lg border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-[#374151] focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
              />
              {errors.name && (
                <p id="reg-name-err" className="mt-1 text-xs font-medium text-[#DC2626]">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-lg font-semibold text-[#374151] mb-1">
                Institute Email
              </label>
              <input
                id="reg-email"
                type="email"
                value={form.email}
                onChange={(e) => {
                  setForm((p) => ({ ...p, email: e.target.value }));
                  if (errors.email) setErrors((p) => ({ ...p, email: '' }));
                }}
                placeholder="student.name@college.edu"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'reg-email-err' : undefined}
                className="w-full rounded-lg border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-[#374151] focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
              />
              {errors.email && (
                <p id="reg-email-err" className="mt-1 text-xs font-medium text-[#DC2626]">
                  {errors.email}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="reg-prn" className="block text-lg font-semibold text-[#374151] mb-1">
                  PRN
                </label>
                <input
                  id="reg-prn"
                  type="text"
                  value={form.prn}
                  onChange={(e) => {
                    setForm((p) => ({ ...p, prn: e.target.value }));
                    if (errors.prn) setErrors((p) => ({ ...p, prn: '' }));
                  }}
                  placeholder="PRN2022COMP099"
                  aria-invalid={Boolean(errors.prn)}
                  aria-describedby={errors.prn ? 'reg-prn-err' : undefined}
                  className="w-full rounded-lg border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-[#374151] focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                />
                {errors.prn && (
                  <p id="reg-prn-err" className="mt-1 text-xs font-medium text-[#DC2626]">
                    {errors.prn}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="reg-branch" className="block text-lg font-semibold text-[#374151] mb-1">
                  Branch
                </label>
                <select
                  id="reg-branch"
                  value={form.branch}
                  onChange={(e) => setForm((p) => ({ ...p, branch: e.target.value }))}
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2.5 text-sm text-[#374151] bg-white focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                >
                  {settings.branches.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="reg-grad" className="block text-lg font-semibold text-[#374151] mb-1">
                  Grad Year
                </label>
                <select
                  id="reg-grad"
                  value={form.graduationYear}
                  onChange={(e) => setForm((p) => ({ ...p, graduationYear: Number(e.target.value) }))}
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2.5 text-sm text-[#374151] bg-white focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                >
                  {settings.academicYears.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="reg-password" className="block text-lg font-semibold text-[#374151] mb-1">
                Password
              </label>
              <input
                id="reg-password"
                type="password"
                value={form.password}
                onChange={(e) => {
                  setForm((p) => ({ ...p, password: e.target.value }));
                  if (errors.password) setErrors((p) => ({ ...p, password: '' }));
                }}
                placeholder="Create a strong password"
                aria-invalid={Boolean(errors.password)}
                aria-describedby="reg-password-rules"
                className="w-full rounded-lg border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-[#374151] focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
              />
              {errors.password && (
                <p className="mt-1 text-xs font-medium text-[#DC2626]">{errors.password}</p>
              )}

              <ul id="reg-password-rules" className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {passwordRules.map((rule) => (
                  <li
                    key={rule.label}
                    className={`flex items-center gap-1.5 text-xs font-medium ${
                      rule.passed ? 'text-[#15803D]' : 'text-[#64748B]'
                    }`}
                  >
                    {rule.passed ? (
                      <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    ) : (
                      <X className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    )}
                    <span>{rule.label}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.consent}
                  onChange={(e) => {
                    setForm((p) => ({ ...p, consent: e.target.checked }));
                    if (errors.consent) setErrors((p) => ({ ...p, consent: '' }));
                  }}
                  className="mt-1 w-4 h-4 rounded border-[#E5E7EB] text-[#0037b3] focus:ring-[#0037b3]"
                />
                <span className="text-sm text-[#6B7280]">
                  I confirm that my academic details are accurate and consent to sharing my verified profile and resume with approved campus recruiters.
                </span>
              </label>
              {errors.consent && (
                <p className="mt-1 text-xs font-medium text-[#DC2626]">{errors.consent}</p>
              )}
            </div>

            <Button type="submit" variant="auth" loading={loading}>
              Create Student Account
            </Button>
          </form>

          <p className="mt-4 text-center text-sm text-[#6B7280]">
            Already registered?{' '}
            <Link
              to="/"
              className="font-semibold text-[#0037b3] hover:text-[#002c84] underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037b3] rounded"
            >
              Sign in here
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
