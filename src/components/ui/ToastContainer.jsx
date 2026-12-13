import React from 'react';
import { CheckCircle2, AlertCircle, Info, X, RotateCcw } from 'lucide-react';
import { useIPMS } from '../../context/IPMSContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useIPMS();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-[120] flex flex-col gap-2.5 max-w-sm w-[calc(100%-2rem)]"
      role="status"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const isError = toast.type === 'error';
        const isInfo = toast.type === 'info';

        return (
          <div
            key={toast.id}
            className={`alert-animation bg-white border rounded-xl p-3.5 shadow-md flex items-start gap-3 ${
              isError
                ? 'border-[#DC2626]'
                : isInfo
                ? 'border-[#C4C5D5]'
                : 'border-[#15803D]'
            }`}
          >
            <div className="mt-0.5 shrink-0" aria-hidden="true">
              {isError ? (
                <AlertCircle className="w-5 h-5 text-[#DC2626]" />
              ) : isInfo ? (
                <Info className="w-5 h-5 text-[#0037b3]" />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-[#15803D]" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-[#374151]">{toast.message}</p>
              {toast.onUndo && (
                <button
                  type="button"
                  onClick={() => {
                    toast.onUndo();
                    dismissToast(toast.id);
                  }}
                  className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-[#0037b3] hover:text-[#002c84] underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037b3] rounded"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Undo
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="p-1 rounded text-[#64748B] hover:text-[#002068] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037b3]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
