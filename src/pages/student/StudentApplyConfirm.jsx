import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, FileText, CheckCircle2 } from 'lucide-react';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { Button } from '../../components/ui/Button';
import { useIPMS } from '../../context/IPMSContext';
import { evaluateEligibility } from '../../utils/eligibility';

export function StudentApplyConfirm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { activeStudent, openings, companies, applyToOpening } = useIPMS();

  const opening = openings.find((o) => o.id === id);
  const company = companies.find((c) => c.id === opening?.companyId);

  const defaultResume =
    activeStudent.resumes.find((r) => r.isActive) || activeStudent.resumes[0];
  const [selectedResumeId, setSelectedResumeId] = useState(defaultResume?.id || '');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!opening) {
    return (
      <PortalLayout role="Student" title="Apply Confirmation">
        <div className="bg-white rounded-2xl border border-[#E7EAF0] p-8 text-center">
          <p className="text-lg font-bold text-[#002068]">Opening not found.</p>
          <Link to="/student/opportunities" className="text-sm text-[#0037b3] underline mt-2 inline-block">
            Return to Opportunities
          </Link>
        </div>
      </PortalLayout>
    );
  }

  const { eligible } = evaluateEligibility(activeStudent, opening);

  const handleConfirm = async (e) => {
    e.preventDefault();
    if (!eligible) {
      setError('You do not meet the eligibility requirements for this opening.');
      return;
    }
    if (!selectedResumeId) {
      setError('Please select a PDF resume before confirming your application.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const created = await applyToOpening(activeStudent.id, opening.id, selectedResumeId);
      if (created) {
        navigate('/student/applications');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PortalLayout role="Student" title="Confirm Application">
      <div className="max-w-2xl mx-auto space-y-6">
        <Link
          to={`/student/opportunities/${opening.id}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0037b3] hover:text-[#002c84] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037b3] rounded"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Opportunity Detail
        </Link>

        <form
          onSubmit={handleConfirm}
          className="bg-white rounded-2xl border border-[#E7EAF0] p-6 md:p-8 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] space-y-6"
        >
          <div>
            <span className="text-xs font-bold uppercase tracking-wide text-[#64748B]">
              Application Summary
            </span>
            <h2 className="mt-1 text-2xl font-bold text-[#002068]">
              {opening.title}
            </h2>
            <p className="text-sm text-[#6B7280]">
              {company?.name} • {opening.type} • {opening.packageLabel}
            </p>
          </div>

          <div className="rounded-xl bg-[#ECFDF3] border border-[#DCFCE7] p-4 flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0" aria-hidden="true" />
            <div className="text-sm text-[#15803D]">
              <p className="font-bold">Eligibility Confirmed</p>
              <p className="text-xs">
                {activeStudent.name} ({activeStudent.branch}, CGPA {activeStudent.cgpa}, {activeStudent.backlogs} backlogs)
              </p>
            </div>
          </div>

          <div>
            <label className="block text-lg font-semibold text-[#374151] mb-2">
              Select Resume Version
            </label>
            {activeStudent.resumes.length === 0 ? (
              <div className="p-4 rounded-xl bg-[#FFFBF0] border border-[#EA580C] text-sm text-[#92400E]">
                You have no uploaded resumes.{' '}
                <Link to="/student/profile" className="font-bold underline">
                  Upload a PDF resume in Profile &amp; Resume
                </Link>{' '}
                first.
              </div>
            ) : (
              <div className="space-y-2.5">
                {activeStudent.resumes.map((res) => (
                  <label
                    key={res.id}
                    className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border cursor-pointer motion-safe:transition-colors ${
                      selectedResumeId === res.id
                        ? 'border-[#0037b3] bg-[#EEF4FF]'
                        : 'border-[#E7EAF0] bg-white hover:bg-[#F8F9FF]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <input
                        type="radio"
                        name="resumeId"
                        value={res.id}
                        checked={selectedResumeId === res.id}
                        onChange={() => {
                          setSelectedResumeId(res.id);
                          if (error) setError('');
                        }}
                        className="w-4 h-4 text-[#0037b3] focus:ring-[#0037b3]"
                      />
                      <FileText className="w-5 h-5 text-[#0037b3] shrink-0" aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#002068] truncate">
                          {res.fileName}
                        </p>
                        <p className="text-xs text-[#64748B]">
                          {res.sizeKb} KB • Uploaded {res.uploadedAt}
                        </p>
                      </div>
                    </div>
                    {res.isActive && (
                      <span className="text-xs font-semibold text-[#15803D] shrink-0">
                        Default
                      </span>
                    )}
                  </label>
                ))}
              </div>
            )}
            {error && (
              <p className="mt-2 text-xs font-medium text-[#DC2626]" role="alert">
                {error}
              </p>
            )}
          </div>

          <div className="pt-4 border-t border-[#E7EAF0] flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => navigate(`/student/opportunities/${opening.id}`)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={submitting}
              disabled={!eligible || activeStudent.resumes.length === 0}
            >
              Confirm &amp; Submit Application
            </Button>
          </div>
        </form>
      </div>
    </PortalLayout>
  );
}
