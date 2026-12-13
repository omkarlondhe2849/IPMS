import React, { useState } from 'react';
import { CalendarDays, Plus } from 'lucide-react';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Button } from '../../components/ui/Button';
import {
  DataStateWrapper,
  ListStateToolbar,
  useListState,
} from '../../components/ui/DataStateWrapper';
import { useIPMS } from '../../context/IPMSContext';

export function TPODrives() {
  const { drives, openings, companies, settings, createDrive, toggleDriveOpening } =
    useIPMS();
  const { loading, error, reload, triggerError } = useListState(true);

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: '',
    academicYear: settings.activeAcademicYear || 2026,
    startDate: '2026-12-20',
    endDate: '2027-01-30',
    coordinator: 'Dr. Kavita Kulkarni (TPO)',
    description: '',
    openingIds: [],
  });
  const [errors, setErrors] = useState({});

  const approvedOpenings = openings.filter((o) => o.approvalStatus === 'Approved');

  const handleToggleFormOpening = (id) => {
    setForm((p) => ({
      ...p,
      openingIds: p.openingIds.includes(id)
        ? p.openingIds.filter((x) => x !== id)
        : [...p.openingIds, id],
    }));
  };

  const handleCreate = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Drive title is required.';
    if (!form.startDate) nextErrors.startDate = 'Start date is required.';
    if (!form.endDate) nextErrors.endDate = 'End date is required.';
    if (form.startDate && form.endDate && form.endDate < form.startDate) {
      nextErrors.endDate = 'End date must be on or after start date.';
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    createDrive(form);
    setForm({
      name: '',
      academicYear: settings.activeAcademicYear || 2026,
      startDate: '2026-12-20',
      endDate: '2027-01-30',
      coordinator: 'Dr. Kavita Kulkarni (TPO)',
      description: '',
      openingIds: [],
    });
    setShowForm(false);
  };

  return (
    <PortalLayout role="TPO" title="Placement Drives">
      <div className="space-y-6">
        <div className="bg-white rounded-2xl border border-[#E7EAF0] p-5 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#002068]">
              Campus Placement Drives ({drives.length})
            </h2>
            <p className="text-sm text-[#6B7280]">
              Organize drives and link multiple approved job openings under each schedule.
            </p>
          </div>
          <ListStateToolbar
            onRefresh={reload}
            onSimulateError={() => triggerError()}
            hasError={Boolean(error)}
            extra={
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => setShowForm((s) => !s)}
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                {showForm ? 'Close Form' : 'Create Drive'}
              </Button>
            }
          />
        </div>

        {showForm && (
          <form
            onSubmit={handleCreate}
            noValidate
            className="bg-white rounded-2xl border border-[#E7EAF0] p-6 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] space-y-4"
          >
            <h3 className="text-xl font-bold text-[#002068]">New Placement Drive</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="drv-name" className="block text-sm font-semibold text-[#374151] mb-1">
                  Drive Name
                </label>
                <input
                  id="drv-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => {
                    setForm((p) => ({ ...p, name: e.target.value }));
                    if (errors.name) setErrors((p) => ({ ...p, name: '' }));
                  }}
                  placeholder="e.g. Spring Core Engineering Drive 2027"
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                />
                {errors.name && (
                  <p className="mt-1 text-xs font-medium text-[#DC2626]">{errors.name}</p>
                )}
              </div>

              <div>
                <label htmlFor="drv-year" className="block text-sm font-semibold text-[#374151] mb-1">
                  Academic Year
                </label>
                <select
                  id="drv-year"
                  value={form.academicYear}
                  onChange={(e) => setForm((p) => ({ ...p, academicYear: Number(e.target.value) }))}
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                >
                  {settings.academicYears.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="drv-start" className="block text-sm font-semibold text-[#374151] mb-1">
                  Start Date
                </label>
                <input
                  id="drv-start"
                  type="date"
                  value={form.startDate}
                  onChange={(e) => setForm((p) => ({ ...p, startDate: e.target.value }))}
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                />
              </div>

              <div>
                <label htmlFor="drv-end" className="block text-sm font-semibold text-[#374151] mb-1">
                  End Date
                </label>
                <input
                  id="drv-end"
                  type="date"
                  value={form.endDate}
                  onChange={(e) => {
                    setForm((p) => ({ ...p, endDate: e.target.value }));
                    if (errors.endDate) setErrors((p) => ({ ...p, endDate: '' }));
                  }}
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                />
                {errors.endDate && (
                  <p className="mt-1 text-xs font-medium text-[#DC2626]">{errors.endDate}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="drv-desc" className="block text-sm font-semibold text-[#374151] mb-1">
                Description
              </label>
              <textarea
                id="drv-desc"
                rows={2}
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                placeholder="Scope, participating departments, or venue instructions..."
                className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
              />
            </div>

            <div>
              <p className="text-sm font-semibold text-[#374151] mb-2">
                Link Approved Openings
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {approvedOpenings.map((op) => {
                  const cmp = companies.find((c) => c.id === op.companyId);
                  return (
                    <label
                      key={op.id}
                      className="flex items-center gap-2.5 p-2.5 rounded-lg border border-[#E7EAF0] bg-[#F8F9FF] text-xs font-semibold text-[#002068] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={form.openingIds.includes(op.id)}
                        onChange={() => handleToggleFormOpening(op.id)}
                        className="w-4 h-4 text-[#0037b3] rounded"
                      />
                      <span>
                        {op.title} ({cmp?.name})
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Save Drive
              </Button>
            </div>
          </form>
        )}

        <DataStateWrapper
          loading={loading}
          error={error}
          onRetry={reload}
          isEmpty={drives.length === 0}
          emptyIcon={CalendarDays}
          emptyTitle="No placement drives created"
          emptyDescription="Create a placement drive to group and coordinate campus openings."
        >
          <div className="space-y-5">
            {drives.map((drv) => (
              <article
                key={drv.id}
                className="bg-white rounded-2xl border border-[#E7EAF0] p-6 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] space-y-4"
              >
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-xl font-bold text-[#002068]">{drv.name}</h3>
                      <StatusBadge status={drv.status} />
                    </div>
                    <p className="text-xs font-semibold text-[#64748B] mt-0.5">
                      Batch {drv.academicYear} • {drv.startDate} to {drv.endDate} • Coordinator: {drv.coordinator}
                    </p>
                  </div>
                  <span className="bg-[#EEF4FF] text-[#002068] rounded-full px-3 py-1 text-xs font-semibold">
                    {drv.openingIds.length} Linked Opening(s)
                  </span>
                </div>

                {drv.description && <p className="text-sm text-[#6B7280]">{drv.description}</p>}

                <div className="pt-3 border-t border-[#E7EAF0]">
                  <p className="text-xs font-bold uppercase text-[#64748B] mb-2.5">
                    Link / Unlink Approved Openings
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {approvedOpenings.map((op) => {
                      const cmp = companies.find((c) => c.id === op.companyId);
                      const linked = drv.openingIds.includes(op.id);
                      return (
                        <button
                          key={op.id}
                          type="button"
                          onClick={() => toggleDriveOpening(drv.id, op.id)}
                          className={`p-3 rounded-xl border text-left motion-safe:transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037b3] ${
                            linked
                              ? 'border-[#0037b3] bg-[#EEF4FF]'
                              : 'border-[#E7EAF0] bg-white hover:bg-[#F8F9FF]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#002068] truncate">
                              {op.title}
                            </span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                linked
                                  ? 'bg-[#DCFCE7] text-[#15803D]'
                                  : 'bg-[#F8F9FF] text-[#64748B]'
                              }`}
                            >
                              {linked ? 'Linked' : 'Link'}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#64748B] mt-0.5">
                            {cmp?.name} • {op.packageLabel}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </DataStateWrapper>
      </div>
    </PortalLayout>
  );
}
