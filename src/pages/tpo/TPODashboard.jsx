import React from 'react';
import { Link } from 'react-router-dom';
import {
  UserCheck,
  Building2,
  CheckSquare,
  Award,
  ArrowRight,
  CalendarDays,
} from 'lucide-react';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { StatCard } from '../../components/ui/StatCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { useIPMS } from '../../context/IPMSContext';

export function TPODashboard() {
  const { students, companies, openings, offers, drives } = useIPMS();

  const pendingStudents = students.filter((s) => s.status === 'Pending');
  const pendingCompanies = companies.filter((c) => c.status === 'Pending Approval');
  const pendingOpenings = openings.filter((o) => o.approvalStatus === 'Pending Approval');
  const pendingOffers = offers.filter((o) => o.status === 'Pending');
  const acceptedOffers = offers.filter((o) => o.status === 'Accepted');

  return (
    <PortalLayout role="TPO" title="TPO Dashboard">
      <div className="space-y-6">
        {/* Pending Action Stat Cards */}
        <section
          aria-label="Pending TPO actions"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <StatCard
            label="Pending Verifications"
            value={pendingStudents.length}
            icon={UserCheck}
            tint="orange"
            subtitle="Student profiles awaiting review"
          />
          <StatCard
            label="Company Approvals"
            value={pendingCompanies.length}
            icon={Building2}
            tint="blue"
            subtitle="Recruiter accounts pending"
          />
          <StatCard
            label="Opening Approvals"
            value={pendingOpenings.length}
            icon={CheckSquare}
            tint="purple"
            subtitle="Job descriptions in queue"
          />
          <StatCard
            label="Offers Tracked"
            value={offers.length}
            icon={Award}
            tint="green"
            trend={`${acceptedOffers.length} accepted`}
            subtitle={`${pendingOffers.length} pending student reply`}
          />
        </section>

        {/* Action Queues */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Student Verification Queue Preview */}
          <section className="bg-white rounded-2xl border border-[#E7EAF0] p-5 shadow-[0px_2px_12px_rgba(0,0,0,0.04)]">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xl font-bold text-[#002068]">
                Pending Student Verifications
              </h2>
              <Link
                to="/tpo/verifications"
                className="text-sm font-semibold text-[#0037b3] hover:text-[#002c84] inline-flex items-center gap-1 underline"
              >
                Open Queue
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            {pendingStudents.length === 0 ? (
              <p className="mt-4 text-sm text-[#6B7280]">
                All student profiles have been reviewed.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {pendingStudents.map((stu) => (
                  <li
                    key={stu.id}
                    className="rounded-xl border border-[#E7EAF0] bg-[#F8F9FF] p-3.5 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-bold text-[#002068]">{stu.name}</p>
                      <p className="text-xs text-[#64748B]">
                        {stu.branch} • PRN {stu.prn} • CGPA {stu.cgpa}
                      </p>
                    </div>
                    <StatusBadge status={stu.status} />
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Opening & Company Approvals Preview */}
          <section className="bg-white rounded-2xl border border-[#E7EAF0] p-5 shadow-[0px_2px_12px_rgba(0,0,0,0.04)]">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xl font-bold text-[#002068]">
                Openings Awaiting Approval
              </h2>
              <Link
                to="/tpo/openings"
                className="text-sm font-semibold text-[#0037b3] hover:text-[#002c84] inline-flex items-center gap-1 underline"
              >
                Review JDs
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            {pendingOpenings.length === 0 ? (
              <p className="mt-4 text-sm text-[#6B7280]">
                No job openings are currently awaiting approval.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {pendingOpenings.map((op) => {
                  const cmp = companies.find((c) => c.id === op.companyId);
                  return (
                    <li
                      key={op.id}
                      className="rounded-xl border border-[#E7EAF0] bg-[#F8F9FF] p-3.5 flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-bold text-[#002068]">{op.title}</p>
                        <p className="text-xs text-[#64748B]">
                          {cmp?.name} • {op.type} • {op.packageLabel}
                        </p>
                      </div>
                      <StatusBadge status={op.approvalStatus} />
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        {/* Active Placement Drives Summary */}
        <section className="bg-white rounded-2xl border border-[#E7EAF0] p-5 shadow-[0px_2px_12px_rgba(0,0,0,0.04)]">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-[#0037b3]" aria-hidden="true" />
              <h2 className="text-xl font-bold text-[#002068]">
                Active Placement Drives ({drives.length})
              </h2>
            </div>
            <Link
              to="/tpo/drives"
              className="text-sm font-semibold text-[#0037b3] hover:text-[#002c84] underline"
            >
              Manage Drives
            </Link>
          </div>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            {drives.map((drv) => (
              <div
                key={drv.id}
                className="rounded-xl border border-[#E7EAF0] p-4 bg-[#F8F9FF]"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-[#002068]">{drv.name}</h3>
                  <StatusBadge status={drv.status} />
                </div>
                <p className="mt-1 text-xs text-[#64748B]">
                  {drv.startDate} to {drv.endDate} • {drv.openingIds.length} linked opening(s)
                </p>
                <p className="mt-2 text-sm text-[#6B7280]">{drv.description}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </PortalLayout>
  );
}
