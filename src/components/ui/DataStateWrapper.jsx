import React, { useState, useCallback, useEffect } from 'react';
import { AlertTriangle, Inbox, RefreshCw } from 'lucide-react';
import { Button } from './Button';

export function useListState(initialLoading = true) {
  const [loading, setLoading] = useState(initialLoading);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!initialLoading) return;
    const timer = setTimeout(() => setLoading(false), 220);
    return () => clearTimeout(timer);
  }, [initialLoading]);

  const reload = useCallback(() => {
    setError('');
    setLoading(true);
    setTimeout(() => setLoading(false), 320);
  }, []);

  const triggerError = useCallback((msg = 'Unable to load records. Please check your connection and retry.') => {
    setLoading(false);
    setError(msg);
  }, []);

  return { loading, error, reload, triggerError, setError };
}

export function ListStateToolbar({ onRefresh, onSimulateError, hasError, extra }) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      {extra}
      <button
        type="button"
        onClick={onRefresh}
        title="Refresh list"
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#E5E7EB] bg-white text-xs font-semibold text-[#374151] hover:bg-[#EEF4FF] hover:text-[#002068] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037b3]"
      >
        <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
        Refresh
      </button>
      {!hasError && (
        <button
          type="button"
          onClick={onSimulateError}
          title="Preview error state"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#E5E7EB] bg-white text-xs font-semibold text-[#64748B] hover:bg-[#FEE2E2] hover:text-[#DC2626] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037b3]"
        >
          <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
          Simulate Error
        </button>
      )}
    </div>
  );
}

export function DataStateWrapper({
  loading,
  error,
  onRetry,
  isEmpty,
  emptyTitle = 'No matching records found',
  emptyDescription = 'Try adjusting your search or filter criteria.',
  emptyAction,
  emptyIcon: EmptyIcon = Inbox,
  skeletonRows = 4,
  children,
}) {
  if (loading) {
    return (
      <div className="space-y-3" aria-busy="true" aria-label="Loading content">
        {Array.from({ length: skeletonRows }).map((_, i) => (
          <div
            key={i}
            className="bg-white rounded-2xl border border-[#E7EAF0] p-5 motion-safe:animate-pulse"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-2.5 flex-1">
                <div className="h-4 bg-[#E5E7EB] rounded w-1/3" />
                <div className="h-3 bg-[#EEF4FF] rounded w-2/3" />
              </div>
              <div className="h-7 bg-[#E5E7EB] rounded-lg w-24 shrink-0" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="bg-white rounded-2xl border border-[#DC2626] p-8 text-center shadow-[0px_2px_12px_rgba(0,0,0,0.04)]"
      >
        <div className="w-12 h-12 rounded-full bg-[#FEE2E2] text-[#DC2626] mx-auto flex items-center justify-center">
          <AlertTriangle className="w-6 h-6" aria-hidden="true" />
        </div>
        <h3 className="mt-4 text-xl font-bold text-[#002068]">Something went wrong</h3>
        <p className="mt-1.5 text-sm text-[#6B7280] max-w-md mx-auto">{error}</p>
        {onRetry && (
          <div className="mt-5">
            <Button variant="primary" size="sm" onClick={onRetry}>
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              Retry
            </Button>
          </div>
        )}
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className="bg-white rounded-2xl border border-[#E7EAF0] p-10 text-center shadow-[0px_2px_12px_rgba(0,0,0,0.04)]">
        <div className="w-14 h-14 rounded-2xl bg-[#EEF4FF] text-[#002068] mx-auto flex items-center justify-center">
          <EmptyIcon className="w-7 h-7" aria-hidden="true" />
        </div>
        <h3 className="mt-4 text-xl font-bold text-[#002068]">{emptyTitle}</h3>
        <p className="mt-1.5 text-sm text-[#6B7280] max-w-md mx-auto">{emptyDescription}</p>
        {emptyAction && <div className="mt-5">{emptyAction}</div>}
      </div>
    );
  }

  return children;
}
