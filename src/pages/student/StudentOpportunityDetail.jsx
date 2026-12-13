import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, XCircle, MapPin, Calendar, Award } from 'lucide-react';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Button } from '../../components/ui/Button';
import { useIPMS } from '../../context/IPMSContext';
import { evaluateEligibility, formatDeadlineCountdown } from '../../utils/eligibility';

export function StudentOpportunityDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { activeStudent, openings, companies, applications, settings } = useIPMS();

  const opening = openings.find((o) => o.id === id);
  const company = companies.find((c) => c.id === opening?.companyId);

  if (!opening || opening.approvalStatus !== 'Approved') {
    return (
      <PortalLayout role="Student" title="Opportunity Detail">
        <div className="bg-white rounded-2xl border border-[#E7EAF0] p-8 text-center">
          <h2 className="text-xl font-bold text-[#002068]">Opening not available</h2>
          <p className="mt-1 text-sm text-[#6B7280]">
            This opening either does not exist or is awaiting TPO approval.
          </p>
          <div className="mt-5">
            <Link
              to="/student/opportunities"
              className="bg-[#1a3c6e] text-white px-4 py-2 rounded text-sm font-medium inline-flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Opportunities
            </Link>
          </div>
        </div>
      </PortalLayout>
    );
  }

  const { eligible, checks } = evaluateEligibility(activeStudent, opening);
  const existingApp = applications.find(
    (a) =>
      a.studentId === activeStudent.id &&
      a.openingId === opening.id &&
      a.status !== 'Withdrawn'
  );
  const verificationBlocked =
    settings.policies?.requireVerificationToApply && activeStudent.status !== 'Verified';
  const canApply = eligible && !existingApp && !verificationBlocked;

  return (
    <PortalLayout role="Student" title="Opportunity Detail">
      <div className="space-y-6">
        <div>
          <Link
            to="/student/opportunities"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0037b3] hover:text-[#002c84] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037b3] rounded"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Opportunities
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Job Description */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E7EAF0] p-6 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] space-y-5">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold uppercase tracking-wide text-[#64748B]">
                    {company?.name}
                  </span>
                  <span className="rounded-full bg-[#EEF4FF] text-[#002068] px-2.5 py-0.5 text-xs font-semibold">
                    {opening.type}
                  </span>
                </div>
                <h2 className="mt-1.5 text-2xl md:text-3xl font-bold text-[#002068]">
                  {opening.title}
                </h2>
              </div>
              <StatusBadge status={eligible ? 'Eligible' : 'Not Eligible'} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-[#F8F9FF] rounded-xl border border-[#E7EAF0] p-3.5">
                <p className="text-[11px] font-semibold uppercase text-[#64748B] flex items-center gap-1">
                  <Award className="w-3.5 h-3.5" aria-hidden="true" /> Package
                </p>
                <p className="mt-1 text-base font-bold text-[#002068]">{opening.packageLabel}</p>
              </div>
              <div className="bg-[#F8F9FF] rounded-xl border border-[#E7EAF0] p-3.5">
                <p className="text-[11px] font-semibold uppercase text-[#64748B] flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" aria-hidden="true" /> Location
                </p>
                <p className="mt-1 text-base font-bold text-[#002068]">{opening.location}</p>
              </div>
              <div className="bg-[#FFF7ED] rounded-xl border border-[#E7EAF0] p-3.5">
                <p className="text-[11px] font-semibold uppercase text-[#EA580C] flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" aria-hidden="true" /> Deadline
                </p>
                <p className="mt-1 text-base font-bold text-[#92400E]">
                  {formatDeadlineCountdown(opening.deadline)}
                </p>
                <p className="text-[11px] text-[#64748B]">{opening.deadline}</p>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-bold text-[#002068]">Role Overview</h3>
              <p className="mt-2 text-sm text-[#6B7280] leading-relaxed">
                {opening.description}
              </p>
            </div>

            {opening.responsibilities && opening.responsibilities.length > 0 && (
              <div>
                <h3 className="text-xl font-bold text-[#002068]">Key Responsibilities</h3>
                <ul className="mt-2 space-y-2 list-disc list-inside text-sm text-[#374151]">
                  {opening.responsibilities.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
            )}

            {company && (
              <div className="pt-4 border-t border-[#E7EAF0]">
                <h3 className="text-sm font-bold uppercase tracking-wide text-[#64748B]">
                  About {company.name}
                </h3>
                <p className="mt-1 text-sm text-[#6B7280]">{company.description}</p>
              </div>
            )}
          </div>

          {/* Eligibility Checklist & Apply Card */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white rounded-2xl border border-[#E7EAF0] p-6 shadow-[0px_2px_12px_rgba(0,0,0,0.04)]">
              <h3 className="text-xl font-bold text-[#002068]">
                Eligibility Checklist
              </h3>
              <p className="mt-1 text-sm text-[#6B7280]">
                Evaluated automatically against {activeStudent.name}&apos;s profile ({activeStudent.branch}, CGPA {activeStudent.cgpa}).
              </p>

              <ul className="mt-4 space-y-3">
                {checks.map((rule) => (
                  <li
                    key={rule.key}
                    className={`rounded-xl border p-3.5 flex items-start gap-3 ${
                      rule.passed
                        ? 'bg-[#ECFDF3] border-[#DCFCE7]'
                        : 'bg-[#FEE2E2] border-[#FECACA]'
                    }`}
                  >
                    {rule.passed ? (
                      <CheckCircle2
                        className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    ) : (
                      <XCircle
                        className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    )}
                    <div>
                      <p
                        className={`text-sm font-bold ${
                          rule.passed ? 'text-[#15803D]' : 'text-[#DC2626]'
                        }`}
                      >
                        {rule.passed ? '✓' : '✗'} {rule.label}
                      </p>
                      <p className="text-xs text-[#374151] mt-0.5">{rule.reason}</p>
                    </div>
                  </li>
                ))}
              </ul>

              {existingApp && (
                <div className="mt-4 p-3.5 rounded-xl bg-[#EEF4FF] border border-[#C4C5D5] flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-[#002068]">
                      You already applied on {existingApp.appliedAt}
                    </p>
                  </div>
                  <StatusBadge status={existingApp.status} />
                </div>
              )}

              {verificationBlocked && (
                <div className="mt-4 p-3.5 rounded-xl bg-[#FFFBF0] border border-[#EA580C] text-xs font-semibold text-[#92400E]">
                  Your profile must be verified by the TPO before applying under current placement policy.
                </div>
              )}

              <div className="mt-6 space-y-2">
                <Button
                  type="button"
                  variant="primary"
                  className="w-full"
                  disabled={!canApply}
                  onClick={() => navigate(`/student/opportunities/${opening.id}/apply`)}
                >
                  {existingApp
                    ? 'Already Applied'
                    : !eligible
                    ? 'Ineligible — Cannot Apply'
                    : 'Proceed to Apply'}
                </Button>
                {!eligible && (
                  <p className="text-xs text-center text-[#DC2626] font-medium">
                    Apply is disabled because one or more eligibility rules failed.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}
