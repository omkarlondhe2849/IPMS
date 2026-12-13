import React, { useState, useEffect } from 'react';
import { Building2 } from 'lucide-react';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Button } from '../../components/ui/Button';
import { useIPMS } from '../../context/IPMSContext';

export function RecruiterCompanyProfile() {
  const { activeCompany, updateCompanyProfile } = useIPMS();

  const [form, setForm] = useState({ ...activeCompany });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setForm({ ...activeCompany });
    setErrors({});
  }, [activeCompany]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.name?.trim()) nextErrors.name = 'Company name is required.';
    if (!form.contactName?.trim()) nextErrors.contactName = 'HR contact name is required.';
    if (!form.contactEmail?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactEmail)) {
      nextErrors.contactEmail = 'Valid HR contact email is required.';
    }
    if (!form.location?.trim()) nextErrors.location = 'Office location is required.';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    updateCompanyProfile(activeCompany.id, {
      name: form.name.trim(),
      industry: form.industry.trim(),
      type: form.type,
      location: form.location.trim(),
      website: form.website.trim(),
      contactName: form.contactName.trim(),
      contactEmail: form.contactEmail.trim(),
      contactPhone: form.contactPhone.trim(),
      description: form.description.trim(),
    });
  };

  return (
    <PortalLayout role="Recruiter" title="Company Profile">
      <div className="max-w-3xl space-y-6">
        <div className="bg-white rounded-2xl border border-[#E7EAF0] p-5 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#EEF4FF] text-[#002068] flex items-center justify-center">
              <Building2 className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#002068]">{activeCompany.name}</h2>
              <p className="text-xs text-[#64748B]">
                {activeCompany.reviewComment || 'Company account details'}
              </p>
            </div>
          </div>
          <StatusBadge status={activeCompany.status} />
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-white rounded-2xl border border-[#E7EAF0] p-6 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] space-y-4"
        >
          <h3 className="text-xl font-bold text-[#002068]">Organization Details</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="cmp-name" className="block text-sm font-semibold text-[#374151] mb-1">
                Company Name
              </label>
              <input
                id="cmp-name"
                type="text"
                value={form.name || ''}
                onChange={(e) => {
                  setForm((p) => ({ ...p, name: e.target.value }));
                  if (errors.name) setErrors((p) => ({ ...p, name: '' }));
                }}
                className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
              />
              {errors.name && (
                <p className="mt-1 text-xs font-medium text-[#DC2626]">{errors.name}</p>
              )}
            </div>

            <div>
              <label htmlFor="cmp-type" className="block text-sm font-semibold text-[#374151] mb-1">
                Primary Hiring Track
              </label>
              <select
                id="cmp-type"
                value={form.type || 'Placement'}
                onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
                className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
              >
                <option value="Placement">Placement</option>
                <option value="Internship">Internship</option>
              </select>
            </div>

            <div>
              <label htmlFor="cmp-industry" className="block text-sm font-semibold text-[#374151] mb-1">
                Industry
              </label>
              <input
                id="cmp-industry"
                type="text"
                value={form.industry || ''}
                onChange={(e) => setForm((p) => ({ ...p, industry: e.target.value }))}
                className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
              />
            </div>

            <div>
              <label htmlFor="cmp-location" className="block text-sm font-semibold text-[#374151] mb-1">
                Locations
              </label>
              <input
                id="cmp-location"
                type="text"
                value={form.location || ''}
                onChange={(e) => {
                  setForm((p) => ({ ...p, location: e.target.value }));
                  if (errors.location) setErrors((p) => ({ ...p, location: '' }));
                }}
                className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
              />
              {errors.location && (
                <p className="mt-1 text-xs font-medium text-[#DC2626]">{errors.location}</p>
              )}
            </div>

            <div>
              <label htmlFor="cmp-website" className="block text-sm font-semibold text-[#374151] mb-1">
                Website
              </label>
              <input
                id="cmp-website"
                type="url"
                value={form.website || ''}
                onChange={(e) => setForm((p) => ({ ...p, website: e.target.value }))}
                className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
              />
            </div>

            <div>
              <label htmlFor="cmp-cname" className="block text-sm font-semibold text-[#374151] mb-1">
                HR Contact Name
              </label>
              <input
                id="cmp-cname"
                type="text"
                value={form.contactName || ''}
                onChange={(e) => {
                  setForm((p) => ({ ...p, contactName: e.target.value }));
                  if (errors.contactName) setErrors((p) => ({ ...p, contactName: '' }));
                }}
                className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
              />
              {errors.contactName && (
                <p className="mt-1 text-xs font-medium text-[#DC2626]">{errors.contactName}</p>
              )}
            </div>

            <div>
              <label htmlFor="cmp-cemail" className="block text-sm font-semibold text-[#374151] mb-1">
                HR Contact Email
              </label>
              <input
                id="cmp-cemail"
                type="email"
                value={form.contactEmail || ''}
                onChange={(e) => {
                  setForm((p) => ({ ...p, contactEmail: e.target.value }));
                  if (errors.contactEmail) setErrors((p) => ({ ...p, contactEmail: '' }));
                }}
                className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
              />
              {errors.contactEmail && (
                <p className="mt-1 text-xs font-medium text-[#DC2626]">{errors.contactEmail}</p>
              )}
            </div>

            <div>
              <label htmlFor="cmp-cphone" className="block text-sm font-semibold text-[#374151] mb-1">
                HR Phone
              </label>
              <input
                id="cmp-cphone"
                type="text"
                value={form.contactPhone || ''}
                onChange={(e) => setForm((p) => ({ ...p, contactPhone: e.target.value }))}
                className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="cmp-desc" className="block text-sm font-semibold text-[#374151] mb-1">
              About Company
            </label>
            <textarea
              id="cmp-desc"
              rows={3}
              value={form.description || ''}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
            />
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" variant="primary" size="sm">
              Save Company Profile
            </Button>
          </div>
        </form>
      </div>
    </PortalLayout>
  );
}
