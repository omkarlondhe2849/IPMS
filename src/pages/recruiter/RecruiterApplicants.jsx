import React, { useState, useMemo } from 'react';
import { Users, FileText, X, CheckSquare } from 'lucide-react';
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

export function RecruiterApplicants() {
  const { activeCompany, openings, applications, students, updateApplicationStatus, openResumeFile } =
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

  const [openingFilter, setOpeningFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [branchFilter, setBranchFilter] = useState('All');
  const [selectedIds, setSelectedIds] = useState([]);
  const [panelAppId, setPanelAppId] = useState(null);
  const [rejectTargetIds, setRejectTargetIds] = useState(null);
  const [resumePreview, setResumePreview] = useState(null);

  const filtered = useMemo(() => {
    return applications
      .filter((a) => openingIds.includes(a.openingId))
      .filter((a) => (openingFilter === 'All' ? true : a.openingId === openingFilter))
      .filter((a) => (statusFilter === 'All' ? true : a.status === statusFilter))
      .filter((a) => {
        if (branchFilter === 'All') return true;
        const stu = students.find((s) => s.id === a.studentId);
        return stu?.branch === branchFilter;
      });
  }, [applications, openingIds, openingFilter, statusFilter, branchFilter, students]);

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filtered.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filtered.map((a) => a.id));
    }
  };

  const panelApp = applications.find((a) => a.id === panelAppId);
  const panelStudent = students.find((s) => s.id === panelApp?.studentId);
  const panelOpening = companyOpenings.find((o) => o.id === panelApp?.openingId);
  const panelResume =
    panelStudent?.resumes.find((r) => r.id === panelApp?.resumeId) ||
    panelStudent?.resumes[0];

  const handleBulkShortlist = () => {
    updateApplicationStatus(selectedIds, 'Shortlisted');
    setSelectedIds([]);
  };

  return (
    <PortalLayout role="Recruiter" title="Applicants">
      <div className="space-y-6">
        {/* Filters & Bulk Actions */}
        <section className="bg-white rounded-2xl border border-[#E7EAF0] p-5 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-[#002068]">
                Candidate Applications ({filtered.length})
              </h2>
              <p className="text-sm text-[#6B7280]">
                Filter candidates, inspect profiles, and shortlist or reject individually or in bulk.
              </p>
            </div>
            <ListStateToolbar
              onRefresh={reload}
              onSimulateError={() => triggerError()}
              hasError={Boolean(error)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              aria-label="Filter by opening"
              value={openingFilter}
              onChange={(e) => setOpeningFilter(e.target.value)}
              className="rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
            >
              <option value="All">All Company Openings</option>
              {companyOpenings.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.title}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
            >
              <option value="All">All Statuses</option>
              <option value="Applied">Applied</option>
              <option value="Shortlisted">Shortlisted</option>
              <option value="Interview Scheduled">Interview Scheduled</option>
              <option value="Selected">Selected</option>
              <option value="Offered">Offered</option>
              <option value="Rejected">Rejected</option>
            </select>

            <select
              aria-label="Filter by branch"
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              className="rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
            >
              <option value="All">All Branches</option>
              <option value="COMP">COMP</option>
              <option value="IT">IT</option>
              <option value="ENTC">ENTC</option>
            </select>
          </div>

          {selectedIds.length > 0 && (
            <div className="rounded-xl bg-[#EEF4FF] border border-[#0037b3] p-3 flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm font-bold text-[#002068] inline-flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-[#0037b3]" aria-hidden="true" />
                {selectedIds.length} candidate(s) selected
              </span>
              <div className="flex items-center gap-2">
                <Button type="button" variant="primary" size="sm" onClick={handleBulkShortlist}>
                  Bulk Shortlist
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  onClick={() => setRejectTargetIds(selectedIds)}
                >
                  Bulk Reject
                </Button>
              </div>
            </div>
          )}
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className={panelApp ? 'lg:col-span-7' : 'lg:col-span-12'}>
            <DataStateWrapper
              loading={loading}
              error={error}
              onRetry={reload}
              isEmpty={filtered.length === 0}
              emptyIcon={Users}
              emptyTitle="No applicants match filters"
              emptyDescription="Adjust your opening, status, or branch filter to view candidates."
            >
              {/* Desktop Table */}
              <div className="hidden md:block bg-white rounded-2xl border border-[#E7EAF0] shadow-[0px_2px_12px_rgba(0,0,0,0.04)] overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F8F9FF] border-b border-[#E7EAF0] text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                      <th className="py-3.5 px-4 w-10">
                        <input
                          type="checkbox"
                          aria-label="Select all applicants"
                          checked={
                            filtered.length > 0 && selectedIds.length === filtered.length
                          }
                          onChange={toggleSelectAll}
                          className="w-4 h-4 rounded text-[#0037b3]"
                        />
                      </th>
                      <th className="py-3.5 px-4">Candidate</th>
                      <th className="py-3.5 px-4">Role</th>
                      <th className="py-3.5 px-4">CGPA</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E7EAF0] text-sm">
                    {filtered.map((app) => {
                      const stu = students.find((s) => s.id === app.studentId);
                      const op = companyOpenings.find((o) => o.id === app.openingId);
                      const isActionable = ['Applied', 'Shortlisted'].includes(app.status);

                      return (
                        <tr
                          key={app.id}
                          className={`hover:bg-[#F8F9FF] ${
                            panelAppId === app.id ? 'bg-[#EEF4FF]' : ''
                          }`}
                        >
                          <td className="py-3.5 px-4">
                            <input
                              type="checkbox"
                              aria-label={`Select ${stu?.name}`}
                              checked={selectedIds.includes(app.id)}
                              onChange={() => toggleSelect(app.id)}
                              className="w-4 h-4 rounded text-[#0037b3]"
                            />
                          </td>
                          <td className="py-3.5 px-4">
                            <button
                              type="button"
                              onClick={() => setPanelAppId(app.id)}
                              className="text-left font-bold text-[#002068] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037b3] rounded"
                            >
                              {stu?.name}
                            </button>
                            <p className="text-xs text-[#64748B]">
                              {stu?.branch} • {stu?.prn}
                            </p>
                          </td>
                          <td className="py-3.5 px-4 text-[#374151]">{op?.title}</td>
                          <td className="py-3.5 px-4 font-semibold text-[#002068]">
                            {stu?.cgpa}
                          </td>
                          <td className="py-3.5 px-4">
                            <StatusBadge status={app.status} />
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setPanelAppId(app.id)}
                              >
                                Profile
                              </Button>
                              {app.status === 'Applied' && (
                                <Button
                                  type="button"
                                  variant="primary"
                                  size="sm"
                                  onClick={() =>
                                    updateApplicationStatus(app.id, 'Shortlisted')
                                  }
                                >
                                  Shortlist
                                </Button>
                              )}
                              {isActionable && (
                                <Button
                                  type="button"
                                  variant="danger"
                                  size="sm"
                                  onClick={() => setRejectTargetIds([app.id])}
                                >
                                  Reject
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card Reflow */}
              <div className="md:hidden space-y-3">
                {filtered.map((app) => {
                  const stu = students.find((s) => s.id === app.studentId);
                  const op = companyOpenings.find((o) => o.id === app.openingId);
                  const isActionable = ['Applied', 'Shortlisted'].includes(app.status);
                  return (
                    <article
                      key={app.id}
                      className="bg-white rounded-2xl border border-[#E7EAF0] p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5">
                          <input
                            type="checkbox"
                            aria-label={`Select ${stu?.name}`}
                            checked={selectedIds.includes(app.id)}
                            onChange={() => toggleSelect(app.id)}
                            className="mt-1 w-4 h-4 rounded text-[#0037b3]"
                          />
                          <div>
                            <p className="font-bold text-[#002068]">{stu?.name}</p>
                            <p className="text-xs text-[#64748B]">
                              {stu?.branch} • CGPA {stu?.cgpa} • {op?.title}
                            </p>
                          </div>
                        </div>
                        <StatusBadge status={app.status} />
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setPanelAppId(app.id)}
                        >
                          View Profile
                        </Button>
                        {app.status === 'Applied' && (
                          <Button
                            type="button"
                            variant="primary"
                            size="sm"
                            onClick={() => updateApplicationStatus(app.id, 'Shortlisted')}
                          >
                            Shortlist
                          </Button>
                        )}
                        {isActionable && (
                          <Button
                            type="button"
                            variant="danger"
                            size="sm"
                            onClick={() => setRejectTargetIds([app.id])}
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

          {/* Profile Side Panel */}
          {panelApp && panelStudent && (
            <aside
              aria-label="Candidate profile panel"
              className="lg:col-span-5 bg-white rounded-2xl border border-[#E7EAF0] p-6 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] space-y-4 lg:sticky lg:top-[104px]"
            >
              <div className="flex items-start justify-between gap-2 border-b border-[#E7EAF0] pb-3">
                <div>
                  <h3 className="text-xl font-bold text-[#002068]">
                    {panelStudent.name}
                  </h3>
                  <p className="text-xs text-[#64748B]">
                    {panelStudent.prn} • {panelStudent.branch} • {panelStudent.email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPanelAppId(null)}
                  aria-label="Close profile side panel"
                  className="p-1.5 rounded-lg text-[#64748B] hover:bg-[#EEF4FF]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#64748B]">
                  Applied for: <strong className="text-[#002068]">{panelOpening?.title}</strong>
                </span>
                <StatusBadge status={panelApp.status} />
              </div>

              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="bg-[#F8F9FF] rounded-xl border border-[#E7EAF0] p-2.5">
                  <p className="text-[11px] font-semibold uppercase text-[#64748B]">CGPA</p>
                  <p className="text-lg font-bold text-[#002068]">{panelStudent.cgpa}</p>
                </div>
                <div className="bg-[#F8F9FF] rounded-xl border border-[#E7EAF0] p-2.5">
                  <p className="text-[11px] font-semibold uppercase text-[#64748B]">Backlogs</p>
                  <p className="text-lg font-bold text-[#002068]">{panelStudent.backlogs}</p>
                </div>
                <div className="bg-[#F8F9FF] rounded-xl border border-[#E7EAF0] p-2.5">
                  <p className="text-[11px] font-semibold uppercase text-[#64748B]">Verified</p>
                  <p className="text-sm font-bold text-[#15803D] mt-1">{panelStudent.status}</p>
                </div>
              </div>

              <div>
                <p className="text-xs font-bold uppercase text-[#64748B] mb-1.5">Skills</p>
                <div className="flex flex-wrap gap-1.5">
                  {panelStudent.skills.map((sk) => (
                    <span
                      key={sk}
                      className="bg-[#EEF4FF] text-[#002068] rounded-full px-2.5 py-0.5 text-xs font-semibold"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>

              {panelResume && (
                <div className="bg-[#F8F9FF] rounded-xl border border-[#E7EAF0] p-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="w-4 h-4 text-[#0037b3] shrink-0" aria-hidden="true" />
                    <span className="text-xs font-bold text-[#002068] truncate">
                      {panelResume.fileName}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      const { openedPdf } = await openResumeFile(panelStudent.id, panelResume);
                      if (!openedPdf) {
                        setResumePreview({ student: panelStudent, resume: panelResume });
                      }
                    }}
                    className="text-xs font-semibold text-[#0037b3] underline shrink-0"
                  >
                    Preview Resume
                  </button>
                </div>
              )}

              <div className="pt-3 border-t border-[#E7EAF0] flex items-center gap-2">
                {panelApp.status === 'Applied' && (
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    className="flex-1"
                    onClick={() => updateApplicationStatus(panelApp.id, 'Shortlisted')}
                  >
                    Shortlist Candidate
                  </Button>
                )}
                {['Applied', 'Shortlisted'].includes(panelApp.status) && (
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    className="flex-1"
                    onClick={() => setRejectTargetIds([panelApp.id])}
                  >
                    Reject
                  </Button>
                )}
              </div>
            </aside>
          )}
        </div>
      </div>

      {/* Reject Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(rejectTargetIds)}
        title={`Reject ${rejectTargetIds?.length || 0} Applicant(s)?`}
        message="Rejected candidates will be notified and removed from further hiring rounds."
        confirmLabel="Confirm Rejection"
        onConfirm={() => {
          if (rejectTargetIds) {
            updateApplicationStatus(rejectTargetIds, 'Rejected');
            setSelectedIds((prev) => prev.filter((id) => !rejectTargetIds.includes(id)));
          }
        }}
        onClose={() => setRejectTargetIds(null)}
      />

      {/* Resume Preview Modal */}
      <Modal
        open={Boolean(resumePreview)}
        onClose={() => setResumePreview(null)}
        title={resumePreview?.resume.fileName || 'Resume Preview'}
        maxWidth="max-w-lg"
      >
        {resumePreview && (
          <>
            <div className="bg-[#F8F9FF] rounded-xl border border-[#E7EAF0] p-4 space-y-2 text-sm">
              <p className="font-bold text-[#002068]">
                {resumePreview.student.name} ({resumePreview.student.prn})
              </p>
              <p className="text-xs text-[#64748B]">
                {resumePreview.student.branch} • CGPA {resumePreview.student.cgpa} • Batch{' '}
                {resumePreview.student.graduationYear}
              </p>
              <p className="text-xs text-[#374151] pt-2">
                <strong>Skills:</strong> {resumePreview.student.skills.join(', ')}
              </p>
            </div>
            <div className="flex justify-end">
              <Button variant="primary" size="sm" onClick={() => setResumePreview(null)}>
                Close
              </Button>
            </div>
          </>
        )}
      </Modal>
    </PortalLayout>
  );
}
