import React, { useState, useMemo } from 'react';
import { ClipboardCheck, Search } from 'lucide-react';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { StatusBadge } from '../../components/ui/StatusBadge';
import {
  DataStateWrapper,
  ListStateToolbar,
  useListState,
} from '../../components/ui/DataStateWrapper';
import { useIPMS } from '../../context/IPMSContext';

export function TPOApplicationsOverview() {
  const { applications, students, openings, companies, offers } = useIPMS();
  const { loading, error, reload, triggerError } = useListState(true);

  const [companyFilter, setCompanyFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    return applications.filter((app) => {
      const op = openings.find((o) => o.id === app.openingId);
      const stu = students.find((s) => s.id === app.studentId);
      const cmp = companies.find((c) => c.id === op?.companyId);

      if (companyFilter !== 'All' && cmp?.id !== companyFilter) return false;
      if (statusFilter !== 'All' && app.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        if (
          !stu?.name.toLowerCase().includes(q) &&
          !op?.title.toLowerCase().includes(q) &&
          !stu?.prn.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [applications, openings, students, companies, companyFilter, statusFilter, search]);

  return (
    <PortalLayout role="TPO" title="Applications & Offers Overview">
      <div className="space-y-6">
        <section className="bg-white rounded-2xl border border-[#E7EAF0] p-5 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-[#002068]">
                Institute-wide Applications &amp; Offers ({filtered.length})
              </h2>
              <p className="text-sm text-[#6B7280]">
                Live cross-company visibility across all application stages and offer responses.
              </p>
            </div>
            <ListStateToolbar
              onRefresh={reload}
              onSimulateError={() => triggerError()}
              hasError={Boolean(error)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="relative">
              <Search
                className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="text"
                aria-label="Search student, PRN, or role"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search student, PRN, or role..."
                className="w-full rounded-lg border border-[#E5E7EB] pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
              />
            </div>

            <select
              aria-label="Filter by company"
              value={companyFilter}
              onChange={(e) => setCompanyFilter(e.target.value)}
              className="rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
            >
              <option value="All">All Companies</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by application status"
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
              <option value="Offer Accepted">Offer Accepted</option>
              <option value="Offer Declined">Offer Declined</option>
              <option value="Withdrawn">Withdrawn</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </section>

        <DataStateWrapper
          loading={loading}
          error={error}
          onRetry={reload}
          isEmpty={filtered.length === 0}
          emptyIcon={ClipboardCheck}
          emptyTitle="No matching applications"
          emptyDescription="Adjust the company, status, or search filter to view records."
        >
          {/* Desktop Table */}
          <div className="hidden md:block bg-white rounded-2xl border border-[#E7EAF0] shadow-[0px_2px_12px_rgba(0,0,0,0.04)] overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8F9FF] border-b border-[#E7EAF0] text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                  <th className="py-3.5 px-5">Student</th>
                  <th className="py-3.5 px-4">Company &amp; Role</th>
                  <th className="py-3.5 px-4">CGPA</th>
                  <th className="py-3.5 px-4">Applied On</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5">Offer Package</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7EAF0] text-sm">
                {filtered.map((app) => {
                  const stu = students.find((s) => s.id === app.studentId);
                  const op = openings.find((o) => o.id === app.openingId);
                  const cmp = companies.find((c) => c.id === op?.companyId);
                  const ofr = offers.find((o) => o.applicationId === app.id);

                  return (
                    <tr key={app.id} className="hover:bg-[#F8F9FF]">
                      <td className="py-3.5 px-5">
                        <p className="font-bold text-[#002068]">{stu?.name}</p>
                        <p className="text-xs text-[#64748B]">
                          {stu?.branch} • {stu?.prn}
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-[#002068]">{op?.title}</p>
                        <p className="text-xs text-[#64748B]">{cmp?.name}</p>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-[#374151]">
                        {stu?.cgpa}
                      </td>
                      <td className="py-3.5 px-4 text-[#64748B]">{app.appliedAt}</td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={app.status} />
                      </td>
                      <td className="py-3.5 px-5 font-semibold text-[#002068]">
                        {ofr ? ofr.packageLabel : op?.packageLabel}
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
              const op = openings.find((o) => o.id === app.openingId);
              const cmp = companies.find((c) => c.id === op?.companyId);
              return (
                <article
                  key={app.id}
                  className="bg-white rounded-2xl border border-[#E7EAF0] p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-[#002068]">{stu?.name}</p>
                      <p className="text-xs text-[#64748B]">
                        {stu?.branch} • CGPA {stu?.cgpa}
                      </p>
                    </div>
                    <StatusBadge status={app.status} />
                  </div>
                  <p className="text-sm font-semibold text-[#374151]">
                    {op?.title} — {cmp?.name}
                  </p>
                  <p className="text-xs text-[#64748B]">
                    Applied {app.appliedAt} • {op?.packageLabel}
                  </p>
                </article>
              );
            })}
          </div>
        </DataStateWrapper>
      </div>
    </PortalLayout>
  );
}
