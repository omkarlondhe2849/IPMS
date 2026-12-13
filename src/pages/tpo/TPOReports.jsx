import React, { useState, useMemo } from 'react';
import { Download, BarChart3 } from 'lucide-react';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Button } from '../../components/ui/Button';
import {
  DataStateWrapper,
  ListStateToolbar,
  useListState,
} from '../../components/ui/DataStateWrapper';
import { useIPMS } from '../../context/IPMSContext';

const PIE_COLORS = ['#002068', '#0037b3', '#15803D', '#EA580C', '#64748B'];

export function TPOReports() {
  const { applications, students, openings, companies, settings, addToast } = useIPMS();
  const { loading, error, reload, triggerError } = useListState(true);

  const [yearFilter, setYearFilter] = useState('All');
  const [branchFilter, setBranchFilter] = useState('All');
  const [companyFilter, setCompanyFilter] = useState('All');

  const rows = useMemo(() => {
    return applications
      .map((app) => {
        const stu = students.find((s) => s.id === app.studentId);
        const op = openings.find((o) => o.id === app.openingId);
        const cmp = companies.find((c) => c.id === op?.companyId);
        return { app, stu, op, cmp };
      })
      .filter(({ stu, cmp }) => {
        if (!stu || !cmp) return false;
        if (yearFilter !== 'All' && Number(stu.graduationYear) !== Number(yearFilter))
          return false;
        if (branchFilter !== 'All' && stu.branch !== branchFilter) return false;
        if (companyFilter !== 'All' && cmp.id !== companyFilter) return false;
        return true;
      });
  }, [applications, students, openings, companies, yearFilter, branchFilter, companyFilter]);

  // Bar Chart Data: Applications & Offers by Branch
  const branchStats = useMemo(() => {
    return settings.branches.map((branch) => {
      const branchRows = rows.filter((r) => r.stu.branch === branch);
      const offered = branchRows.filter((r) =>
        ['Offered', 'Offer Accepted'].includes(r.app.status)
      ).length;
      return {
        branch,
        total: branchRows.length,
        offered,
      };
    });
  }, [rows, settings.branches]);

  const maxBranchTotal = Math.max(1, ...branchStats.map((b) => b.total));

  // Pie Chart Data: Application Outcomes
  const statusBuckets = useMemo(() => {
    const groups = [
      {
        label: 'Offered / Accepted',
        count: rows.filter((r) => ['Offered', 'Offer Accepted'].includes(r.app.status)).length,
      },
      {
        label: 'In Progress',
        count: rows.filter((r) =>
          ['Applied', 'Shortlisted', 'Interview Scheduled', 'Selected'].includes(r.app.status)
        ).length,
      },
      {
        label: 'Rejected / Declined',
        count: rows.filter((r) =>
          ['Rejected', 'Offer Declined', 'Withdrawn'].includes(r.app.status)
        ).length,
      },
    ].filter((g) => g.count > 0);
    return groups;
  }, [rows]);

  const totalPie = Math.max(1, statusBuckets.reduce((s, b) => s + b.count, 0));

  const pieSlices = useMemo(() => {
    let cumulative = 0;
    return statusBuckets.map((bucket, idx) => {
      const pct = bucket.count / totalPie;
      const startAngle = cumulative * 2 * Math.PI;
      cumulative += pct;
      const endAngle = cumulative * 2 * Math.PI;
      const x1 = 60 + 50 * Math.cos(startAngle - Math.PI / 2);
      const y1 = 60 + 50 * Math.sin(startAngle - Math.PI / 2);
      const x2 = 60 + 50 * Math.cos(endAngle - Math.PI / 2);
      const y2 = 60 + 50 * Math.sin(endAngle - Math.PI / 2);
      const largeArc = pct > 0.5 ? 1 : 0;
      const d =
        pct >= 0.999
          ? 'M 60 10 A 50 50 0 1 1 59.99 10 Z'
          : `M 60 60 L ${x1} ${y1} A 50 50 0 ${largeArc} 1 ${x2} ${y2} Z`;
      return {
        ...bucket,
        pct: Math.round(pct * 100),
        color: PIE_COLORS[idx % PIE_COLORS.length],
        d,
      };
    });
  }, [statusBuckets, totalPie]);

  const handleExportCsv = () => {
    const header = [
      'Application ID',
      'Student Name',
      'PRN',
      'Branch',
      'Batch',
      'CGPA',
      'Company',
      'Role',
      'Package',
      'Status',
      'Applied Date',
    ];
    const csvRows = rows.map(({ app, stu, op, cmp }) => [
      app.id,
      stu.name,
      stu.prn,
      stu.branch,
      stu.graduationYear,
      stu.cgpa,
      cmp.name,
      op?.title || '',
      op?.packageLabel || '',
      app.status,
      app.appliedAt,
    ]);
    const csv = [header, ...csvRows]
      .map((line) => line.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `IPMS_Placement_Report_${yearFilter}_${branchFilter}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    addToast(`Exported ${rows.length} rows to CSV.`, 'success');
  };

  return (
    <PortalLayout role="TPO" title="Placement Reports">
      <div className="space-y-6">
        {/* Filters & Export */}
        <section className="bg-white rounded-2xl border border-[#E7EAF0] p-5 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-[#002068]">
                Placement Analytics &amp; Reports
              </h2>
              <p className="text-sm text-[#6B7280]">
                Filter by academic year, branch, and company, then export matching CSV data.
              </p>
            </div>
            <ListStateToolbar
              onRefresh={reload}
              onSimulateError={() => triggerError()}
              hasError={Boolean(error)}
              extra={
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={handleExportCsv}
                  disabled={rows.length === 0}
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  Export CSV
                </Button>
              }
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="rep-year" className="block text-xs font-semibold text-[#64748B] mb-1">
                Academic Year
              </label>
              <select
                id="rep-year"
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
                className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
              >
                <option value="All">All Years</option>
                {settings.academicYears.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="rep-branch" className="block text-xs font-semibold text-[#64748B] mb-1">
                Branch
              </label>
              <select
                id="rep-branch"
                value={branchFilter}
                onChange={(e) => setBranchFilter(e.target.value)}
                className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
              >
                <option value="All">All Branches</option>
                {settings.branches.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="rep-company" className="block text-xs font-semibold text-[#64748B] mb-1">
                Company
              </label>
              <select
                id="rep-company"
                value={companyFilter}
                onChange={(e) => setCompanyFilter(e.target.value)}
                className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
              >
                <option value="All">All Companies</option>
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        <DataStateWrapper
          loading={loading}
          error={error}
          onRetry={reload}
          isEmpty={rows.length === 0}
          emptyIcon={BarChart3}
          emptyTitle="No report data for selected filters"
          emptyDescription="Reset the year, branch, or company filters to generate analytics."
        >
          <div className="space-y-6">
            {/* Bar & Pie Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Bar Chart */}
              <section className="bg-white rounded-2xl border border-[#E7EAF0] p-6 shadow-[0px_2px_12px_rgba(0,0,0,0.04)]">
                <h3 className="text-xl font-bold text-[#002068]">
                  Applications vs. Offers by Branch
                </h3>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Comparison across {settings.branches.join(', ')}
                </p>

                <div className="mt-6 space-y-4">
                  {branchStats.map((item) => (
                    <div key={item.branch} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-[#002068]">{item.branch}</span>
                        <span className="text-[#64748B]">
                          {item.total} applications • {item.offered} offered
                        </span>
                      </div>
                      <div className="space-y-1">
                        <div className="w-full h-3 rounded-full bg-[#EEF4FF] overflow-hidden">
                          <div
                            className="h-full bg-[#0037b3] rounded-full"
                            style={{ width: `${(item.total / maxBranchTotal) * 100}%` }}
                          />
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-[#ECFDF3] overflow-hidden">
                          <div
                            className="h-full bg-[#15803D] rounded-full"
                            style={{ width: `${(item.offered / maxBranchTotal) * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-5 pt-3 border-t border-[#E7EAF0] flex items-center gap-5 text-xs font-semibold text-[#374151]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-[#0037b3] inline-block" /> Total Applications
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-[#15803D] inline-block" /> Offers / Accepted
                  </span>
                </div>
              </section>

              {/* Pie Chart */}
              <section className="bg-white rounded-2xl border border-[#E7EAF0] p-6 shadow-[0px_2px_12px_rgba(0,0,0,0.04)]">
                <h3 className="text-xl font-bold text-[#002068]">
                  Outcome Distribution
                </h3>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Proportional breakdown of {rows.length} filtered application(s)
                </p>

                <div className="mt-6 flex flex-col sm:flex-row items-center gap-6">
                  <svg
                    viewBox="0 0 120 120"
                    className="w-40 h-40 shrink-0"
                    role="img"
                    aria-label="Application outcome pie chart"
                  >
                    {pieSlices.map((slice) => (
                      <path key={slice.label} d={slice.d} fill={slice.color} />
                    ))}
                    <circle cx="60" cy="60" r="26" fill="#ffffff" />
                    <text
                      x="60"
                      y="64"
                      textAnchor="middle"
                      className="fill-[#002068] text-sm font-bold"
                    >
                      {rows.length}
                    </text>
                  </svg>

                  <ul className="space-y-2.5 flex-1 w-full">
                    {pieSlices.map((slice) => (
                      <li
                        key={slice.label}
                        className="flex items-center justify-between gap-2 text-sm bg-[#F8F9FF] rounded-xl px-3.5 py-2 border border-[#E7EAF0]"
                      >
                        <span className="flex items-center gap-2 font-semibold text-[#002068]">
                          <span
                            className="w-3 h-3 rounded-full inline-block shrink-0"
                            style={{ backgroundColor: slice.color }}
                          />
                          {slice.label}
                        </span>
                        <span className="font-bold text-[#374151]">
                          {slice.count} ({slice.pct}%)
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            </div>

            {/* Matching Data Table */}
            <div className="hidden md:block bg-white rounded-2xl border border-[#E7EAF0] shadow-[0px_2px_12px_rgba(0,0,0,0.04)] overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8F9FF] border-b border-[#E7EAF0] text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                    <th className="py-3.5 px-5">Student</th>
                    <th className="py-3.5 px-4">Branch / Year</th>
                    <th className="py-3.5 px-4">Company</th>
                    <th className="py-3.5 px-4">Role &amp; Package</th>
                    <th className="py-3.5 px-5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7EAF0] text-sm">
                  {rows.map(({ app, stu, op, cmp }) => (
                    <tr key={app.id} className="hover:bg-[#F8F9FF]">
                      <td className="py-3.5 px-5 font-bold text-[#002068]">
                        {stu.name} <span className="text-xs font-normal text-[#64748B]">({stu.cgpa})</span>
                      </td>
                      <td className="py-3.5 px-4 text-[#374151]">
                        {stu.branch} • {stu.graduationYear}
                      </td>
                      <td className="py-3.5 px-4 text-[#374151]">{cmp.name}</td>
                      <td className="py-3.5 px-4 text-[#002068] font-semibold">
                        {op?.title} ({op?.packageLabel})
                      </td>
                      <td className="py-3.5 px-5">
                        <StatusBadge status={app.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card Reflow */}
            <div className="md:hidden space-y-3">
              {rows.map(({ app, stu, op, cmp }) => (
                <div
                  key={app.id}
                  className="bg-white rounded-2xl border border-[#E7EAF0] p-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-[#002068]">{stu.name}</p>
                    <StatusBadge status={app.status} />
                  </div>
                  <p className="text-xs text-[#64748B]">
                    {stu.branch} • Batch {stu.graduationYear} • CGPA {stu.cgpa}
                  </p>
                  <p className="text-sm font-semibold text-[#374151]">
                    {cmp.name} — {op?.title} ({op?.packageLabel})
                  </p>
                </div>
              ))}
            </div>
          </div>
        </DataStateWrapper>
      </div>
    </PortalLayout>
  );
}
