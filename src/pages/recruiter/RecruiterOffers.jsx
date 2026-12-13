import React, { useState, useMemo } from 'react';
import { Award } from 'lucide-react';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Button } from '../../components/ui/Button';
import {
  DataStateWrapper,
  ListStateToolbar,
  useListState,
} from '../../components/ui/DataStateWrapper';
import { useIPMS } from '../../context/IPMSContext';

export function RecruiterOffers() {
  const { activeCompany, openings, applications, offers, students, issueOffer } =
    useIPMS();
  const { loading, error, reload, triggerError } = useListState(true);

  const companyOpenings = useMemo(
    () => openings.filter((o) => o.companyId === activeCompany.id),
    [openings, activeCompany.id]
  );
  const openingIds = useMemo(
    () => companyOpenings.map((o) => o.id),
    [companyOpenings]
  );

  const selectedApps = useMemo(
    () =>
      applications.filter(
        (a) => openingIds.includes(a.openingId) && a.status === 'Selected'
      ),
    [applications, openingIds]
  );

  const companyOffers = useMemo(
    () => offers.filter((o) => openingIds.includes(o.openingId)),
    [offers, openingIds]
  );

  const [form, setForm] = useState({
    applicationId: selectedApps[0]?.id || '',
    packageLabel: '12.0 LPA',
    joiningDate: '2026-07-06',
    respondBy: '2026-12-25',
    notes: '',
  });
  const [errors, setErrors] = useState({});

  const targetApp =
    selectedApps.find((a) => a.id === form.applicationId) || selectedApps[0];

  const handleIssue = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!targetApp) nextErrors.applicationId = 'Select a candidate with Selected status.';
    if (!form.packageLabel.trim()) nextErrors.packageLabel = 'Offer package is required.';
    if (!form.joiningDate) nextErrors.joiningDate = 'Joining date is required.';
    if (!form.respondBy) nextErrors.respondBy = 'Respond-by deadline is required.';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    issueOffer({
      applicationId: targetApp.id,
      openingId: targetApp.openingId,
      studentId: targetApp.studentId,
      packageLabel: form.packageLabel.trim(),
      joiningDate: form.joiningDate,
      respondBy: form.respondBy,
      notes: form.notes.trim(),
    });
    setForm((p) => ({ ...p, notes: '' }));
  };

  return (
    <PortalLayout role="Recruiter" title="Offers">
      <div className="space-y-6">
        {/* Issue Offer Form */}
        <form
          onSubmit={handleIssue}
          noValidate
          className="bg-white rounded-2xl border border-[#E7EAF0] p-6 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] space-y-4"
        >
          <h2 className="text-xl font-bold text-[#002068]">
            Roll Out Offer to Selected Candidate
          </h2>

          {selectedApps.length === 0 ? (
            <p className="text-sm text-[#6B7280]">
              No candidates are currently awaiting an offer (mark an interview round as Passed in Interviews to move a candidate to Selected).
            </p>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label htmlFor="ofr-cand" className="block text-sm font-semibold text-[#374151] mb-1">
                    Selected Candidate
                  </label>
                  <select
                    id="ofr-cand"
                    value={targetApp?.id || ''}
                    onChange={(e) => setForm((p) => ({ ...p, applicationId: e.target.value }))}
                    className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                  >
                    {selectedApps.map((app) => {
                      const stu = students.find((s) => s.id === app.studentId);
                      const op = companyOpenings.find((o) => o.id === app.openingId);
                      return (
                        <option key={app.id} value={app.id}>
                          {stu?.name} — {op?.title}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div>
                  <label htmlFor="ofr-pkg" className="block text-sm font-semibold text-[#374151] mb-1">
                    Offered Package / Stipend
                  </label>
                  <input
                    id="ofr-pkg"
                    type="text"
                    value={form.packageLabel}
                    onChange={(e) => {
                      setForm((p) => ({ ...p, packageLabel: e.target.value }));
                      if (errors.packageLabel) setErrors((p) => ({ ...p, packageLabel: '' }));
                    }}
                    className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                  />
                  {errors.packageLabel && (
                    <p className="mt-1 text-xs font-medium text-[#DC2626]">{errors.packageLabel}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="ofr-join" className="block text-sm font-semibold text-[#374151] mb-1">
                    Joining Date
                  </label>
                  <input
                    id="ofr-join"
                    type="date"
                    value={form.joiningDate}
                    onChange={(e) => setForm((p) => ({ ...p, joiningDate: e.target.value }))}
                    className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                  />
                </div>

                <div>
                  <label htmlFor="ofr-resp" className="block text-sm font-semibold text-[#374151] mb-1">
                    Respond-By Date
                  </label>
                  <input
                    id="ofr-resp"
                    type="date"
                    value={form.respondBy}
                    onChange={(e) => setForm((p) => ({ ...p, respondBy: e.target.value }))}
                    className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="ofr-notes" className="block text-sm font-semibold text-[#374151] mb-1">
                  Offer Terms / Notes
                </label>
                <input
                  id="ofr-notes"
                  type="text"
                  value={form.notes}
                  onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                  placeholder="e.g., Joining bonus, probation terms, or location."
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                />
              </div>

              <div className="flex justify-end">
                <Button type="submit" variant="primary" size="sm">
                  Issue Official Offer
                </Button>
              </div>
            </>
          )}
        </form>

        {/* Issued Offers List */}
        <section className="space-y-4">
          <div className="bg-white rounded-2xl border border-[#E7EAF0] p-5 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] flex items-center justify-between gap-4 flex-wrap">
            <h2 className="text-xl font-bold text-[#002068]">
              Issued Offers ({companyOffers.length})
            </h2>
            <ListStateToolbar
              onRefresh={reload}
              onSimulateError={() => triggerError()}
              hasError={Boolean(error)}
            />
          </div>

          <DataStateWrapper
            loading={loading}
            error={error}
            onRetry={reload}
            isEmpty={companyOffers.length === 0}
            emptyIcon={Award}
            emptyTitle="No offers issued yet"
            emptyDescription="Roll out an offer to a selected candidate above."
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {companyOffers.map((offer) => {
                const stu = students.find((s) => s.id === offer.studentId);
                const op = companyOpenings.find((o) => o.id === offer.openingId);
                return (
                  <article
                    key={offer.id}
                    className="bg-white rounded-2xl border border-[#E7EAF0] p-5 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-lg font-bold text-[#002068]">{stu?.name}</h3>
                        <p className="text-xs text-[#64748B]">
                          {op?.title} • {stu?.branch} ({stu?.prn})
                        </p>
                      </div>
                      <StatusBadge status={offer.status} />
                    </div>
                    <p className="text-sm font-bold text-[#0037b3]">{offer.packageLabel}</p>
                    <p className="text-xs text-[#64748B]">
                      Joining: {offer.joiningDate} • Respond by: {offer.respondBy}
                    </p>
                  </article>
                );
              })}
            </div>
          </DataStateWrapper>
        </section>
      </div>
    </PortalLayout>
  );
}
