import React from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  CalendarClock,
  Award,
  CheckCircle2,
  Clock,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { StatCard } from '../../components/ui/StatCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { useIPMS } from '../../context/IPMSContext';
import {
  calculateProfileCompletion,
  daysUntil,
  evaluateEligibility,
  formatDeadlineCountdown,
} from '../../utils/eligibility';

export function StudentDashboard() {
  const { activeStudent, openings, companies, applications, interviews, offers } =
    useIPMS();

  const completion = calculateProfileCompletion(activeStudent);
  const myApps = applications.filter((a) => a.studentId === activeStudent.id);
  const myInterviews = interviews
    .filter((i) => i.studentId === activeStudent.id && i.result === 'Pending')
    .sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`));
  const nextInterview = myInterviews[0];
  const myOffers = offers.filter((o) => o.studentId === activeStudent.id);

  const approvedOpenings = openings.filter((o) => o.approvalStatus === 'Approved');
  const closingSoon = approvedOpenings.filter((o) => {
    const d = daysUntil(o.deadline);
    return d >= 0 && d <= 7;
  });

  const statusCounts = myApps.reduce((acc, app) => {
    acc[app.status] = (acc[app.status] || 0) + 1;
    return acc;
  }, {});

  const statusChips = [
    'Applied',
    'Shortlisted',
    'Interview Scheduled',
    'Selected',
    'Offered',
    'Offer Accepted',
    'Withdrawn',
    'Rejected',
  ].filter((st) => statusCounts[st] > 0);

  const getCompany = (companyId) => companies.find((c) => c.id === companyId);
  const getOpening = (openingId) => openings.find((o) => o.id === openingId);

  return (
    <PortalLayout role="Student" title="Student Dashboard">
      <div className="space-y-6">
        {/* Profile Completion & Verification Banner */}
        <section
          aria-label="Profile status"
          className="bg-white rounded-2xl border border-[#E7EAF0] p-5 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          <div className="space-y-2 flex-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-xl font-bold text-[#002068]">
                Welcome back, {activeStudent.name}
              </h2>
              <StatusBadge status={activeStudent.status} />
            </div>
            <p className="text-sm text-[#6B7280]">
              {activeStudent.status === 'Verified'
                ? 'Your academic profile and marksheets are verified by the Training & Placement Cell.'
                : activeStudent.status === 'Rejected'
                ? `Verification needs attention: ${activeStudent.verificationComment || 'Please review your profile.'}`
                : 'Your profile is pending TPO verification. Keep your resume and semester SGPA records up to date.'}
            </p>
            <div className="pt-1 max-w-md">
              <div className="flex items-center justify-between text-xs font-semibold text-[#374151] mb-1">
                <span>Profile Completion</span>
                <span className="text-[#002068]">{completion}%</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-[#EEF4FF] overflow-hidden">
                <div
                  className="h-full bg-[#0037b3] rounded-full motion-safe:transition-all duration-300"
                  style={{ width: `${completion}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/student/profile"
              className="border-2 border-[#1a3c6e] text-[#1a3c6e] bg-white hover:bg-[#1a3c6e] hover:text-white px-4 py-2 rounded text-sm font-semibold motion-safe:transition-colors duration-200 inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037b3]"
            >
              Manage Profile &amp; Resume
            </Link>
            <Link
              to="/student/opportunities"
              className="bg-[#1a3c6e] text-white hover:bg-[#15305a] px-4 py-2 rounded text-sm font-semibold shadow-xl motion-safe:transition-colors duration-200 inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037b3]"
            >
              Browse Openings
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </section>

        {/* Stat Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Placement summary">
          <StatCard
            label="Active Applications"
            value={myApps.filter((a) => a.status !== 'Withdrawn').length}
            icon={Briefcase}
            tint="blue"
            subtitle="Across approved drives"
          />
          <StatCard
            label="Upcoming Interviews"
            value={myInterviews.length}
            icon={CalendarClock}
            tint="orange"
            subtitle={nextInterview ? `Next: ${nextInterview.date}` : 'No rounds pending'}
          />
          <StatCard
            label="Offers Received"
            value={myOffers.length}
            icon={Award}
            tint="green"
            trend={
              myOffers.some((o) => o.status === 'Pending')
                ? 'Response pending'
                : undefined
            }
          />
          <StatCard
            label="Current CGPA"
            value={activeStudent.cgpa.toFixed(1)}
            icon={CheckCircle2}
            tint="purple"
            subtitle={`${activeStudent.backlogs} active backlog(s)`}
          />
        </section>

        {/* Applications by Status + Next Interview Countdown */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Status Chips */}
          <section className="lg:col-span-7 bg-white rounded-2xl border border-[#E7EAF0] p-5 shadow-[0px_2px_12px_rgba(0,0,0,0.04)]">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xl font-bold text-[#002068]">
                Applications by Status
              </h2>
              <Link
                to="/student/applications"
                className="text-sm font-semibold text-[#0037b3] hover:text-[#002c84] underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037b3] rounded"
              >
                View all
              </Link>
            </div>

            {statusChips.length === 0 ? (
              <div className="mt-4 p-4 rounded-xl bg-[#F8F9FF] border border-[#E7EAF0] text-sm text-[#6B7280]">
                You haven&apos;t applied to any openings yet. Explore approved openings to get started.
              </div>
            ) : (
              <div className="mt-4 flex flex-wrap gap-3">
                {statusChips.map((status) => (
                  <div
                    key={status}
                    className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-[#E7EAF0] bg-[#F8F9FF]"
                  >
                    <StatusBadge status={status} />
                    <span className="text-base font-bold text-[#002068]">
                      {statusCounts[status]}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-5 pt-4 border-t border-[#E7EAF0] space-y-2.5">
              {myApps.slice(0, 3).map((app) => {
                const op = getOpening(app.openingId);
                const cmp = getCompany(op?.companyId);
                return (
                  <div
                    key={app.id}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-[#002068] truncate">
                        {op?.title}
                      </p>
                      <p className="text-xs text-[#64748B]">{cmp?.name}</p>
                    </div>
                    <StatusBadge status={app.status} />
                  </div>
                );
              })}
            </div>
          </section>

          {/* Next Interview Countdown */}
          <section className="lg:col-span-5 bg-white rounded-2xl border border-[#E7EAF0] p-5 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] flex flex-col justify-between">
            <div>
              <h2 className="text-xl font-bold text-[#002068]">
                Next Interview Countdown
              </h2>
              {nextInterview ? (
                (() => {
                  const op = getOpening(nextInterview.openingId);
                  const cmp = getCompany(op?.companyId);
                  const d = daysUntil(nextInterview.date);
                  return (
                    <div className="mt-4 space-y-3">
                      <div className="p-4 rounded-xl bg-[#EEF4FF] border border-[#C4C5D5] flex items-center justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold uppercase text-[#64748B]">
                            Countdown
                          </p>
                          <p className="text-2xl font-bold text-[#002068]">
                            {d <= 0 ? 'Today' : `${d} day${d > 1 ? 's' : ''} away`}
                          </p>
                        </div>
                        <Clock className="w-8 h-8 text-[#0037b3]" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="font-bold text-[#002068]">{op?.title}</p>
                        <p className="text-sm text-[#6B7280]">{cmp?.name}</p>
                        <p className="mt-2 text-xs font-semibold text-[#374151]">
                          {nextInterview.roundName}
                        </p>
                        <p className="text-xs text-[#64748B] mt-0.5">
                          {nextInterview.date} • {nextInterview.startTime}–{nextInterview.endTime} ({nextInterview.mode})
                        </p>
                      </div>
                    </div>
                  );
                })()
              ) : (
                <div className="mt-4 p-4 rounded-xl bg-[#F8F9FF] border border-[#E7EAF0] flex items-center gap-3 text-sm text-[#6B7280]">
                  <AlertCircle className="w-5 h-5 text-[#64748B] shrink-0" aria-hidden="true" />
                  <span>No upcoming interviews scheduled right now.</span>
                </div>
              )}
            </div>

            <div className="mt-5 pt-4 border-t border-[#E7EAF0]">
              <Link
                to="/student/interviews"
                className="text-sm font-semibold text-[#0037b3] hover:text-[#002c84] inline-flex items-center gap-1.5 underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037b3] rounded"
              >
                Go to Interview Schedule
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </section>
        </div>

        {/* Openings Closing Within 7 Days */}
        <section className="bg-white rounded-2xl border border-[#E7EAF0] p-5 shadow-[0px_2px_12px_rgba(0,0,0,0.04)]">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <h2 className="text-xl font-bold text-[#002068]">
                Openings Closing Within 7 Days
              </h2>
              <p className="text-sm text-[#6B7280]">
                Check your eligibility rules before the application deadline expires.
              </p>
            </div>
            <Link
              to="/student/opportunities"
              className="text-sm font-semibold text-[#0037b3] hover:text-[#002c84] underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037b3] rounded"
            >
              See all opportunities
            </Link>
          </div>

          {closingSoon.length === 0 ? (
            <p className="mt-4 text-sm text-[#6B7280]">
              No approved openings are closing in the next 7 days.
            </p>
          ) : (
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              {closingSoon.map((op) => {
                const cmp = getCompany(op.companyId);
                const { eligible } = evaluateEligibility(activeStudent, op);
                return (
                  <div
                    key={op.id}
                    className="rounded-xl border border-[#E7EAF0] p-4 flex flex-col justify-between gap-3 hover:shadow-md motion-safe:transition-shadow duration-200"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#64748B] uppercase">
                          {cmp?.name} • {op.type}
                        </p>
                        <h3 className="text-lg font-bold text-[#002068] truncate">
                          {op.title}
                        </h3>
                        <p className="text-sm font-semibold text-[#374151] mt-0.5">
                          {op.packageLabel} • {op.location}
                        </p>
                      </div>
                      <StatusBadge status={eligible ? 'Eligible' : 'Not Eligible'} />
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E7EAF0]">
                      <span className="text-xs font-semibold text-[#EA580C]">
                        ◷ {formatDeadlineCountdown(op.deadline)} ({op.deadline})
                      </span>
                      <Link
                        to={`/student/opportunities/${op.id}`}
                        className="text-sm font-semibold text-[#0037b3] hover:text-[#002c84] inline-flex items-center gap-1 underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037b3] rounded"
                      >
                        View Details
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </PortalLayout>
  );
}
