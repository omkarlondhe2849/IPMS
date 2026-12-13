import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, Briefcase, MapPin, ArrowRight } from 'lucide-react';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Button } from '../../components/ui/Button';
import {
  DataStateWrapper,
  ListStateToolbar,
  useListState,
} from '../../components/ui/DataStateWrapper';
import { useIPMS } from '../../context/IPMSContext';
import { evaluateEligibility, formatDeadlineCountdown } from '../../utils/eligibility';

export function StudentOpportunities() {
  const { activeStudent, openings, companies, applications, settings } = useIPMS();
  const { loading, error, reload, triggerError } = useListState(true);

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [companyFilter, setCompanyFilter] = useState('All');
  const [branchFilter, setBranchFilter] = useState('All');
  const [eligibilityFilter, setEligibilityFilter] = useState('All');

  const approvedOpenings = useMemo(
    () => openings.filter((o) => o.approvalStatus === 'Approved'),
    [openings]
  );

  const filtered = useMemo(() => {
    return approvedOpenings.filter((op) => {
      const cmp = companies.find((c) => c.id === op.companyId);
      const { eligible } = evaluateEligibility(activeStudent, op);

      if (typeFilter !== 'All' && op.type !== typeFilter) return false;
      if (companyFilter !== 'All' && op.companyId !== companyFilter) return false;
      if (
        branchFilter !== 'All' &&
        !op.eligibility.allowedBranches.includes(branchFilter)
      ) {
        return false;
      }
      if (eligibilityFilter === 'Eligible' && !eligible) return false;
      if (eligibilityFilter === 'Not Eligible' && eligible) return false;

      if (search.trim()) {
        const q = search.toLowerCase();
        const matchTitle = op.title.toLowerCase().includes(q);
        const matchCompany = cmp?.name.toLowerCase().includes(q);
        const matchLoc = op.location.toLowerCase().includes(q);
        if (!matchTitle && !matchCompany && !matchLoc) return false;
      }
      return true;
    });
  }, [
    approvedOpenings,
    companies,
    activeStudent,
    typeFilter,
    companyFilter,
    branchFilter,
    eligibilityFilter,
    search,
  ]);

  const resetFilters = () => {
    setSearch('');
    setTypeFilter('All');
    setCompanyFilter('All');
    setBranchFilter('All');
    setEligibilityFilter('All');
  };

  return (
    <PortalLayout role="Student" title="Opportunities">
      <div className="space-y-6">
        {/* Search & Filters Card */}
        <section
          aria-label="Filter opportunities"
          className="bg-white rounded-2xl border border-[#E7EAF0] p-5 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] space-y-4"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-[#002068]">
                Approved Campus Openings ({filtered.length})
              </h2>
              <p className="text-sm text-[#6B7280]">
                Showing TPO-approved drives with live eligibility evaluation for {activeStudent.name}.
              </p>
            </div>
            <ListStateToolbar
              onRefresh={reload}
              onSimulateError={() => triggerError()}
              hasError={Boolean(error)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="lg:col-span-2 relative">
              <label htmlFor="opp-search" className="sr-only">
                Search openings
              </label>
              <Search
                className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                id="opp-search"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search role, company, or location..."
                className="w-full rounded-lg border border-[#E5E7EB] pl-9 pr-3 py-2 text-sm text-[#374151] focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
              />
            </div>

            <div>
              <label htmlFor="opp-type" className="sr-only">
                Opening Type
              </label>
              <select
                id="opp-type"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#374151] bg-white focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
              >
                <option value="All">All Types</option>
                <option value="Placement">Placement</option>
                <option value="Internship">Internship</option>
              </select>
            </div>

            <div>
              <label htmlFor="opp-company" className="sr-only">
                Company
              </label>
              <select
                id="opp-company"
                value={companyFilter}
                onChange={(e) => setCompanyFilter(e.target.value)}
                className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#374151] bg-white focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
              >
                <option value="All">All Companies</option>
                {companies
                  .filter((c) => c.status === 'Approved')
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <select
                aria-label="Filter by allowed branch"
                value={branchFilter}
                onChange={(e) => setBranchFilter(e.target.value)}
                className="w-full rounded-lg border border-[#E5E7EB] px-2.5 py-2 text-sm text-[#374151] bg-white focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
              >
                <option value="All">All Branches</option>
                {settings.branches.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by eligibility"
                value={eligibilityFilter}
                onChange={(e) => setEligibilityFilter(e.target.value)}
                className="w-full rounded-lg border border-[#E5E7EB] px-2.5 py-2 text-sm text-[#374151] bg-white focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
              >
                <option value="All">All Status</option>
                <option value="Eligible">Eligible</option>
                <option value="Not Eligible">Not Eligible</option>
              </select>
            </div>
          </div>
        </section>

        {/* Opportunities Grid */}
        <DataStateWrapper
          loading={loading}
          error={error}
          onRetry={reload}
          isEmpty={filtered.length === 0}
          emptyIcon={Briefcase}
          emptyTitle="No matching openings found"
          emptyDescription="No approved openings match your current filters. Clear filters to view all openings."
          emptyAction={
            <Button variant="outline" size="sm" onClick={resetFilters}>
              Reset Filters
            </Button>
          }
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filtered.map((op) => {
              const cmp = companies.find((c) => c.id === op.companyId);
              const { eligible } = evaluateEligibility(activeStudent, op);
              const existingApp = applications.find(
                (a) =>
                  a.studentId === activeStudent.id &&
                  a.openingId === op.id &&
                  a.status !== 'Withdrawn'
              );

              return (
                <article
                  key={op.id}
                  className="bg-white rounded-2xl border border-[#E7EAF0] p-5 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] hover:shadow-md motion-safe:transition-shadow duration-200 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                            {cmp?.name}
                          </span>
                          <span className="rounded-full bg-[#EEF4FF] text-[#002068] px-2.5 py-0.5 text-xs font-semibold">
                            {op.type}
                          </span>
                        </div>
                        <h3 className="mt-1.5 text-xl font-bold text-[#002068]">
                          {op.title}
                        </h3>
                      </div>
                      <StatusBadge status={eligible ? 'Eligible' : 'Not Eligible'} />
                    </div>

                    <p className="mt-2 text-sm text-[#6B7280] line-clamp-2">
                      {op.description}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-semibold text-[#374151]">
                      <span className="bg-[#F8F9FF] border border-[#E7EAF0] rounded-lg px-2.5 py-1">
                        Package: {op.packageLabel}
                      </span>
                      <span className="inline-flex items-center gap-1 bg-[#F8F9FF] border border-[#E7EAF0] rounded-lg px-2.5 py-1">
                        <MapPin className="w-3.5 h-3.5 text-[#64748B]" aria-hidden="true" />
                        {op.location}
                      </span>
                      <span className="bg-[#F8F9FF] border border-[#E7EAF0] rounded-lg px-2.5 py-1">
                        Branches: {op.eligibility.allowedBranches.join(', ')}
                      </span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#E7EAF0] flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[#EA580C]">
                        ◷ {formatDeadlineCountdown(op.deadline)}
                      </span>
                      {existingApp && <StatusBadge status={existingApp.status} />}
                    </div>

                    <Link
                      to={`/student/opportunities/${op.id}`}
                      className="bg-[#1a3c6e] text-white hover:bg-[#15305a] px-4 py-2 rounded text-sm font-medium shadow-xl motion-safe:transition-colors duration-200 inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037b3]"
                    >
                      View Checklist &amp; Apply
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </DataStateWrapper>
      </div>
    </PortalLayout>
  );
}
