import React from 'react';

const TINT_MAP = {
  blue: 'bg-[#EFF6FF] text-[#0037b3]',
  green: 'bg-[#ECFDF3] text-[#15803D]',
  orange: 'bg-[#FFF7ED] text-[#EA580C]',
  purple: 'bg-[#F5F3FF] text-[#002068]',
  lightblue: 'bg-[#EEF4FF] text-[#002068]',
};

export function StatCard({
  label,
  value,
  icon: Icon,
  tint = 'blue',
  trend,
  trendDirection = 'positive',
  subtitle,
}) {
  const iconStyle = TINT_MAP[tint] || TINT_MAP.blue;

  return (
    <div className="bg-white rounded-2xl border border-[#E7EAF0] p-4 md:p-5 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] hover:shadow-md motion-safe:transition-shadow duration-200">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold tracking-wide uppercase text-[#64748B]">
            {label}
          </p>
          <p className="text-3xl font-bold text-[#002068] mt-1.5 leading-tight">
            {value}
          </p>
        </div>
        {Icon && (
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${iconStyle}`}
            aria-hidden="true"
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      {(trend || subtitle) && (
        <div className="mt-3 flex items-center gap-2 flex-wrap">
          {trend && (
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-semibold border ${
                trendDirection === 'positive'
                  ? 'bg-[#ECFDF3] text-[#16A34A] border-[#BBF7D0]'
                  : 'bg-[#FEE2E2] text-[#DC2626] border-[#FECACA]'
              }`}
            >
              {trend}
            </span>
          )}
          {subtitle && (
            <span className="text-xs text-[#6B7280]">{subtitle}</span>
          )}
        </div>
      )}
    </div>
  );
}
