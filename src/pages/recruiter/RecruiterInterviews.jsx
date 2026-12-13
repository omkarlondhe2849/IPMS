import React, { useState, useMemo } from 'react';
import { CalendarClock, AlertTriangle } from 'lucide-react';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Button } from '../../components/ui/Button';
import {
  DataStateWrapper,
  ListStateToolbar,
  useListState,
} from '../../components/ui/DataStateWrapper';
import { useIPMS } from '../../context/IPMSContext';

export function RecruiterInterviews() {
  const {
    activeCompany,
    openings,
    applications,
    interviews,
    students,
    checkInterviewClash,
    scheduleInterview,
    recordInterviewResult,
  } = useIPMS();
  const { loading, error, reload, triggerError } = useListState(true);

  const companyOpenings = useMemo(
    () => openings.filter((o) => o.companyId === activeCompany.id),
    [openings, activeCompany.id]
  );
  const openingIds = useMemo(
    () => companyOpenings.map((o) => o.id),
    [companyOpenings]
  );

  const schedulableApps = useMemo(
    () =>
      applications.filter(
        (a) =>
          openingIds.includes(a.openingId) &&
          ['Shortlisted', 'Interview Scheduled'].includes(a.status)
      ),
    [applications, openingIds]
  );

  const companyInterviews = useMemo(
    () =>
      interviews
        .filter((i) => openingIds.includes(i.openingId))
        .sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`)),
    [interviews, openingIds]
  );

  const [form, setForm] = useState({
    applicationId: schedulableApps[0]?.id || '',
    roundName: 'Technical Round 1',
    date: '2026-12-15',
    startTime: '10:30',
    endTime: '11:30',
    mode: 'Online',
    venueOrLink: 'https://meet.google.com/ipms-interview-room',
    notes: '',
  });
  const [errors, setErrors] = useState({});

  const selectedApp =
    schedulableApps.find((a) => a.id === form.applicationId) || schedulableApps[0];

  const clashes = useMemo(() => {
    if (!selectedApp || !form.date || !form.startTime || !form.endTime) return [];
    if (form.endTime <= form.startTime) return [];
    return checkInterviewClash(
      selectedApp.studentId,
      selectedApp.openingId,
      form.date,
      form.startTime,
      form.endTime
    );
  }, [selectedApp, form.date, form.startTime, form.endTime, checkInterviewClash]);

  const handleSchedule = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!selectedApp) nextErrors.applicationId = 'Select a shortlisted candidate.';
    if (!form.roundName.trim()) nextErrors.roundName = 'Round name is required.';
    if (!form.date) nextErrors.date = 'Interview date is required.';
    if (!form.startTime || !form.endTime || form.endTime <= form.startTime) {
      nextErrors.time = 'End time must be after start time.';
    }
    if (!form.venueOrLink.trim()) nextErrors.venueOrLink = 'Venue or meeting link is required.';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    scheduleInterview({
      applicationId: selectedApp.id,
      openingId: selectedApp.openingId,
      studentId: selectedApp.studentId,
      roundName: form.roundName.trim(),
      date: form.date,
      startTime: form.startTime,
      endTime: form.endTime,
      mode: form.mode,
      venueOrLink: form.venueOrLink.trim(),
      notes: form.notes.trim(),
    });
    setForm((p) => ({ ...p, notes: '' }));
  };

  return (
    <PortalLayout role="Recruiter" title="Interviews">
      <div className="space-y-6">
        {/* Schedule Form */}
        <form
          onSubmit={handleSchedule}
          noValidate
          className="bg-white rounded-2xl border border-[#E7EAF0] p-6 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] space-y-4"
        >
          <h2 className="text-xl font-bold text-[#002068]">
            Schedule Interview Round
          </h2>

          {schedulableApps.length === 0 ? (
            <p className="text-sm text-[#6B7280]">
              Shortlist candidates in the Applicants tab to schedule interview rounds.
            </p>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="int-app" className="block text-sm font-semibold text-[#374151] mb-1">
                    Candidate &amp; Role
                  </label>
                  <select
                    id="int-app"
                    value={selectedApp?.id || ''}
                    onChange={(e) => setForm((p) => ({ ...p, applicationId: e.target.value }))}
                    className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                  >
                    {schedulableApps.map((app) => {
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
                  <label htmlFor="int-round" className="block text-sm font-semibold text-[#374151] mb-1">
                    Round Name
                  </label>
                  <input
                    id="int-round"
                    type="text"
                    value={form.roundName}
                    onChange={(e) => {
                      setForm((p) => ({ ...p, roundName: e.target.value }));
                      if (errors.roundName) setErrors((p) => ({ ...p, roundName: '' }));
                    }}
                    className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                  />
                  {errors.roundName && (
                    <p className="mt-1 text-xs font-medium text-[#DC2626]">{errors.roundName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="int-mode" className="block text-sm font-semibold text-[#374151] mb-1">
                    Mode
                  </label>
                  <select
                    id="int-mode"
                    value={form.mode}
                    onChange={(e) => setForm((p) => ({ ...p, mode: e.target.value }))}
                    className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                  >
                    <option value="Online">Online</option>
                    <option value="Offline">Offline</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="int-date" className="block text-sm font-semibold text-[#374151] mb-1">
                    Date
                  </label>
                  <input
                    id="int-date"
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
                    className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="int-start" className="block text-sm font-semibold text-[#374151] mb-1">
                      Start
                    </label>
                    <input
                      id="int-start"
                      type="time"
                      value={form.startTime}
                      onChange={(e) => {
                        setForm((p) => ({ ...p, startTime: e.target.value }));
                        if (errors.time) setErrors((p) => ({ ...p, time: '' }));
                      }}
                      className="w-full rounded-lg border border-[#E5E7EB] px-2.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                    />
                  </div>
                  <div>
                    <label htmlFor="int-end" className="block text-sm font-semibold text-[#374151] mb-1">
                      End
                    </label>
                    <input
                      id="int-end"
                      type="time"
                      value={form.endTime}
                      onChange={(e) => {
                        setForm((p) => ({ ...p, endTime: e.target.value }));
                        if (errors.time) setErrors((p) => ({ ...p, time: '' }));
                      }}
                      className="w-full rounded-lg border border-[#E5E7EB] px-2.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                    />
                  </div>
                  {errors.time && (
                    <p className="col-span-2 text-xs font-medium text-[#DC2626]">{errors.time}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="int-venue" className="block text-sm font-semibold text-[#374151] mb-1">
                    Venue / Meet Link
                  </label>
                  <input
                    id="int-venue"
                    type="text"
                    value={form.venueOrLink}
                    onChange={(e) => {
                      setForm((p) => ({ ...p, venueOrLink: e.target.value }));
                      if (errors.venueOrLink) setErrors((p) => ({ ...p, venueOrLink: '' }));
                    }}
                    className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                  />
                  {errors.venueOrLink && (
                    <p className="mt-1 text-xs font-medium text-[#DC2626]">{errors.venueOrLink}</p>
                  )}
                </div>
              </div>

              {clashes.length > 0 && (
                <div
                  role="alert"
                  className="rounded-xl bg-[#FFFBF0] border border-[#EA580C] p-3.5 flex items-start gap-2.5 text-sm text-[#92400E]"
                >
                  <AlertTriangle className="w-5 h-5 text-[#EA580C] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-bold">Schedule Clash Warning</p>
                    <p className="text-xs mt-0.5">
                      This slot overlaps with {clashes.length} existing interview(s) on {form.date} ({clashes[0].startTime}–{clashes[0].endTime}). Adjust time if unintended.
                    </p>
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="int-notes" className="block text-sm font-semibold text-[#374151] mb-1">
                  Instructions / Notes for Candidate
                </label>
                <input
                  id="int-notes"
                  type="text"
                  value={form.notes}
                  onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                  placeholder="e.g., Bring laptop or prepare system design whiteboard."
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                />
              </div>

              <div className="flex justify-end">
                <Button type="submit" variant="primary" size="sm">
                  Schedule Interview
                </Button>
              </div>
            </>
          )}
        </form>

        {/* Scheduled Interviews List */}
        <section className="space-y-4">
          <div className="bg-white rounded-2xl border border-[#E7EAF0] p-5 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] flex items-center justify-between gap-4 flex-wrap">
            <h2 className="text-xl font-bold text-[#002068]">
              Scheduled Rounds ({companyInterviews.length})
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
            isEmpty={companyInterviews.length === 0}
            emptyIcon={CalendarClock}
            emptyTitle="No interviews scheduled"
            emptyDescription="Use the scheduler above to assign interview rounds to shortlisted candidates."
          >
            <div className="space-y-3">
              {companyInterviews.map((intv) => {
                const stu = students.find((s) => s.id === intv.studentId);
                const op = companyOpenings.find((o) => o.id === intv.openingId);
                return (
                  <article
                    key={intv.id}
                    className="bg-white rounded-2xl border border-[#E7EAF0] p-5 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-lg font-bold text-[#002068]">
                          {stu?.name} — {intv.roundName}
                        </h3>
                        <StatusBadge status={intv.result} />
                      </div>
                      <p className="text-xs text-[#64748B]">
                        {op?.title} • {intv.date} ({intv.startTime}–{intv.endTime}) • {intv.mode}:{' '}
                        {intv.venueOrLink}
                      </p>
                      {intv.notes && <p className="text-sm text-[#6B7280]">{intv.notes}</p>}
                    </div>

                    {intv.result === 'Pending' && (
                      <div className="flex items-center gap-2 shrink-0">
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          onClick={() => recordInterviewResult(intv.id, 'Passed')}
                        >
                          Mark Passed (Select)
                        </Button>
                        <Button
                          type="button"
                          variant="danger"
                          size="sm"
                          onClick={() => recordInterviewResult(intv.id, 'Failed')}
                        >
                          Mark Failed
                        </Button>
                      </div>
                    )}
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
