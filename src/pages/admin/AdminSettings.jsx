import React, { useState, useEffect } from 'react';
import { Plus, X } from 'lucide-react';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { Button } from '../../components/ui/Button';
import { useIPMS } from '../../context/IPMSContext';

export function AdminSettings() {
  const { settings, updateSettings, addToast } = useIPMS();

  const [form, setForm] = useState(settings);
  const [newBranch, setNewBranch] = useState('');
  const [newYear, setNewYear] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleAddBranch = () => {
    const code = newBranch.trim().toUpperCase();
    if (!code) return;
    if (form.branches.includes(code)) {
      addToast(`Branch ${code} already exists.`, 'info');
      return;
    }
    setForm((p) => ({ ...p, branches: [...p.branches, code] }));
    setNewBranch('');
  };

  const handleRemoveBranch = (branch) => {
    if (form.branches.length <= 1) {
      addToast('At least one engineering branch must remain configured.', 'error');
      return;
    }
    setForm((p) => ({
      ...p,
      branches: p.branches.filter((b) => b !== branch),
    }));
  };

  const handleAddYear = () => {
    const yr = Number(newYear);
    if (!yr || yr < 2020 || yr > 2035) {
      addToast('Enter a valid graduation year (2020–2035).', 'error');
      return;
    }
    if (form.academicYears.includes(yr)) {
      addToast(`Academic year ${yr} already exists.`, 'info');
      return;
    }
    setForm((p) => ({
      ...p,
      academicYears: [...p.academicYears, yr].sort((a, b) => a - b),
    }));
    setNewYear('');
  };

  const handleSave = (e) => {
    e.preventDefault();
    const errs = {};
    if (Number(form.policies.maxActiveOffersPerStudent) < 1) {
      errs.maxOffers = 'Maximum active offers must be at least 1.';
    }
    if (Number(form.policies.dreamOfferThresholdLpa) <= 0) {
      errs.dreamOffer = 'Dream offer threshold must be positive.';
    }
    if (Number(form.policies.maxResumeSizeMb) < 1) {
      errs.resumeSize = 'Resume size limit must be at least 1 MB.';
    }
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});
    updateSettings(form);
  };

  return (
    <PortalLayout role="Admin" title="System Settings">
      <form onSubmit={handleSave} noValidate className="max-w-4xl space-y-6">
        {/* Branches & Academic Years */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section className="bg-white rounded-2xl border border-[#E7EAF0] p-6 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] space-y-4">
            <h2 className="text-xl font-bold text-[#002068]">Engineering Branches</h2>
            <p className="text-sm text-[#6B7280]">
              Branches available across registration, student profiles, and eligibility filters.
            </p>
            <div className="flex flex-wrap gap-2">
              {form.branches.map((b) => (
                <span
                  key={b}
                  className="inline-flex items-center gap-1.5 bg-[#EEF4FF] text-[#002068] rounded-full px-3 py-1 text-xs font-bold"
                >
                  <span>{b}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveBranch(b)}
                    aria-label={`Remove branch ${b}`}
                    className="hover:text-[#DC2626] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037b3] rounded-full"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                aria-label="New branch code"
                value={newBranch}
                onChange={(e) => setNewBranch(e.target.value)}
                placeholder="e.g. AIDS"
                className="flex-1 rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
              />
              <Button type="button" variant="outline" size="sm" onClick={handleAddBranch}>
                <Plus className="w-4 h-4" aria-hidden="true" />
                Add
              </Button>
            </div>
          </section>

          <section className="bg-white rounded-2xl border border-[#E7EAF0] p-6 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] space-y-4">
            <h2 className="text-xl font-bold text-[#002068]">Academic Years</h2>
            <p className="text-sm text-[#6B7280]">
              Manage graduation batches and select the active placement cycle year.
            </p>
            <div className="flex flex-wrap gap-2">
              {form.academicYears.map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, activeAcademicYear: yr }))}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border motion-safe:transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037b3] ${
                    form.activeAcademicYear === yr
                      ? 'bg-[#002068] text-white border-[#002068]'
                      : 'bg-[#F8F9FF] text-[#002068] border-[#E7EAF0]'
                  }`}
                >
                  {yr} {form.activeAcademicYear === yr ? '(Active)' : ''}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="number"
                aria-label="New academic year"
                value={newYear}
                onChange={(e) => setNewYear(e.target.value)}
                placeholder="e.g. 2028"
                className="flex-1 rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
              />
              <Button type="button" variant="outline" size="sm" onClick={handleAddYear}>
                <Plus className="w-4 h-4" aria-hidden="true" />
                Add Year
              </Button>
            </div>
          </section>
        </div>

        {/* Placement Policies */}
        <section className="bg-white rounded-2xl border border-[#E7EAF0] p-6 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] space-y-5">
          <div>
            <h2 className="text-xl font-bold text-[#002068]">Placement Policies</h2>
            <p className="text-sm text-[#6B7280]">
              Institute-wide governance rules enforced across Student and Recruiter workflows.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="pol-offers" className="block text-sm font-semibold text-[#374151] mb-1">
                Max Active Offers / Student
              </label>
              <input
                id="pol-offers"
                type="number"
                min="1"
                value={form.policies.maxActiveOffersPerStudent}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    policies: {
                      ...p.policies,
                      maxActiveOffersPerStudent: Number(e.target.value),
                    },
                  }))
                }
                className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
              />
              {errors.maxOffers && (
                <p className="mt-1 text-xs font-medium text-[#DC2626]">{errors.maxOffers}</p>
              )}
            </div>

            <div>
              <label htmlFor="pol-dream" className="block text-sm font-semibold text-[#374151] mb-1">
                Dream Offer Threshold (LPA)
              </label>
              <input
                id="pol-dream"
                type="number"
                step="0.5"
                value={form.policies.dreamOfferThresholdLpa}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    policies: {
                      ...p.policies,
                      dreamOfferThresholdLpa: Number(e.target.value),
                    },
                  }))
                }
                className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
              />
              {errors.dreamOffer && (
                <p className="mt-1 text-xs font-medium text-[#DC2626]">{errors.dreamOffer}</p>
              )}
            </div>

            <div>
              <label htmlFor="pol-res" className="block text-sm font-semibold text-[#374151] mb-1">
                Max Resume Size (MB)
              </label>
              <input
                id="pol-res"
                type="number"
                min="1"
                value={form.policies.maxResumeSizeMb}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    policies: { ...p.policies, maxResumeSizeMb: Number(e.target.value) },
                  }))
                }
                className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
              />
              {errors.resumeSize && (
                <p className="mt-1 text-xs font-medium text-[#DC2626]">{errors.resumeSize}</p>
              )}
            </div>
          </div>

          <div className="space-y-3 pt-2 border-t border-[#E7EAF0]">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={form.policies.requireVerificationToApply}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    policies: {
                      ...p.policies,
                      requireVerificationToApply: e.target.checked,
                    },
                  }))
                }
                className="w-4 h-4 rounded text-[#0037b3]"
              />
              <span className="text-sm font-medium text-[#374151]">
                Require TPO verification before a student can submit applications
              </span>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={form.policies.allowOfferDecline}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    policies: { ...p.policies, allowOfferDecline: e.target.checked },
                  }))
                }
                className="w-4 h-4 rounded text-[#0037b3]"
              />
              <span className="text-sm font-medium text-[#374151]">
                Allow students to decline pending offers in favor of dream offers
              </span>
            </label>
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" variant="primary" size="sm">
              Save All Settings
            </Button>
          </div>
        </section>
      </form>
    </PortalLayout>
  );
}
