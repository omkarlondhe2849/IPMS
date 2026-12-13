import React, { useState, useMemo } from 'react';
import { Award } from 'lucide-react';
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

export function StudentOffers() {
  const { activeStudent, offers, openings, companies, respondToOffer } = useIPMS();
  const { loading, error, reload, triggerError } = useListState(true);
  const [confirmAction, setConfirmAction] = useState(null);

  const myOffers = useMemo(
    () => offers.filter((o) => o.studentId === activeStudent.id),
    [offers, activeStudent.id]
  );

  return (
    <PortalLayout role="Student" title="Offers">
      <div className="space-y-6">
        <div className="bg-white rounded-2xl border border-[#E7EAF0] p-5 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h2 className="text-xl font-bold text-[#002068]">
              My Placement &amp; Internship Offers ({myOffers.length})
            </h2>
            <p className="text-sm text-[#6B7280]">
              Review package, joining date, and respond before the deadline.
            </p>
          </div>
          <ListStateToolbar
            onRefresh={reload}
            onSimulateError={() => triggerError()}
            hasError={Boolean(error)}
          />
        </div>

        <DataStateWrapper
          loading={loading}
          error={error}
          onRetry={reload}
          isEmpty={myOffers.length === 0}
          emptyIcon={Award}
          emptyTitle="No offers received yet"
          emptyDescription="Offers extended by recruiters after final selection rounds will appear here."
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {myOffers.map((offer) => {
              const op = openings.find((o) => o.id === offer.openingId);
              const cmp = companies.find((c) => c.id === op?.companyId);
              const isPending = offer.status === 'Pending';

              return (
                <article
                  key={offer.id}
                  className="bg-white rounded-2xl border border-[#E7EAF0] p-6 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase text-[#64748B]">
                        {cmp?.name} • {op?.type}
                      </p>
                      <h3 className="text-xl font-bold text-[#002068] mt-0.5">
                        {op?.title}
                      </h3>
                    </div>
                    <StatusBadge status={offer.status} />
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-[#F8F9FF] rounded-xl border border-[#E7EAF0] p-3">
                      <p className="text-[11px] font-semibold uppercase text-[#64748B]">
                        Package
                      </p>
                      <p className="mt-1 text-sm font-bold text-[#002068]">
                        {offer.packageLabel}
                      </p>
                    </div>
                    <div className="bg-[#F8F9FF] rounded-xl border border-[#E7EAF0] p-3">
                      <p className="text-[11px] font-semibold uppercase text-[#64748B]">
                        Joining Date
                      </p>
                      <p className="mt-1 text-sm font-bold text-[#002068]">
                        {offer.joiningDate}
                      </p>
                    </div>
                    <div className="bg-[#FFF7ED] rounded-xl border border-[#E7EAF0] p-3">
                      <p className="text-[11px] font-semibold uppercase text-[#EA580C]">
                        Respond By
                      </p>
                      <p className="mt-1 text-sm font-bold text-[#92400E]">
                        {offer.respondBy}
                      </p>
                    </div>
                  </div>

                  {offer.notes && (
                    <p className="text-sm text-[#6B7280]">{offer.notes}</p>
                  )}

                  {isPending && (
                    <div className="pt-3 border-t border-[#E7EAF0] flex items-center justify-end gap-3">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setConfirmAction({
                            offerId: offer.id,
                            decision: 'Declined',
                            title: op?.title,
                            company: cmp?.name,
                          })
                        }
                      >
                        Decline
                      </Button>
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={() =>
                          setConfirmAction({
                            offerId: offer.id,
                            decision: 'Accepted',
                            title: op?.title,
                            company: cmp?.name,
                          })
                        }
                      >
                        Accept Offer
                      </Button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </DataStateWrapper>
      </div>

      <ConfirmDialog
        open={Boolean(confirmAction)}
        title={
          confirmAction?.decision === 'Accepted'
            ? 'Accept Placement Offer?'
            : 'Decline Placement Offer?'
        }
        message={
          confirmAction?.decision === 'Accepted'
            ? `Confirm acceptance of the ${confirmAction?.title} offer from ${confirmAction?.company}. This will update your application status to Offer Accepted.`
            : `Are you sure you want to decline the ${confirmAction?.title} offer from ${confirmAction?.company}?`
        }
        confirmLabel={
          confirmAction?.decision === 'Accepted' ? 'Confirm Acceptance' : 'Decline Offer'
        }
        variant={confirmAction?.decision === 'Accepted' ? 'primary' : 'danger'}
        onConfirm={() => {
          if (confirmAction) {
            respondToOffer(confirmAction.offerId, confirmAction.decision);
          }
        }}
        onClose={() => setConfirmAction(null)}
      />
    </PortalLayout>
  );
}
