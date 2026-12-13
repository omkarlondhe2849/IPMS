import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import { PublicNavbar } from '../../components/layout/PublicNavbar';
import { Button } from '../../components/ui/Button';
import { useIPMS } from '../../context/IPMSContext';

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const { requestPasswordReset } = useIPMS();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid registered email address.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await requestPasswordReset(email.trim());
      navigate('/reset-password');
    } catch (err) {
      setError(err.message || 'Unable to dispatch reset instructions.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#ebf3ff] font-['Hanken_Grotesk']">
      <PublicNavbar />

      <main className="max-w-md mx-auto px-4 md:px-6 py-12">
        <div className="bg-white rounded-2xl border border-[#E7EAF0] p-6 md:p-8 shadow-[0px_2px_12px_rgba(0,0,0,0.04)]">
          <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] text-[#0037b3] flex items-center justify-center">
            <KeyRound className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-[#002068]">Forgot Password</h1>
          <p className="mt-1.5 text-sm text-[#6B7280]">
            Enter your institute or recruiter email to receive password reset instructions.
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <label htmlFor="forgot-email" className="block text-lg font-semibold text-[#374151] mb-1">
                Email Address
              </label>
              <input
                id="forgot-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                placeholder="name@college.edu"
                aria-invalid={Boolean(error)}
                aria-describedby={error ? 'forgot-email-err' : undefined}
                className="w-full rounded-lg border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-[#374151] focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
              />
              {error && (
                <p id="forgot-email-err" className="mt-1 text-xs font-medium text-[#DC2626]">
                  {error}
                </p>
              )}
            </div>

            <Button type="submit" variant="auth" loading={loading}>
              Send Reset Instructions
            </Button>
          </form>

          <p className="mt-4 text-center text-sm text-[#6B7280]">
            Remembered your password?{' '}
            <Link
              to="/"
              className="font-semibold text-[#0037b3] hover:text-[#002c84] underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037b3] rounded"
            >
              Back to Sign In
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
