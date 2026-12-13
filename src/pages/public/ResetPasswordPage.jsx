import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { PublicNavbar } from '../../components/layout/PublicNavbar';
import { Button } from '../../components/ui/Button';
import { useIPMS } from '../../context/IPMSContext';

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const { auth, confirmPasswordReset } = useIPMS();
  const [email, setEmail] = useState(auth.resetEmail || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Valid registered email is required.';
    }
    if (password.length < 8) {
      nextErrors.password = 'New password must be at least 8 characters.';
    }
    if (confirmPassword !== password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setLoading(true);
    try {
      await confirmPasswordReset(email.trim(), password);
      navigate('/');
    } catch (err) {
      setErrors({ email: err.message || 'Could not reset password for this email.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#ebf3ff] font-['Hanken_Grotesk']">
      <PublicNavbar />

      <main className="max-w-md mx-auto px-4 md:px-6 py-12">
        <div className="bg-white rounded-2xl border border-[#E7EAF0] p-6 md:p-8 shadow-[0px_2px_12px_rgba(0,0,0,0.04)]">
          <div className="w-12 h-12 rounded-2xl bg-[#ECFDF3] text-[#15803D] flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-[#002068]">Reset Password</h1>
          <p className="mt-1.5 text-sm text-[#6B7280]">
            Enter your registered email and choose a new password.
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <label htmlFor="reset-email" className="block text-lg font-semibold text-[#374151] mb-1">
                Account Email
              </label>
              <input
                id="reset-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((p) => ({ ...p, email: '' }));
                }}
                placeholder="name@college.edu"
                aria-invalid={Boolean(errors.email)}
                className="w-full rounded-lg border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-[#374151] focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
              />
              {errors.email && (
                <p className="mt-1 text-xs font-medium text-[#DC2626]">{errors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="reset-pw" className="block text-lg font-semibold text-[#374151] mb-1">
                New Password
              </label>
              <input
                id="reset-pw"
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) setErrors((p) => ({ ...p, password: '' }));
                }}
                placeholder="At least 8 characters"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? 'reset-pw-err' : undefined}
                className="w-full rounded-lg border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-[#374151] focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
              />
              {errors.password && (
                <p id="reset-pw-err" className="mt-1 text-xs font-medium text-[#DC2626]">
                  {errors.password}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="reset-confirm" className="block text-lg font-semibold text-[#374151] mb-1">
                Confirm New Password
              </label>
              <input
                id="reset-confirm"
                type="password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (errors.confirmPassword) setErrors((p) => ({ ...p, confirmPassword: '' }));
                }}
                placeholder="Re-enter password"
                aria-invalid={Boolean(errors.confirmPassword)}
                aria-describedby={errors.confirmPassword ? 'reset-confirm-err' : undefined}
                className="w-full rounded-lg border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-[#374151] focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
              />
              {errors.confirmPassword && (
                <p id="reset-confirm-err" className="mt-1 text-xs font-medium text-[#DC2626]">
                  {errors.confirmPassword}
                </p>
              )}
            </div>

            <Button type="submit" variant="auth" loading={loading}>
              Update Password
            </Button>
          </form>

          <p className="mt-4 text-center text-sm text-[#6B7280]">
            <Link
              to="/"
              className="font-semibold text-[#0037b3] hover:text-[#002c84] underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037b3] rounded"
            >
              Return to Sign In
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
