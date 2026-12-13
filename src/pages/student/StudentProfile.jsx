import React, { useState, useEffect } from 'react';
import { Upload, FileText, Trash2, CheckCircle2, Plus, X, Eye } from 'lucide-react';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Modal } from '../../components/ui/Modal';
import { useIPMS } from '../../context/IPMSContext';

export function StudentProfile() {
  const {
    activeStudent,
    settings,
    updateStudentProfile,
    addStudentResume,
    setActiveResume,
    deleteStudentResume,
    openResumeFile,
    addToast,
  } = useIPMS();

  const [form, setForm] = useState({
    name: activeStudent.name,
    phone: activeStudent.phone || '',
    branch: activeStudent.branch,
    graduationYear: activeStudent.graduationYear,
    cgpa: activeStudent.cgpa,
    backlogs: activeStudent.backlogs,
    skills: activeStudent.skills || [],
    semesterCgpas: activeStudent.semesterCgpas || [],
  });
  const [newSkill, setNewSkill] = useState('');
  const [errors, setErrors] = useState({});
  const [uploadError, setUploadError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [previewResume, setPreviewResume] = useState(null);

  useEffect(() => {
    setForm({
      name: activeStudent.name,
      phone: activeStudent.phone || '',
      branch: activeStudent.branch,
      graduationYear: activeStudent.graduationYear,
      cgpa: activeStudent.cgpa,
      backlogs: activeStudent.backlogs,
      skills: activeStudent.skills || [],
      semesterCgpas: activeStudent.semesterCgpas || [],
    });
    setErrors({});
    setUploadError('');
  }, [activeStudent]);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Full name is required.';
    if (form.cgpa === '' || Number(form.cgpa) < 0 || Number(form.cgpa) > 10) {
      nextErrors.cgpa = 'CGPA must be between 0.0 and 10.0.';
    }
    if (form.backlogs === '' || Number(form.backlogs) < 0) {
      nextErrors.backlogs = 'Active backlogs cannot be negative.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    updateStudentProfile(activeStudent.id, {
      name: form.name.trim(),
      phone: form.phone.trim(),
      branch: form.branch,
      graduationYear: Number(form.graduationYear),
      cgpa: Number(Number(form.cgpa).toFixed(2)),
      backlogs: Number(form.backlogs),
      skills: form.skills,
      semesterCgpas: form.semesterCgpas,
    });
  };

  const handleSemChange = (idx, val) => {
    const num = Math.max(0, Math.min(10, Number(val) || 0));
    const updated = form.semesterCgpas.map((row, i) =>
      i === idx ? { ...row, sgpa: num } : row
    );
    const avg =
      updated.length > 0
        ? Number(
            (updated.reduce((sum, r) => sum + Number(r.sgpa), 0) / updated.length).toFixed(2)
          )
        : form.cgpa;
    setForm((p) => ({ ...p, semesterCgpas: updated, cgpa: avg }));
  };

  const handleAddSkill = () => {
    const trimmed = newSkill.trim();
    if (!trimmed) return;
    if (form.skills.includes(trimmed)) {
      addToast('Skill is already listed.', 'info');
      return;
    }
    setForm((p) => ({ ...p, skills: [...p.skills, trimmed] }));
    setNewSkill('');
  };

  const handleRemoveSkill = (skill) => {
    setForm((p) => ({ ...p, skills: p.skills.filter((s) => s !== skill) }));
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setUploadError('Only PDF files are accepted.');
      addToast('Resume upload failed: only PDF files are accepted.', 'error');
      return;
    }

    const maxBytes = (settings.policies?.maxResumeSizeMb || 2) * 1024 * 1024;
    if (file.size > maxBytes) {
      setUploadError(`File exceeds maximum allowed size of ${settings.policies?.maxResumeSizeMb || 2} MB.`);
      addToast('Resume exceeds 2 MB size limit.', 'error');
      return;
    }

    setUploadError('');
    addStudentResume(activeStudent.id, {
      fileName: file.name,
      sizeKb: Math.max(12, Math.round(file.size / 1024)),
      rawFile: file,
    });
  };

  const handleSimulatedSampleUpload = () => {
    setUploadError('');
    const versionNum = (activeStudent.resumes?.length || 0) + 1;
    addStudentResume(activeStudent.id, {
      fileName: `${activeStudent.name.replace(/\s+/g, '_')}_Resume_v${versionNum}.pdf`,
      sizeKb: 428,
    });
  };

  return (
    <PortalLayout role="Student" title="Profile & Resume">
      <div className="space-y-6">
        {/* Verification Status Banner */}
        <div
          className={`rounded-2xl border p-5 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            activeStudent.status === 'Rejected'
              ? 'bg-[#FEE2E2] border-[#DC2626]'
              : activeStudent.status === 'Pending'
              ? 'bg-[#FFFBF0] border-[#EA580C]'
              : 'bg-white border-[#E7EAF0]'
          }`}
        >
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-xl font-bold text-[#002068]">
                TPO Verification Status
              </h2>
              <StatusBadge status={activeStudent.status} />
            </div>
            <p className="mt-1 text-sm text-[#374151]">
              {activeStudent.verificationComment ||
                (activeStudent.status === 'Pending'
                  ? 'Pending review by the Training & Placement Office.'
                  : 'Profile verified.')}
            </p>
          </div>
          <span className="text-xs font-semibold text-[#64748B]">
            PRN: {activeStudent.prn} • {activeStudent.email}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Personal & Academic Form */}
          <form
            onSubmit={handleSaveProfile}
            noValidate
            className="lg:col-span-7 bg-white rounded-2xl border border-[#E7EAF0] p-6 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] space-y-5"
          >
            <h2 className="text-xl font-bold text-[#002068]">
              Personal &amp; Academic Records
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="prof-name" className="block text-sm font-semibold text-[#374151] mb-1">
                  Full Name
                </label>
                <input
                  id="prof-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => {
                    setForm((p) => ({ ...p, name: e.target.value }));
                    if (errors.name) setErrors((p) => ({ ...p, name: '' }));
                  }}
                  aria-invalid={Boolean(errors.name)}
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#374151] focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                />
                {errors.name && (
                  <p className="mt-1 text-xs font-medium text-[#DC2626]">{errors.name}</p>
                )}
              </div>

              <div>
                <label htmlFor="prof-phone" className="block text-sm font-semibold text-[#374151] mb-1">
                  Phone Number
                </label>
                <input
                  id="prof-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  placeholder="+91 98230 00000"
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#374151] focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                />
              </div>

              <div>
                <label htmlFor="prof-branch" className="block text-sm font-semibold text-[#374151] mb-1">
                  Branch
                </label>
                <select
                  id="prof-branch"
                  value={form.branch}
                  onChange={(e) => setForm((p) => ({ ...p, branch: e.target.value }))}
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#374151] bg-white focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                >
                  {settings.branches.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="prof-grad" className="block text-sm font-semibold text-[#374151] mb-1">
                  Graduation Year
                </label>
                <select
                  id="prof-grad"
                  value={form.graduationYear}
                  onChange={(e) => setForm((p) => ({ ...p, graduationYear: Number(e.target.value) }))}
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#374151] bg-white focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                >
                  {settings.academicYears.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="prof-cgpa" className="block text-sm font-semibold text-[#374151] mb-1">
                  Overall CGPA (0–10)
                </label>
                <input
                  id="prof-cgpa"
                  type="number"
                  step="0.01"
                  value={form.cgpa}
                  onChange={(e) => {
                    setForm((p) => ({ ...p, cgpa: e.target.value }));
                    if (errors.cgpa) setErrors((p) => ({ ...p, cgpa: '' }));
                  }}
                  aria-invalid={Boolean(errors.cgpa)}
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#374151] focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                />
                {errors.cgpa && (
                  <p className="mt-1 text-xs font-medium text-[#DC2626]">{errors.cgpa}</p>
                )}
              </div>

              <div>
                <label htmlFor="prof-backlogs" className="block text-sm font-semibold text-[#374151] mb-1">
                  Active Backlogs
                </label>
                <input
                  id="prof-backlogs"
                  type="number"
                  min="0"
                  value={form.backlogs}
                  onChange={(e) => {
                    setForm((p) => ({ ...p, backlogs: e.target.value }));
                    if (errors.backlogs) setErrors((p) => ({ ...p, backlogs: '' }));
                  }}
                  aria-invalid={Boolean(errors.backlogs)}
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#374151] focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                />
                {errors.backlogs && (
                  <p className="mt-1 text-xs font-medium text-[#DC2626]">{errors.backlogs}</p>
                )}
              </div>
            </div>

            {/* Semester-wise SGPA */}
            <div className="pt-2 border-t border-[#E7EAF0]">
              <h3 className="text-sm font-bold text-[#002068] mb-3">
                Semester-wise SGPA Record
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {form.semesterCgpas.map((row, idx) => (
                  <div key={row.sem} className="bg-[#F8F9FF] rounded-xl border border-[#E7EAF0] p-2.5">
                    <label
                      htmlFor={`sem-sgpa-${idx}`}
                      className="block text-xs font-semibold text-[#64748B]"
                    >
                      {row.sem}
                    </label>
                    <input
                      id={`sem-sgpa-${idx}`}
                      type="number"
                      step="0.1"
                      min="0"
                      max="10"
                      value={row.sgpa}
                      onChange={(e) => handleSemChange(idx, e.target.value)}
                      className="mt-1 w-full rounded border border-[#E5E7EB] bg-white px-2 py-1 text-sm font-bold text-[#002068] focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Skills */}
            <div className="pt-2 border-t border-[#E7EAF0]">
              <label htmlFor="prof-skill-input" className="block text-sm font-bold text-[#002068] mb-2">
                Technical Skills
              </label>
              <div className="flex flex-wrap gap-2 mb-3">
                {form.skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 bg-[#EEF4FF] text-[#002068] rounded-full px-3 py-1 text-xs font-semibold"
                  >
                    <span>{skill}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill)}
                      aria-label={`Remove ${skill}`}
                      className="hover:text-[#DC2626] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037b3] rounded-full"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <input
                  id="prof-skill-input"
                  type="text"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSkill();
                    }
                  }}
                  placeholder="Add a skill (e.g. Docker)"
                  className="flex-1 rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#374151] focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                />
                <Button type="button" variant="outline" size="sm" onClick={handleAddSkill}>
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  Add
                </Button>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <Button type="submit" variant="primary" size="sm">
                Save Profile Changes
              </Button>
            </div>
          </form>

          {/* Resume Upload & Version History */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl border border-[#E7EAF0] p-6 shadow-[0px_2px_12px_rgba(0,0,0,0.04)]">
              <h2 className="text-xl font-bold text-[#002068]">Upload Resume (PDF)</h2>
              <p className="mt-1 text-sm text-[#6B7280]">
                Upload a PDF resume (maximum {settings.policies?.maxResumeSizeMb || 2} MB).
              </p>

              <div className="mt-4 border-2 border-dashed border-[#C4C5D5] rounded-xl bg-[#F8F9FF] p-5 text-center">
                <Upload className="w-8 h-8 text-[#0037b3] mx-auto" aria-hidden="true" />
                <p className="mt-2 text-sm font-semibold text-[#002068]">
                  Select PDF file from your device
                </p>
                <p className="text-xs text-[#64748B] mt-0.5">PDF only • Max 2 MB</p>

                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  <label className="bg-[#1a3c6e] text-white hover:bg-[#15305a] px-4 py-2 rounded text-sm font-medium shadow-xl cursor-pointer inline-flex items-center gap-2 focus-within:ring-2 focus-within:ring-[#0037b3]">
                    <span>Choose PDF</span>
                    <input
                      type="file"
                      accept=".pdf,application/pdf"
                      onChange={handleFileUpload}
                      className="sr-only"
                    />
                  </label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleSimulatedSampleUpload}
                  >
                    Upload Sample PDF
                  </Button>
                </div>

                {uploadError && (
                  <p className="mt-3 text-xs font-semibold text-[#DC2626]" role="alert">
                    {uploadError}
                  </p>
                )}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#E7EAF0] p-6 shadow-[0px_2px_12px_rgba(0,0,0,0.04)]">
              <h2 className="text-xl font-bold text-[#002068]">
                Resume Version History
              </h2>
              <p className="mt-1 text-sm text-[#6B7280]">
                Select which version is used by default when applying.
              </p>

              {activeStudent.resumes.length === 0 ? (
                <div className="mt-4 p-4 rounded-xl bg-[#F8F9FF] border border-[#E7EAF0] text-sm text-[#6B7280]">
                  No resumes uploaded yet. Upload a PDF above to apply for openings.
                </div>
              ) : (
                <ul className="mt-4 space-y-3">
                  {activeStudent.resumes.map((res) => (
                    <li
                      key={res.id}
                      className={`rounded-xl border p-3.5 flex items-start justify-between gap-3 ${
                        res.isActive
                          ? 'border-[#0037b3] bg-[#F8F9FF]'
                          : 'border-[#E7EAF0] bg-white'
                      }`}
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <FileText className="w-5 h-5 text-[#0037b3] mt-0.5 shrink-0" aria-hidden="true" />
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#002068] truncate">
                            {res.fileName}
                          </p>
                          <p className="text-xs text-[#64748B]">
                            {res.sizeKb} KB • Uploaded {res.uploadedAt}
                          </p>
                          {res.isActive && (
                            <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#15803D]">
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              Active Default
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={async () => {
                            const { openedPdf } = await openResumeFile(activeStudent.id, res);
                            if (!openedPdf) setPreviewResume(res);
                          }}
                          aria-label={`Preview ${res.fileName}`}
                          className="p-1.5 rounded border border-[#E5E7EB] text-[#002068] hover:bg-[#EEF4FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037b3]"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {!res.isActive && (
                          <button
                            type="button"
                            onClick={() => setActiveResume(activeStudent.id, res.id)}
                            className="px-2.5 py-1 rounded border border-[#1a3c6e] text-xs font-semibold text-[#1a3c6e] hover:bg-[#1a3c6e] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037b3]"
                          >
                            Set Active
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(res.id)}
                          aria-label={`Delete ${res.fileName}`}
                          className="p-1.5 rounded border border-[#E5E7EB] text-[#DC2626] hover:bg-[#FEE2E2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037b3]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Delete Resume Confirmation */}
      <ConfirmDialog
        open={Boolean(confirmDeleteId)}
        title="Delete Resume Version?"
        message="This resume version will be removed from your version history. You can undo right after removing."
        confirmLabel="Delete Resume"
        onConfirm={() => {
          if (confirmDeleteId) {
            deleteStudentResume(activeStudent.id, confirmDeleteId);
          }
        }}
        onClose={() => setConfirmDeleteId(null)}
      />

      {/* Lightweight Resume Preview Modal */}
      <Modal
        open={Boolean(previewResume)}
        onClose={() => setPreviewResume(null)}
        title={previewResume?.fileName || 'Resume Preview'}
        maxWidth="max-w-lg"
      >
        {previewResume && (
          <>
            <div className="bg-[#F8F9FF] border border-[#E7EAF0] rounded-xl p-5 space-y-3 text-sm text-[#374151]">
              <div className="flex justify-between border-b border-[#E7EAF0] pb-2">
                <div>
                  <p className="text-lg font-bold text-[#002068]">{activeStudent.name}</p>
                  <p className="text-xs text-[#64748B]">
                    {activeStudent.email} • {activeStudent.prn}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-[#002068]">CGPA: {activeStudent.cgpa}</p>
                  <p className="text-xs text-[#64748B]">{activeStudent.branch} • Batch {activeStudent.graduationYear}</p>
                </div>
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-[#64748B]">Key Skills</p>
                <p className="mt-1">{activeStudent.skills.join(' • ')}</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-[#64748B]">Document Metadata</p>
                <p className="mt-1 text-xs text-[#6B7280]">
                  PDF Document • {previewResume.sizeKb} KB • Uploaded {previewResume.uploadedAt}
                </p>
              </div>
            </div>
            <div className="pt-2 flex justify-end">
              <Button variant="primary" size="sm" onClick={() => setPreviewResume(null)}>
                Close Preview
              </Button>
            </div>
          </>
        )}
      </Modal>
    </PortalLayout>
  );
}
