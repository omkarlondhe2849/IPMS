import React from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Users, CalendarClock, Award, ArrowRight, PlusCircle } from 'lucide-react';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { StatCard } from '../../components/ui/StatCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { useIPMS } from '../../context/IPMSContext';

export function RecruiterDashboard() {
  const { activeCompany, openings, applications, interviews, offers, students } =
    useIPMS();

  const companyOpenings = openings.filter((o) => o.companyId === activeCompany.id);
  const openingIds = companyOpenings.map((o) => o.id);

  const activeOpenings = companyOpenings.filter(
    (o) => o.approvalStatus === 'Approved'
  );
  const companyApps = applications.filter((a) => openingIds.includes(a.openingId));
  const pendingInterviews = interviews.filter(
    (i) => openingIds.includes(i.openingId) && i.result === 'Pending'
  );
  const companyOffers = offers.filter((o) => openingIds.includes(o.openingId));

  return (
    <PortalLayout role="Recruiter" title="Recruiter Dashboard">
      <div className="space-y-6">
        {/* Company Status Banner */}
        <section className="bg-white rounded-2xl border border-[#E7EAF0] p-5 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-xl font-bold text-[#002068]">
                {activeCompany.name}
              </h2>
              <StatusBadge status={activeCompany.status} />
            </div>
            <p className="mt-1 text-sm text-[#6B7280]">
              {activeCompany.industry} • {activeCompany.location} • Contact: {activeCompany.contactName}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/recruiter/post-opening"
              className="bg-[#1a3c6e] text-white hover:bg-[#15305a] px-4 py-2 rounded text-sm font-medium shadow-xl inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037b3]"
            >
              <PlusCircle className="w-4 h-4" aria-hidden="true" />
              Post New Opening
            </Link>
          </div>
        </section>

        {/* Stat Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Active Openings"
            value={activeOpenings.length}
            icon={Briefcase}
            tint="blue"
            subtitle={`${companyOpenings.length} total posted`}
          />
          <StatCard
            label="Total Applicants"
            value={companyApps.length}
            icon={Users}
            tint="purple"
            subtitle="Across all company roles"
          />
          <StatCard
            label="Pending Interviews"
            value={pendingInterviews.length}
            icon={CalendarClock}
            tint="orange"
            subtitle="Awaiting round results"
          />
          <StatCard
            label="Offers Issued"
            value={companyOffers.length}
            icon={Award}
            tint="green"
            trend={`${companyOffers.filter((o) => o.status === 'Accepted').length} accepted`}
          />
        </section>

        {/* Openings & Recent Applicants */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-white rounded-2xl border border-[#E7EAF0] p-5 shadow-[0px_2px_12px_rgba(0,0,0,0.04)]">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xl font-bold text-[#002068]">Your Openings</h2>
              <Link
                to="/recruiter/post-opening"
                className="text-sm font-semibold text-[#0037b3] underline inline-flex items-center gap-1"
              >
                Manage <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
            <ul className="mt-4 space-y-3">
              {companyOpenings.map((op) => {
                const count = companyApps.filter((a) => a.openingId === op.id).length;
                return (
                  <li
                    key={op.id}
                    className="rounded-xl border border-[#E7EAF0] bg-[#F8F9FF] p-3.5 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-bold text-[#002068]">{op.title}</p>
                      <p className="text-xs text-[#64748B]">
                        {op.packageLabel} • {count} applicant(s)
                      </p>
                    </div>
                    <StatusBadge status={op.approvalStatus} />
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="bg-white rounded-2xl border border-[#E7EAF0] p-5 shadow-[0px_2px_12px_rgba(0,0,0,0.04)]">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xl font-bold text-[#002068]">Recent Applicants</h2>
              <Link
                to="/recruiter/applicants"
                className="text-sm font-semibold text-[#0037b3] underline inline-flex items-center gap-1"
              >
                Review All <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
            {companyApps.length === 0 ? (
              <p className="mt-4 text-sm text-[#6B7280]">No applications received yet.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {companyApps.slice(0, 5).map((app) => {
                  const stu = students.find((s) => s.id === app.studentId);
                  const op = companyOpenings.find((o) => o.id === app.openingId);
                  return (
                    <li
                      key={app.id}
                      className="rounded-xl border border-[#E7EAF0] bg-[#F8F9FF] p-3.5 flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-bold text-[#002068]">{stu?.name}</p>
                        <p className="text-xs text-[#64748B]">
                          {op?.title} • CGPA {stu?.cgpa} ({stu?.branch})
                        </p>
                      </div>
                      <StatusBadge status={app.status} />
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </PortalLayout>
  );
}
