import React, { useState } from 'react';
import { Building2, Globe, Mail } from 'lucide-react';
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

export function TPOCompanies() {
  const { companies, reviewCompany } = useIPMS();
  const { loading, error, reload, triggerError } = useListState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [rejectTarget, setRejectTarget] = useState(null);

  const filtered = companies.filter((c) =>
    statusFilter === 'All' ? true : c.status === statusFilter
  );

  return (
    <PortalLayout role="TPO" title="Company & Recruiter Approvals">
      <div className="space-y-6">
        <div className="bg-white rounded-2xl border border-[#E7EAF0] p-5 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#002068]">
              Registered Recruiting Companies ({filtered.length})
            </h2>
            <p className="text-sm text-[#6B7280]">
              Verify recruiter organizations before their campus drives go live.
            </p>
          </div>
          <ListStateToolbar
            onRefresh={reload}
            onSimulateError={() => triggerError()}
            hasError={Boolean(error)}
            extra={
              <select
                aria-label="Filter companies by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-[#E5E7EB] px-3 py-1.5 text-xs font-semibold text-[#374151] bg-white focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
              >
                <option value="All">All Companies</option>
                <option value="Pending Approval">Pending Approval</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
            }
          />
        </div>

        <DataStateWrapper
          loading={loading}
          error={error}
          onRetry={reload}
          isEmpty={filtered.length === 0}
          emptyIcon={Building2}
          emptyTitle="No companies match filter"
          emptyDescription="Change the status filter to view all recruiting partners."
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filtered.map((cmp) => (
              <article
                key={cmp.id}
                className="bg-white rounded-2xl border border-[#E7EAF0] p-6 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-xs font-semibold uppercase text-[#64748B]">
                        {cmp.industry} • {cmp.type}
                      </span>
                      <h3 className="text-xl font-bold text-[#002068] mt-0.5">
                        {cmp.name}
                      </h3>
                    </div>
                    <StatusBadge status={cmp.status} />
                  </div>

                  <p className="text-sm text-[#6B7280]">{cmp.description}</p>

                  <div className="text-xs text-[#374151] space-y-1 bg-[#F8F9FF] rounded-xl border border-[#E7EAF0] p-3">
                    <p>
                      <strong>HR Contact:</strong> {cmp.contactName} ({cmp.contactPhone})
                    </p>
                    <p className="inline-flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-[#64748B]" aria-hidden="true" />
                      {cmp.contactEmail}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 text-[#64748B]" aria-hidden="true" />
                      <span>{cmp.website} • {cmp.location}</span>
                    </p>
                  </div>

                  {cmp.reviewComment && (
                    <p className="text-xs text-[#64748B]">
                      <strong>TPO Note:</strong> {cmp.reviewComment}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-[#E7EAF0] flex items-center justify-end gap-2">
                  {cmp.status !== 'Rejected' && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setRejectTarget(cmp)}
                    >
                      Reject
                    </Button>
                  )}
                  {cmp.status !== 'Approved' && (
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={() =>
                        reviewCompany(cmp.id, 'Approved', 'Company credentials verified by TPO.')
                      }
                    >
                      Approve Company
                    </Button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </DataStateWrapper>
      </div>

      <ConfirmDialog
        open={Boolean(rejectTarget)}
        title="Reject Company Account?"
        message={`Reject ${rejectTarget?.name}? Please provide a reason for the recruiter.`}
        confirmLabel="Reject Company"
        requireReason
        reasonLabel="Rejection Comment"
        reasonPlaceholder="e.g., Official corporate domain verification required."
        onConfirm={(reason) => {
          if (rejectTarget) reviewCompany(rejectTarget.id, 'Rejected', reason);
        }}
        onClose={() => setRejectTarget(null)}
      />
    </PortalLayout>
  );
}
