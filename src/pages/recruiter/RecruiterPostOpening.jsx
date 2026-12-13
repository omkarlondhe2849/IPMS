import React, { useState } from 'react';
import { CheckCircle2, ArrowRight, ArrowLeft, Edit3 } from 'lucide-react';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Button } from '../../components/ui/Button';
import { useIPMS } from '../../context/IPMSContext';

const STEPS = ['Role & Details', 'Eligibility Criteria', 'Review'];

const EMPTY_FORM = {
  id: null,
  title: '',
  type: 'Placement',
  packageLabel: '',
  location: '',
  deadline: '2026-12-30',
  description: '',
  responsibilitiesText: '',
  minCgpa: 7.0,
  maxBacklogs: 0,
  allowedBranches: ['COMP', 'IT'],
  graduationYear: 2026,
};

export function RecruiterPostOpening() {
  const { activeCompany, openings, settings, saveOpening } = useIPMS();

  const [step, setStep] = useState(0);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  const companyOpenings = openings.filter((o) => o.companyId === activeCompany.id);

  const validateStep1 = () => {
    const nextErrors = {};
    if (!form.title.trim()) nextErrors.title = 'Job title is required.';
    if (!form.packageLabel.trim()) nextErrors.packageLabel = 'Package or stipend is required.';
    if (!form.location.trim()) nextErrors.location = 'Location is required.';
    if (!form.deadline) nextErrors.deadline = 'Application deadline is required.';
    if (!form.description.trim()) nextErrors.description = 'Role description is required.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const validateStep2 = () => {
    const nextErrors = {};
    if (form.minCgpa === '' || Number(form.minCgpa) < 0 || Number(form.minCgpa) > 10) {
      nextErrors.minCgpa = 'Minimum CGPA must be between 0 and 10.';
    }
    if (form.maxBacklogs === '' || Number(form.maxBacklogs) < 0) {
      nextErrors.maxBacklogs = 'Maximum backlogs cannot be negative.';
    }
    if (form.allowedBranches.length === 0) {
      nextErrors.allowedBranches = 'Select at least one eligible branch.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleNext = () => {
    if (step === 0 && !validateStep1()) return;
    if (step === 1 && !validateStep2()) return;
    setStep((s) => Math.min(2, s + 1));
  };

  const toggleBranch = (branch) => {
    setForm((p) => {
      const exists = p.allowedBranches.includes(branch);
      const next = exists
        ? p.allowedBranches.filter((b) => b !== branch)
        : [...p.allowedBranches, branch];
      return { ...p, allowedBranches: next };
    });
    if (errors.allowedBranches) setErrors((p) => ({ ...p, allowedBranches: '' }));
  };

  const handleSave = (submitForApproval) => {
    if (!validateStep1() || !validateStep2()) {
      setStep(!validateStep1() ? 0 : 1);
      return;
    }

    const numericMatch = String(form.packageLabel).match(/[\d.]+/);
    const payload = {
      id: form.id,
      companyId: activeCompany.id,
      title: form.title.trim(),
      type: form.type,
      packageLabel: form.packageLabel.trim(),
      packageNumericLpa: numericMatch ? Number(numericMatch[0]) : 6.0,
      location: form.location.trim(),
      deadline: form.deadline,
      description: form.description.trim(),
      responsibilities: form.responsibilitiesText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      eligibility: {
        minCgpa: Number(form.minCgpa),
        maxBacklogs: Number(form.maxBacklogs),
        allowedBranches: form.allowedBranches,
        graduationYear: Number(form.graduationYear),
      },
    };

    saveOpening(payload, submitForApproval);
    setForm(EMPTY_FORM);
    setStep(0);
    setErrors({});
  };

  const loadIntoForm = (op) => {
    setForm({
      id: op.id,
      title: op.title,
      type: op.type,
      packageLabel: op.packageLabel,
      location: op.location,
      deadline: op.deadline,
      description: op.description,
      responsibilitiesText: (op.responsibilities || []).join('\n'),
      minCgpa: op.eligibility.minCgpa,
      maxBacklogs: op.eligibility.maxBacklogs,
      allowedBranches: op.eligibility.allowedBranches,
      graduationYear: op.eligibility.graduationYear,
    });
    setStep(0);
    setErrors({});
  };

  return (
    <PortalLayout role="Recruiter" title="Post Opening">
      <div className="space-y-6">
        {/* 3-Step Form Card */}
        <section className="bg-white rounded-2xl border border-[#E7EAF0] p-6 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-[#002068]">
                {form.id ? `Editing Draft (${form.id})` : 'Create New Job / Internship Opening'}
              </h2>
              <p className="text-sm text-[#6B7280]">
                Posting on behalf of <strong className="text-[#002068]">{activeCompany.name}</strong>
              </p>
            </div>
            {form.id && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setForm(EMPTY_FORM);
                  setStep(0);
                }}
              >
                New Blank Opening
              </Button>
            )}
          </div>

          {/* Stepper */}
          <ol className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {STEPS.map((label, idx) => {
              const active = step === idx;
              const completed = step > idx;
              return (
                <li
                  key={label}
                  className={`rounded-xl border p-3 flex items-center gap-3 ${
                    active
                      ? 'border-[#0037b3] bg-[#EEF4FF]'
                      : completed
                      ? 'border-[#DCFCE7] bg-[#ECFDF3]'
                      : 'border-[#E7EAF0] bg-[#F8F9FF]'
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                      active
                        ? 'bg-[#0037b3] text-white'
                        : completed
                        ? 'bg-[#15803D] text-white'
                        : 'bg-white border border-[#C4C5D5] text-[#64748B]'
                    }`}
                  >
                    {completed ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                  </span>
                  <span className="text-sm font-bold text-[#002068]">{label}</span>
                </li>
              );
            })}
          </ol>

          {/* Step 1: Role & Details */}
          {step === 0 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="op-title" className="block text-sm font-semibold text-[#374151] mb-1">
                    Role Title
                  </label>
                  <input
                    id="op-title"
                    type="text"
                    value={form.title}
                    onChange={(e) => {
                      setForm((p) => ({ ...p, title: e.target.value }));
                      if (errors.title) setErrors((p) => ({ ...p, title: '' }));
                    }}
                    placeholder="e.g. Associate Software Engineer"
                    className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                  />
                  {errors.title && (
                    <p className="mt-1 text-xs font-medium text-[#DC2626]">{errors.title}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="op-type" className="block text-sm font-semibold text-[#374151] mb-1">
                    Opportunity Type
                  </label>
                  <select
                    id="op-type"
                    value={form.type}
                    onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
                    className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                  >
                    <option value="Placement">Placement</option>
                    <option value="Internship">Internship</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="op-pkg" className="block text-sm font-semibold text-[#374151] mb-1">
                    Package / Stipend
                  </label>
                  <input
                    id="op-pkg"
                    type="text"
                    value={form.packageLabel}
                    onChange={(e) => {
                      setForm((p) => ({ ...p, packageLabel: e.target.value }));
                      if (errors.packageLabel) setErrors((p) => ({ ...p, packageLabel: '' }));
                    }}
                    placeholder="e.g. 8.5 LPA or ₹35,000 / month"
                    className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                  />
                  {errors.packageLabel && (
                    <p className="mt-1 text-xs font-medium text-[#DC2626]">
                      {errors.packageLabel}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="op-loc" className="block text-sm font-semibold text-[#374151] mb-1">
                    Location
                  </label>
                  <input
                    id="op-loc"
                    type="text"
                    value={form.location}
                    onChange={(e) => {
                      setForm((p) => ({ ...p, location: e.target.value }));
                      if (errors.location) setErrors((p) => ({ ...p, location: '' }));
                    }}
                    placeholder="e.g. Pune / Hybrid"
                    className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                  />
                  {errors.location && (
                    <p className="mt-1 text-xs font-medium text-[#DC2626]">{errors.location}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="op-deadline" className="block text-sm font-semibold text-[#374151] mb-1">
                    Application Deadline
                  </label>
                  <input
                    id="op-deadline"
                    type="date"
                    value={form.deadline}
                    onChange={(e) => setForm((p) => ({ ...p, deadline: e.target.value }))}
                    className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="op-desc" className="block text-sm font-semibold text-[#374151] mb-1">
                  Job Description
                </label>
                <textarea
                  id="op-desc"
                  rows={3}
                  value={form.description}
                  onChange={(e) => {
                    setForm((p) => ({ ...p, description: e.target.value }));
                    if (errors.description) setErrors((p) => ({ ...p, description: '' }));
                  }}
                  placeholder="Describe role scope, tech stack, and growth path..."
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                />
                {errors.description && (
                  <p className="mt-1 text-xs font-medium text-[#DC2626]">{errors.description}</p>
                )}
              </div>

              <div>
                <label htmlFor="op-resp" className="block text-sm font-semibold text-[#374151] mb-1">
                  Key Responsibilities (one per line)
                </label>
                <textarea
                  id="op-resp"
                  rows={3}
                  value={form.responsibilitiesText}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, responsibilitiesText: e.target.value }))
                  }
                  placeholder="Build REST APIs&#10;Write unit and integration tests"
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                />
              </div>
            </div>
          )}

          {/* Step 2: Eligibility Criteria */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="op-cgpa" className="block text-sm font-semibold text-[#374151] mb-1">
                    Minimum CGPA
                  </label>
                  <input
                    id="op-cgpa"
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    value={form.minCgpa}
                    onChange={(e) => {
                      setForm((p) => ({ ...p, minCgpa: e.target.value }));
                      if (errors.minCgpa) setErrors((p) => ({ ...p, minCgpa: '' }));
                    }}
                    className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                  />
                  {errors.minCgpa && (
                    <p className="mt-1 text-xs font-medium text-[#DC2626]">{errors.minCgpa}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="op-backlogs" className="block text-sm font-semibold text-[#374151] mb-1">
                    Max Active Backlogs
                  </label>
                  <input
                    id="op-backlogs"
                    type="number"
                    min="0"
                    value={form.maxBacklogs}
                    onChange={(e) => {
                      setForm((p) => ({ ...p, maxBacklogs: e.target.value }));
                      if (errors.maxBacklogs) setErrors((p) => ({ ...p, maxBacklogs: '' }));
                    }}
                    className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                  />
                  {errors.maxBacklogs && (
                    <p className="mt-1 text-xs font-medium text-[#DC2626]">{errors.maxBacklogs}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="op-grad" className="block text-sm font-semibold text-[#374151] mb-1">
                    Graduation Year
                  </label>
                  <select
                    id="op-grad"
                    value={form.graduationYear}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, graduationYear: Number(e.target.value) }))
                    }
                    className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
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
                <p className="text-sm font-semibold text-[#374151] mb-2">
                  Allowed Branches
                </p>
                <div className="flex flex-wrap gap-3">
                  {settings.branches.map((branch) => (
                    <label
                      key={branch}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#E7EAF0] bg-[#F8F9FF] text-sm font-bold text-[#002068] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={form.allowedBranches.includes(branch)}
                        onChange={() => toggleBranch(branch)}
                        className="w-4 h-4 text-[#0037b3] rounded"
                      />
                      <span>{branch}</span>
                    </label>
                  ))}
                </div>
                {errors.allowedBranches && (
                  <p className="mt-1 text-xs font-medium text-[#DC2626]">
                    {errors.allowedBranches}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Step 3: Review */}
          {step === 2 && (
            <div className="bg-[#F8F9FF] rounded-xl border border-[#E7EAF0] p-5 space-y-3 text-sm">
              <div className="flex items-start justify-between gap-2 flex-wrap">
                <div>
                  <p className="text-xs font-bold uppercase text-[#64748B]">
                    {activeCompany.name} • {form.type}
                  </p>
                  <h3 className="text-xl font-bold text-[#002068]">{form.title}</h3>
                </div>
                <span className="font-bold text-[#0037b3]">{form.packageLabel}</span>
              </div>
              <p className="text-[#6B7280]">{form.description}</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-[#E7EAF0] text-xs font-semibold text-[#374151]">
                <span>Min CGPA: {form.minCgpa}</span>
                <span>Max Backlogs: {form.maxBacklogs}</span>
                <span>Branches: {form.allowedBranches.join(', ')}</span>
                <span>Batch: {form.graduationYear} • Due {form.deadline}</span>
              </div>
            </div>
          )}

          {/* Navigation & Actions */}
          <div className="pt-4 border-t border-[#E7EAF0] flex flex-wrap items-center justify-between gap-3">
            <div>
              {step > 0 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setStep((s) => Math.max(0, s - 1))}
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  Previous
                </Button>
              )}
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleSave(false)}
              >
                Save Draft
              </Button>
              {step < 2 ? (
                <Button type="button" variant="primary" size="sm" onClick={handleNext}>
                  Next Step
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => handleSave(true)}
                >
                  Submit for TPO Approval
                </Button>
              )}
            </div>
          </div>
        </section>

        {/* Company's Existing Openings */}
        <section className="bg-white rounded-2xl border border-[#E7EAF0] p-6 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] space-y-4">
          <h3 className="text-xl font-bold text-[#002068]">
            Manage {activeCompany.name} Openings ({companyOpenings.length})
          </h3>
          <div className="space-y-3">
            {companyOpenings.map((op) => (
              <div
                key={op.id}
                className="rounded-xl border border-[#E7EAF0] bg-[#F8F9FF] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-bold text-[#002068]">{op.title}</p>
                    <StatusBadge status={op.approvalStatus} />
                  </div>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    {op.type} • {op.packageLabel} • Deadline {op.deadline}
                  </p>
                  {op.tpoComment && (
                    <p className="text-xs text-[#374151] mt-1">
                      <strong>TPO Note:</strong> {op.tpoComment}
                    </p>
                  )}
                </div>
                {op.approvalStatus === 'Draft' && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => loadIntoForm(op)}
                  >
                    <Edit3 className="w-4 h-4" aria-hidden="true" />
                    Resume Draft
                  </Button>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </PortalLayout>
  );
}
