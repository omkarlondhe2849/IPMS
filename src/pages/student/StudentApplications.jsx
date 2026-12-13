import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { FileText, CheckCircle2 } from 'lucide-react';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import {
  DataStateWrapper,
  ListStateToolbar,
  useListState,
} from '../../components/ui/DataStateWrapper';
import { useIPMS } from '../../context/IPMSContext';

export function StudentApplications() {
  const { activeStudent, applications, openings, companies, withdrawApplication } =
    useIPMS();
  const { loading, error, reload, triggerError } = useListState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [withdrawTarget, setWithdrawTarget] = useState(null);

  const myApps = useMemo(() => {
    return applications
      .filter((a) => a.studentId === activeStudent.id)
      .filter((a) => (statusFilter === 'All' ? true : a.status === statusFilter));
  }, [applications, activeStudent.id, statusFilter]);

  const canWithdraw = (status) =>
    status === 'Applied' || status === 'Shortlisted';

  return (
    <PortalLayout role="Student" title="My Applications">
      <div className="space-y-6">
        <section className="bg-white rounded-2xl border border-[#E7EAF0] p-5 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#002068]">
              Application Tracker ({myApps.length})
            </h2>
            <p className="text-sm text-[#6B7280]">
              Track status progression and timeline history across all openings.
            </p>
          </div>
          <ListStateToolbar
            onRefresh={reload}
            onSimulateError={() => triggerError()}
            hasError={Boolean(error)}
            extra={
              <select
                aria-label="Filter applications by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-[#E5E7EB] px-3 py-1.5 text-xs font-semibold text-[#374151] bg-white focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
              >
                <option value="All">All Statuses</option>
                <option value="Applied">Applied</option>
                <option value="Shortlisted">Shortlisted</option>
                <option value="Interview Scheduled">Interview Scheduled</option>
                <option value="Selected">Selected</option>
                <option value="Offered">Offered</option>
                <option value="Offer Accepted">Offer Accepted</option>
                <option value="Offer Declined">Offer Declined</option>
                <option value="Withdrawn">Withdrawn</option>
                <option value="Rejected">Rejected</option>
              </select>
            }
          />
        </section>

        <DataStateWrapper
          loading={loading}
          error={error}
          onRetry={reload}
          isEmpty={myApps.length === 0}
          emptyIcon={FileText}
          emptyTitle="No applications found"
          emptyDescription="You have no applications matching this filter. Browse approved openings to apply."
          emptyAction={
            <Link
              to="/student/opportunities"
              className="bg-[#1a3c6e] text-white px-4 py-2 rounded text-sm font-medium inline-block"
            >
              Browse Opportunities
            </Link>
          }
        >
          {/* Desktop Table */}
          <div className="hidden md:block bg-white rounded-2xl border border-[#E7EAF0] shadow-[0px_2px_12px_rgba(0,0,0,0.04)] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8F9FF] border-b border-[#E7EAF0] text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                    <th className="py-3.5 px-5">Role &amp; Company</th>
                    <th className="py-3.5 px-4">Applied Date</th>
                    <th className="py-3.5 px-4">Current Status</th>
                    <th className="py-3.5 px-4">Status Timeline</th>
                    <th className="py-3.5 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7EAF0] text-sm">
                  {myApps.map((app) => {
                    const op = openings.find((o) => o.id === app.openingId);
                    const cmp = companies.find((c) => c.id === op?.companyId);
                    return (
                      <tr key={app.id} className="hover:bg-[#F8F9FF]">
                        <td className="py-4 px-5 align-top">
                          <Link
                            to={`/student/opportunities/${op?.id}`}
                            className="font-bold text-[#002068] hover:underline"
                          >
                            {op?.title}
                          </Link>
                          <p className="text-xs text-[#64748B] mt-0.5">
                            {cmp?.name} • {op?.packageLabel}
                          </p>
                        </td>
                        <td className="py-4 px-4 align-top text-[#374151] whitespace-nowrap">
                          {app.appliedAt}
                        </td>
                        <td className="py-4 px-4 align-top">
                          <StatusBadge status={app.status} />
                        </td>
                        <td className="py-4 px-4 align-top">
                          <ol className="space-y-1.5">
                            {app.history.map((step, i) => (
                              <li key={i} className="flex items-start gap-2 text-xs">
                                <CheckCircle2
                                  className="w-3.5 h-3.5 text-[#0037b3] mt-0.5 shrink-0"
                                  aria-hidden="true"
                                />
                                <span>
                                  <strong className="text-[#002068]">{step.status}</strong>{' '}
                                  <span className="text-[#64748B]">({step.date})</span>
                                  {step.note && (
                                    <span className="text-[#6B7280]"> — {step.note}</span>
                                  )}
                                </span>
                              </li>
                            ))}
                          </ol>
                        </td>
                        <td className="py-4 px-5 align-top text-right">
                          {canWithdraw(app.status) ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                setWithdrawTarget({
                                  id: app.id,
                                  title: op?.title || 'this opening',
                                })
                              }
                            >
                              Withdraw
                            </Button>
                          ) : (
                            <span className="text-xs text-[#94A3B8]">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Card Reflow (< 768px) */}
          <div className="md:hidden space-y-4">
            {myApps.map((app) => {
              const op = openings.find((o) => o.id === app.openingId);
              const cmp = companies.find((c) => c.id === op?.companyId);
              return (
                <article
                  key={app.id}
                  className="bg-white rounded-2xl border border-[#E7EAF0] p-4 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-[#002068]">{op?.title}</h3>
                      <p className="text-xs text-[#64748B]">
                        {cmp?.name} • Applied {app.appliedAt}
                      </p>
                    </div>
                    <StatusBadge status={app.status} />
                  </div>

                  <div className="bg-[#F8F9FF] rounded-xl p-3 space-y-1.5">
                    <p className="text-[11px] font-bold uppercase text-[#64748B]">
                      Timeline
                    </p>
                    {app.history.map((step, i) => (
                      <p key={i} className="text-xs text-[#374151]">
                        <strong>{step.status}</strong> ({step.date})
                      </p>
                    ))}
                  </div>

                  {canWithdraw(app.status) && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="w-full"
                      onClick={() =>
                        setWithdrawTarget({
                          id: app.id,
                          title: op?.title || 'this opening',
                        })
                      }
                    >
                      Withdraw Application
                    </Button>
                  )}
                </article>
              );
            })}
          </div>
        </DataStateWrapper>
      </div>

      <ConfirmDialog
        open={Boolean(withdrawTarget)}
        title="Withdraw Application?"
        message={`Are you sure you want to withdraw your application for ${withdrawTarget?.title}? You can undo immediately from the toast notification.`}
        confirmLabel="Withdraw Application"
        onConfirm={() => {
          if (withdrawTarget) withdrawApplication(withdrawTarget.id);
        }}
        onClose={() => setWithdrawTarget(null)}
      />
    </PortalLayout>
  );
}
