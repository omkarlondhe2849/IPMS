import React, { useState, useMemo } from 'react';
import { UserCheck, Eye, FileText } from 'lucide-react';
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

export function TPOVerifications() {
  const { students, verifyStudentProfile } = useIPMS();
  const { loading, error, reload, triggerError } = useListState(true);

  const [statusFilter, setStatusFilter] = useState('Pending');
  const [branchFilter, setBranchFilter] = useState('All');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);

  const filtered = useMemo(() => {
    return students.filter((s) => {
      if (statusFilter !== 'All' && s.status !== statusFilter) return false;
      if (branchFilter !== 'All' && s.branch !== branchFilter) return false;
      return true;
    });
  }, [students, statusFilter, branchFilter]);

  const handleVerify = (stu) => {
    verifyStudentProfile(
      stu.id,
      'Verified',
      'Academic records and marksheets verified by TPO.'
    );
    setSelectedStudent(null);
  };

  return (
    <PortalLayout role="TPO" title="Student Verification Queue">
      <div className="space-y-6">
        <section className="bg-white rounded-2xl border border-[#E7EAF0] p-5 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#002068]">
              Student Profile Verifications ({filtered.length})
            </h2>
            <p className="text-sm text-[#6B7280]">
              Review semester CGPAs, backlogs, and resumes before verifying students.
            </p>
          </div>
          <ListStateToolbar
            onRefresh={reload}
            onSimulateError={() => triggerError()}
            hasError={Boolean(error)}
            extra={
              <div className="flex items-center gap-2">
                <select
                  aria-label="Filter by verification status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-lg border border-[#E5E7EB] px-3 py-1.5 text-xs font-semibold text-[#374151] bg-white focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                >
                  <option value="Pending">Pending Only</option>
                  <option value="All">All Students</option>
                  <option value="Verified">Verified</option>
                  <option value="Rejected">Rejected</option>
                </select>
                <select
                  aria-label="Filter by branch"
                  value={branchFilter}
                  onChange={(e) => setBranchFilter(e.target.value)}
                  className="rounded-lg border border-[#E5E7EB] px-3 py-1.5 text-xs font-semibold text-[#374151] bg-white focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                >
                  <option value="All">All Branches</option>
                  <option value="COMP">COMP</option>
                  <option value="IT">IT</option>
                  <option value="ENTC">ENTC</option>
                </select>
              </div>
            }
          />
        </section>

        <DataStateWrapper
          loading={loading}
          error={error}
          onRetry={reload}
          isEmpty={filtered.length === 0}
          emptyIcon={UserCheck}
          emptyTitle="No student profiles in this view"
          emptyDescription="Switch the status filter to All Students to inspect verified or rejected profiles."
          emptyAction={
            <Button variant="outline" size="sm" onClick={() => setStatusFilter('All')}>
              Show All Students
            </Button>
          }
        >
          {/* Desktop Table */}
          <div className="hidden md:block bg-white rounded-2xl border border-[#E7EAF0] shadow-[0px_2px_12px_rgba(0,0,0,0.04)] overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8F9FF] border-b border-[#E7EAF0] text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                  <th className="py-3.5 px-5">Student</th>
                  <th className="py-3.5 px-4">PRN &amp; Branch</th>
                  <th className="py-3.5 px-4">CGPA / Backlogs</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7EAF0] text-sm">
                {filtered.map((stu) => (
                  <tr key={stu.id} className="hover:bg-[#F8F9FF]">
                    <td className="py-4 px-5">
                      <p className="font-bold text-[#002068]">{stu.name}</p>
                      <p className="text-xs text-[#64748B]">{stu.email}</p>
                    </td>
                    <td className="py-4 px-4">
                      <p className="font-semibold text-[#374151]">{stu.prn}</p>
                      <p className="text-xs text-[#64748B]">{stu.branch} • {stu.graduationYear}</p>
                    </td>
                    <td className="py-4 px-4 font-semibold text-[#002068]">
                      {stu.cgpa} CGPA • {stu.backlogs} backlogs
                    </td>
                    <td className="py-4 px-4">
                      <StatusBadge status={stu.status} />
                    </td>
                    <td className="py-4 px-5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedStudent(stu)}
                        >
                          <Eye className="w-4 h-4" aria-hidden="true" />
                          Review
                        </Button>
                        {stu.status !== 'Verified' && (
                          <Button
                            type="button"
                            variant="primary"
                            size="sm"
                            onClick={() => handleVerify(stu)}
                          >
                            Verify
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card Reflow */}
          <div className="md:hidden space-y-4">
            {filtered.map((stu) => (
              <article
                key={stu.id}
                className="bg-white rounded-2xl border border-[#E7EAF0] p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-[#002068]">{stu.name}</h3>
                    <p className="text-xs text-[#64748B]">{stu.prn} • {stu.branch}</p>
                  </div>
                  <StatusBadge status={stu.status} />
                </div>
                <p className="text-xs font-semibold text-[#374151]">
                  CGPA: {stu.cgpa} • Active Backlogs: {stu.backlogs}
                </p>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => setSelectedStudent(stu)}
                  >
                    Inspect Details
                  </Button>
                  {stu.status !== 'Verified' && (
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleVerify(stu)}
                    >
                      Verify
                    </Button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </DataStateWrapper>
      </div>

      {/* Student Detail Modal */}
      <Modal
        open={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
        title={selectedStudent?.name || 'Student Profile'}
        subtitle={
          selectedStudent
            ? `${selectedStudent.email} • ${selectedStudent.prn} • ${selectedStudent.branch}`
            : ''
        }
        titleBadge={selectedStudent ? <StatusBadge status={selectedStudent.status} /> : null}
      >
        {selectedStudent && (
          <>
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-[#F8F9FF] rounded-xl p-3 border border-[#E7EAF0]">
                <p className="text-[11px] font-semibold uppercase text-[#64748B]">CGPA</p>
                <p className="text-lg font-bold text-[#002068]">{selectedStudent.cgpa}</p>
              </div>
              <div className="bg-[#F8F9FF] rounded-xl p-3 border border-[#E7EAF0]">
                <p className="text-[11px] font-semibold uppercase text-[#64748B]">Backlogs</p>
                <p className="text-lg font-bold text-[#002068]">{selectedStudent.backlogs}</p>
              </div>
              <div className="bg-[#F8F9FF] rounded-xl p-3 border border-[#E7EAF0]">
                <p className="text-[11px] font-semibold uppercase text-[#64748B]">Batch</p>
                <p className="text-lg font-bold text-[#002068]">{selectedStudent.graduationYear}</p>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-bold text-[#002068] mb-2">Semester SGPA Breakdown</h4>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {selectedStudent.semesterCgpas.map((s) => (
                  <div key={s.sem} className="rounded-lg border border-[#E7EAF0] bg-[#F8F9FF] p-2 text-center">
                    <p className="text-[11px] text-[#64748B]">{s.sem}</p>
                    <p className="text-sm font-bold text-[#002068]">{s.sgpa}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-bold text-[#002068] mb-2">Uploaded Resumes</h4>
              {selectedStudent.resumes.length === 0 ? (
                <p className="text-xs text-[#6B7280]">No resume uploaded yet.</p>
              ) : (
                <ul className="space-y-1.5">
                  {selectedStudent.resumes.map((r) => (
                    <li
                      key={r.id}
                      className="flex items-center gap-2 text-xs font-semibold text-[#374151] bg-[#F8F9FF] rounded-lg px-3 py-2 border border-[#E7EAF0]"
                    >
                      <FileText className="w-4 h-4 text-[#0037b3]" aria-hidden="true" />
                      <span>{r.fileName}</span>
                      <span className="text-[#64748B]">({r.sizeKb} KB)</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="pt-3 border-t border-[#E7EAF0] flex items-center justify-end gap-3">
              <Button
                type="button"
                variant="danger"
                size="sm"
                onClick={() => setRejectTarget(selectedStudent)}
              >
                Reject with Reason
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => handleVerify(selectedStudent)}
              >
                Verify Profile
              </Button>
            </div>
          </>
        )}
      </Modal>

      {/* Reject Confirmation Dialog with required reason */}
      <ConfirmDialog
        open={Boolean(rejectTarget)}
        title="Reject Student Profile?"
        message={`Provide a clear reason for rejecting ${rejectTarget?.name}'s verification so the student can correct and resubmit.`}
        confirmLabel="Reject Profile"
        requireReason
        reasonLabel="Rejection Reason"
        reasonPlaceholder="e.g., Semester 5 marksheet scan is blurred."
        onConfirm={(reason) => {
          if (rejectTarget) {
            verifyStudentProfile(rejectTarget.id, 'Rejected', reason);
            setSelectedStudent(null);
          }
        }}
        onClose={() => setRejectTarget(null)}
      />
    </PortalLayout>
  );
}
