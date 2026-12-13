import React, { useState, useMemo } from 'react';
import { ShieldAlert, Search } from 'lucide-react';
import { PortalLayout } from '../../components/layout/PortalLayout';
import {
  DataStateWrapper,
  ListStateToolbar,
  useListState,
} from '../../components/ui/DataStateWrapper';
import { useIPMS } from '../../context/IPMSContext';

export function AdminAuditLogs() {
  const { auditLogs } = useIPMS();
  const { loading, error, reload, triggerError } = useListState(true);

  const [userSearch, setUserSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('All');

  const actionTypes = useMemo(
    () => Array.from(new Set(auditLogs.map((l) => l.actionType))),
    [auditLogs]
  );

  const filtered = useMemo(() => {
    return auditLogs.filter((log) => {
      if (actionFilter !== 'All' && log.actionType !== actionFilter) return false;
      if (userSearch.trim()) {
        const q = userSearch.toLowerCase();
        if (
          !log.actor.toLowerCase().includes(q) &&
          !log.target.toLowerCase().includes(q) &&
          !log.details.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [auditLogs, actionFilter, userSearch]);

  return (
    <PortalLayout role="Admin" title="Audit Logs">
      <div className="space-y-6">
        <section className="bg-white rounded-2xl border border-[#E7EAF0] p-5 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-[#002068]">
                Read-Only System Audit Trail ({filtered.length})
              </h2>
              <p className="text-sm text-[#6B7280]">
                Immutable activity log across Student, Recruiter, TPO, and Admin actions.
              </p>
            </div>
            <ListStateToolbar
              onRefresh={reload}
              onSimulateError={() => triggerError()}
              hasError={Boolean(error)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2 relative">
              <Search
                className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="text"
                aria-label="Filter audit logs by user or target"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Filter by actor, target, or description..."
                className="w-full rounded-lg border border-[#E5E7EB] pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
              />
            </div>

            <select
              aria-label="Filter by action type"
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
            >
              <option value="All">All Action Types</option>
              {actionTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
        </section>

        <DataStateWrapper
          loading={loading}
          error={error}
          onRetry={reload}
          isEmpty={filtered.length === 0}
          emptyIcon={ShieldAlert}
          emptyTitle="No matching audit events"
          emptyDescription="Adjust the user or action type filter to view recorded events."
        >
          {/* Desktop Table */}
          <div className="hidden md:block bg-white rounded-2xl border border-[#E7EAF0] shadow-[0px_2px_12px_rgba(0,0,0,0.04)] overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8F9FF] border-b border-[#E7EAF0] text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                  <th className="py-3.5 px-5">Timestamp</th>
                  <th className="py-3.5 px-4">User / Actor</th>
                  <th className="py-3.5 px-4">Action Type</th>
                  <th className="py-3.5 px-4">Target</th>
                  <th className="py-3.5 px-5">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7EAF0] text-sm">
                {filtered.map((log) => (
                  <tr key={log.id} className="hover:bg-[#F8F9FF]">
                    <td className="py-3.5 px-5 text-xs font-semibold text-[#64748B] whitespace-nowrap">
                      {log.timestamp}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#002068]">
                      {log.actor}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="bg-[#EEF4FF] text-[#002068] rounded-lg px-2.5 py-1 text-xs font-semibold whitespace-nowrap">
                        {log.actionType}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-[#374151]">
                      {log.target}
                    </td>
                    <td className="py-3.5 px-5 text-[#6B7280]">{log.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card Reflow */}
          <div className="md:hidden space-y-3">
            {filtered.map((log) => (
              <article
                key={log.id}
                className="bg-white rounded-2xl border border-[#E7EAF0] p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="bg-[#EEF4FF] text-[#002068] rounded-lg px-2 py-0.5 text-[11px] font-bold">
                    {log.actionType}
                  </span>
                  <span className="text-xs text-[#64748B]">{log.timestamp}</span>
                </div>
                <p className="font-bold text-[#002068] text-sm">{log.actor}</p>
                <p className="text-xs font-semibold text-[#374151]">{log.target}</p>
                <p className="text-xs text-[#6B7280]">{log.details}</p>
              </article>
            ))}
          </div>
        </DataStateWrapper>
      </div>
    </PortalLayout>
  );
}
