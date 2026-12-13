import React, { useState, useMemo } from 'react';
import { Bell, CheckCheck, ChevronLeft, ChevronRight } from 'lucide-react';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { Button } from '../../components/ui/Button';
import {
  DataStateWrapper,
  ListStateToolbar,
  useListState,
} from '../../components/ui/DataStateWrapper';
import { useIPMS } from '../../context/IPMSContext';

const PAGE_SIZE = 4;

export function StudentNotifications() {
  const {
    activeStudent,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
  } = useIPMS();
  const { loading, error, reload, triggerError } = useListState(true);
  const [filter, setFilter] = useState('All');
  const [page, setPage] = useState(1);

  const myNotifs = useMemo(() => {
    return notifications
      .filter((n) => n.userId === activeStudent.id)
      .filter((n) => (filter === 'Unread' ? !n.read : true));
  }, [notifications, activeStudent.id, filter]);

  const totalPages = Math.max(1, Math.ceil(myNotifs.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = myNotifs.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const unreadCount = notifications.filter(
    (n) => n.userId === activeStudent.id && !n.read
  ).length;

  return (
    <PortalLayout role="Student" title="Notifications">
      <div className="space-y-6">
        <div className="bg-white rounded-2xl border border-[#E7EAF0] p-5 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#002068]">
              Inbox ({unreadCount} unread)
            </h2>
            <p className="text-sm text-[#6B7280]">
              Alerts from TPO verification, interview scheduling, and offer updates.
            </p>
          </div>
          <ListStateToolbar
            onRefresh={reload}
            onSimulateError={() => triggerError()}
            hasError={Boolean(error)}
            extra={
              <div className="flex items-center gap-2">
                <select
                  aria-label="Filter notifications"
                  value={filter}
                  onChange={(e) => {
                    setFilter(e.target.value);
                    setPage(1);
                  }}
                  className="rounded-lg border border-[#E5E7EB] px-3 py-1.5 text-xs font-semibold text-[#374151] bg-white focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                >
                  <option value="All">All Notifications</option>
                  <option value="Unread">Unread Only</option>
                </select>
                {unreadCount > 0 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => markAllNotificationsRead(activeStudent.id)}
                  >
                    <CheckCheck className="w-4 h-4" aria-hidden="true" />
                    Mark all read
                  </Button>
                )}
              </div>
            }
          />
        </div>

        <DataStateWrapper
          loading={loading}
          error={error}
          onRetry={reload}
          isEmpty={myNotifs.length === 0}
          emptyIcon={Bell}
          emptyTitle="You're all caught up"
          emptyDescription="No notifications match the current view."
        >
          <div className="space-y-3">
            {paged.map((notif) => (
              <article
                key={notif.id}
                className={`rounded-2xl border p-5 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  notif.read
                    ? 'bg-white border-[#E7EAF0]'
                    : 'bg-[#F8F9FF] border-[#0037b3]'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    {!notif.read && (
                      <span className="bg-[#0037b3] text-white text-[10px] font-bold uppercase px-2 py-0.5 rounded-full">
                        New
                      </span>
                    )}
                    <span className="bg-[#EEF4FF] text-[#002068] text-xs font-semibold px-2.5 py-0.5 rounded-full">
                      {notif.category}
                    </span>
                    <span className="text-xs text-[#64748B]">{notif.date}</span>
                  </div>
                  <h3 className="text-base font-bold text-[#002068]">{notif.title}</h3>
                  <p className="text-sm text-[#6B7280]">{notif.message}</p>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => markNotificationRead(notif.id, !notif.read)}
                >
                  {notif.read ? 'Mark Unread' : 'Mark as Read'}
                </Button>
              </article>
            ))}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="bg-white rounded-2xl border border-[#E7EAF0] p-4 flex items-center justify-between">
                <p className="text-xs font-semibold text-[#64748B]">
                  Page {safePage} of {totalPages}
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    Prev
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    Next
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        </DataStateWrapper>
      </div>
    </PortalLayout>
  );
}
