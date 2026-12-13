import React, { useState } from 'react';
import { CheckSquare, Eye } from 'lucide-react';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Modal } from '../../components/ui/Modal';
import {
  DataStateWrapper,
  ListStateToolbar,
  useListState,
} from '../../components/ui/DataStateWrapper';
import { useIPMS } from '../../context/IPMSContext';

export function TPOOpenings() {
  const { openings, companies, reviewOpening } = useIPMS();
  const { loading, error, reload, triggerError } = useListState(true);

  const [statusFilter, setStatusFilter] = useState('Pending Approval');
  const [previewOp, setPreviewOp] = useState(null);
  const [approvalComment, setApprovalComment] = useState('');
  const [rejectTarget, setRejectTarget] = useState(null);

  const filtered = openings.filter((o) =>
    statusFilter === 'All' ? o.approvalStatus !== 'Draft' : o.approvalStatus === statusFilter
  );

  const handleApprove = (op, comment = '') => {
    reviewOpening(
      op.id,
      'Approved',
      comment.trim() || 'Approved for student applications.'
    );
    setPreviewOp(null);
    setApprovalComment('');
  };

  return (
    <PortalLayout role="TPO" title="Opening Approvals">
      <div className="space-y-6">
        <div className="bg-white rounded-2xl border border-[#E7EAF0] p-5 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#002068]">
              Job &amp; Internship Opening Queue ({filtered.length})
            </h2>
            <p className="text-sm text-[#6B7280]">
              Students can only see and apply to openings after TPO approval.
            </p>
          </div>
          <ListStateToolbar
            onRefresh={reload}
            onSimulateError={() => triggerError()}
            hasError={Boolean(error)}
            extra={
              <select
                aria-label="Filter openings by approval status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-[#E5E7EB] px-3 py-1.5 text-xs font-semibold text-[#374151] bg-white focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
              >
                <option value="Pending Approval">Pending Approval</option>
                <option value="All">All Submitted</option>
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
          emptyIcon={CheckSquare}
          emptyTitle="No openings in this queue"
          emptyDescription="Switch filter to All Submitted to view previously approved or rejected openings."
          emptyAction={
            <Button variant="outline" size="sm" onClick={() => setStatusFilter('All')}>
              Show All Submitted
            </Button>
          }
        >
          <div className="space-y-4">
            {filtered.map((op) => {
              const cmp = companies.find((c) => c.id === op.companyId);
              return (
                <article
                  key={op.id}
                  className="bg-white rounded-2xl border border-[#E7EAF0] p-5 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold uppercase text-[#64748B]">
                        {cmp?.name} • {op.type}
                      </span>
                      <StatusBadge status={op.approvalStatus} />
                    </div>
                    <h3 className="text-xl font-bold text-[#002068]">{op.title}</h3>
                    <p className="text-sm text-[#6B7280] line-clamp-2">{op.description}</p>
                    <p className="text-xs font-semibold text-[#374151]">
                      Package: {op.packageLabel} • Min CGPA: {op.eligibility.minCgpa} • Max Backlogs:{' '}
                      {op.eligibility.maxBacklogs} • Branches: {op.eligibility.allowedBranches.join(', ')}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 flex-wrap">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setPreviewOp(op);
                        setApprovalComment(op.tpoComment || '');
                      }}
                    >
                      <Eye className="w-4 h-4" aria-hidden="true" />
                      Preview JD
                    </Button>
                    {op.approvalStatus !== 'Approved' && (
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={() => handleApprove(op)}
                      >
                        Approve
                      </Button>
                    )}
                    {op.approvalStatus !== 'Rejected' && (
                      <Button
                        type="button"
                        variant="danger"
                        size="sm"
                        onClick={() => setRejectTarget(op)}
                      >
                        Reject
                      </Button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </DataStateWrapper>
      </div>

      {/* Preview JD Modal */}
      <Modal
        open={Boolean(previewOp)}
        onClose={() => setPreviewOp(null)}
        title={previewOp?.title || 'Job Description'}
        subtitle={
          previewOp
            ? `${companies.find((c) => c.id === previewOp.companyId)?.name || ''} • ${previewOp.type}`
            : ''
        }
        titleBadge={previewOp ? <StatusBadge status={previewOp.approvalStatus} /> : null}
      >
        {previewOp && (
          <>
            <div className="text-sm text-[#6B7280] space-y-3">
              <p>{previewOp.description}</p>
              {previewOp.responsibilities?.length > 0 && (
                <div>
                  <p className="font-bold text-[#002068]">Responsibilities</p>
                  <ul className="list-disc list-inside mt-1 space-y-1">
                    {previewOp.responsibilities.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="bg-[#F8F9FF] rounded-xl p-3.5 border border-[#E7EAF0] text-xs font-semibold text-[#374151] grid grid-cols-2 gap-2">
                <span>Package: {previewOp.packageLabel}</span>
                <span>Deadline: {previewOp.deadline}</span>
                <span>Min CGPA: {previewOp.eligibility.minCgpa}</span>
                <span>Max Backlogs: {previewOp.eligibility.maxBacklogs}</span>
                <span>Branches: {previewOp.eligibility.allowedBranches.join(', ')}</span>
                <span>Batch: {previewOp.eligibility.graduationYear}</span>
              </div>
            </div>

            <div>
              <label htmlFor="tpo-jd-comment" className="block text-sm font-semibold text-[#374151] mb-1">
                TPO Review Comment (optional for approval)
              </label>
              <textarea
                id="tpo-jd-comment"
                rows={2}
                value={approvalComment}
                onChange={(e) => setApprovalComment(e.target.value)}
                placeholder="Notes for recruiter or placement record..."
                className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#374151] focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#E7EAF0]">
              <Button
                type="button"
                variant="danger"
                size="sm"
                onClick={() => setRejectTarget(previewOp)}
              >
                Reject
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => handleApprove(previewOp, approvalComment)}
              >
                Approve Opening
              </Button>
            </div>
          </>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(rejectTarget)}
        title="Reject Opening?"
        message={`Reject "${rejectTarget?.title}"? Students will not see this opening.`}
        confirmLabel="Reject Opening"
        requireReason
        reasonLabel="Rejection Comments"
        reasonPlaceholder="e.g., Clarify stipend duration and bond terms."
        onConfirm={(reason) => {
          if (rejectTarget) {
            reviewOpening(rejectTarget.id, 'Rejected', reason);
            setPreviewOp(null);
          }
        }}
        onClose={() => setRejectTarget(null)}
      />
    </PortalLayout>
  );
}
