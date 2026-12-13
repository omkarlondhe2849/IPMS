import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MailCheck } from 'lucide-react';
import { PublicNavbar } from '../../components/layout/PublicNavbar';
import { Button } from '../../components/ui/Button';
import { useIPMS } from '../../context/IPMSContext';

export function VerifyEmailPage() {
  const navigate = useNavigate();
  const { auth, completeEmailVerification, addToast } = useIPMS();
  const [otp, setOtp] = useState('482910');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(otp.trim())) {
      setError('Please enter a valid 6-digit verification code.');
      return;
    }
    setError('');
    setLoading(true);
    const ok = await completeEmailVerification(otp.trim());
    setLoading(false);
    if (ok) {
      navigate('/student/profile');
    }
  };

  return (
    <div className="min-h-screen bg-[#ebf3ff] font-['Hanken_Grotesk']">
      <PublicNavbar />

      <main className="max-w-md mx-auto px-4 md:px-6 py-12">
        <div className="bg-white rounded-2xl border border-[#E7EAF0] p-6 md:p-8 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] text-[#0037b3] mx-auto flex items-center justify-center">
            <MailCheck className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-[#002068]">Verify Institute Email</h1>
          <p className="mt-1.5 text-sm text-[#6B7280]">
            Enter the 6-digit verification code sent to{' '}
            <span className="font-semibold text-[#002068]">
              {auth.pendingVerifyEmail || 'student@college.edu'}
            </span>
            .
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4 text-left">
            <div>
              <label htmlFor="verify-otp" className="block text-lg font-semibold text-[#374151] mb-1">
                Verification Code
              </label>
              <input
                id="verify-otp"
                type="text"
                maxLength={6}
                value={otp}
                onChange={(e) => {
                  setOtp(e.target.value);
                  if (error) setError('');
                }}
                placeholder="6-digit code"
                aria-invalid={Boolean(error)}
                aria-describedby={error ? 'verify-otp-err' : undefined}
                className="w-full rounded-lg border border-[#E5E7EB] px-3.5 py-2.5 text-center tracking-widest text-base font-bold text-[#002068] focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
              />
              {error && (
                <p id="verify-otp-err" className="mt-1 text-xs font-medium text-[#DC2626]">
                  {error}
                </p>
              )}
            </div>

            <Button type="submit" variant="auth" loading={loading}>
              Verify &amp; Enter Student Portal
            </Button>
          </form>

          <div className="mt-4 flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() => addToast('Verification code resent (demo code: 482910).', 'info')}
              className="font-semibold text-[#0037b3] hover:text-[#002c84] underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037b3] rounded"
            >
              Resend code
            </button>
            <Link
              to="/"
              className="font-semibold text-[#64748B] hover:text-[#002068] underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037b3] rounded"
            >
              Back to Sign In
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
