import React, { useMemo } from 'react';
import { CalendarClock, Video, MapPin, FileText } from 'lucide-react';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { StatusBadge } from '../../components/ui/StatusBadge';
import {
  DataStateWrapper,
  ListStateToolbar,
  useListState,
} from '../../components/ui/DataStateWrapper';
import { useIPMS } from '../../context/IPMSContext';

export function StudentInterviews() {
  const { activeStudent, interviews, openings, companies } = useIPMS();
  const { loading, error, reload, triggerError } = useListState(true);

  const myInterviews = useMemo(
    () =>
      interviews
        .filter((i) => i.studentId === activeStudent.id)
        .sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`)),
    [interviews, activeStudent.id]
  );

  const upcoming = myInterviews.filter((i) => i.result === 'Pending');
  const past = myInterviews.filter((i) => i.result !== 'Pending');

  const renderCard = (intv) => {
    const op = openings.find((o) => o.id === intv.openingId);
    const cmp = companies.find((c) => c.id === op?.companyId);
    const isLink = intv.venueOrLink?.startsWith('http');

    return (
      <article
        key={intv.id}
        className="bg-white rounded-2xl border border-[#E7EAF0] p-5 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] space-y-3"
      >
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <p className="text-xs font-semibold uppercase text-[#64748B]">
              {cmp?.name} • {op?.title}
            </p>
            <h3 className="text-xl font-bold text-[#002068] mt-0.5">
              {intv.roundName}
            </h3>
          </div>
          <StatusBadge status={intv.result} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
          <div className="bg-[#F8F9FF] rounded-xl border border-[#E7EAF0] p-3">
            <p className="text-[11px] font-semibold uppercase text-[#64748B]">
              Date &amp; Time
            </p>
            <p className="font-bold text-[#002068] mt-0.5">
              {intv.date} • {intv.startTime}–{intv.endTime}
            </p>
          </div>

          <div className="sm:col-span-2 bg-[#F8F9FF] rounded-xl border border-[#E7EAF0] p-3">
            <p className="text-[11px] font-semibold uppercase text-[#64748B] flex items-center gap-1">
              {intv.mode === 'Online' ? (
                <Video className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              {intv.mode} Venue / Meet Link
            </p>
            {isLink ? (
              <a
                href={intv.venueOrLink}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-[#0037b3] underline break-all mt-0.5 inline-block"
              >
                {intv.venueOrLink}
              </a>
            ) : (
              <p className="font-bold text-[#002068] mt-0.5">{intv.venueOrLink}</p>
            )}
          </div>
        </div>

        {intv.notes && (
          <div className="flex items-start gap-2 text-sm text-[#6B7280] pt-1">
            <FileText className="w-4 h-4 text-[#64748B] mt-0.5 shrink-0" aria-hidden="true" />
            <p>{intv.notes}</p>
          </div>
        )}
      </article>
    );
  };

  return (
    <PortalLayout role="Student" title="Interviews">
      <div className="space-y-6">
        <div className="bg-white rounded-2xl border border-[#E7EAF0] p-5 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h2 className="text-xl font-bold text-[#002068]">
              Interview Schedule ({myInterviews.length})
            </h2>
            <p className="text-sm text-[#6B7280]">
              Upcoming rounds, joining links, campus venues, and feedback notes.
            </p>
          </div>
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
          isEmpty={myInterviews.length === 0}
          emptyIcon={CalendarClock}
          emptyTitle="No interviews scheduled yet"
          emptyDescription="Once recruiters shortlist your application and schedule a round, details will appear here."
        >
          <div className="space-y-6">
            {upcoming.length > 0 && (
              <section className="space-y-3">
                <h3 className="text-lg font-bold text-[#002068]">
                  Upcoming Rounds ({upcoming.length})
                </h3>
                <div className="space-y-4">{upcoming.map(renderCard)}</div>
              </section>
            )}

            {past.length > 0 && (
              <section className="space-y-3">
                <h3 className="text-lg font-bold text-[#002068]">
                  Past Rounds ({past.length})
                </h3>
                <div className="space-y-4">{past.map(renderCard)}</div>
              </section>
            )}
          </div>
        </DataStateWrapper>
      </div>
    </PortalLayout>
  );
}
