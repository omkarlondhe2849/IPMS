import React from 'react';

const STATUS_MAP = {
  // Green — Active / Verified / Approved / Accepted / Eligible / Passed
  Active: {
    bg: 'bg-[#DCFCE7]',
    text: 'text-[#15803D]',
    symbol: '●',
  },
  Verified: {
    bg: 'bg-[#DCFCE7]',
    text: 'text-[#15803D]',
    symbol: '●',
  },
  Approved: {
    bg: 'bg-[#DCFCE7]',
    text: 'text-[#15803D]',
    symbol: '●',
  },
  'Offer Accepted': {
    bg: 'bg-[#DCFCE7]',
    text: 'text-[#15803D]',
    symbol: '✓',
  },
  Accepted: {
    bg: 'bg-[#DCFCE7]',
    text: 'text-[#15803D]',
    symbol: '✓',
  },
  Eligible: {
    bg: 'bg-[#DCFCE7]',
    text: 'text-[#15803D]',
    symbol: '✓',
  },
  Passed: {
    bg: 'bg-[#DCFCE7]',
    text: 'text-[#15803D]',
    symbol: '✓',
  },
  Selected: {
    bg: 'bg-[#DCFCE7]',
    text: 'text-[#15803D]',
    symbol: '✓',
  },

  // Red — Inactive / Rejected / Not Eligible / Declined / Failed / Withdrawn
  Inactive: {
    bg: 'bg-[#FEE2E2]',
    text: 'text-[#DC2626]',
    symbol: '✕',
  },
  Rejected: {
    bg: 'bg-[#FEE2E2]',
    text: 'text-[#DC2626]',
    symbol: '✕',
  },
  'Not Eligible': {
    bg: 'bg-[#FEE2E2]',
    text: 'text-[#DC2626]',
    symbol: '✕',
  },
  'Offer Declined': {
    bg: 'bg-[#FEE2E2]',
    text: 'text-[#DC2626]',
    symbol: '✕',
  },
  Declined: {
    bg: 'bg-[#FEE2E2]',
    text: 'text-[#DC2626]',
    symbol: '✕',
  },
  Failed: {
    bg: 'bg-[#FEE2E2]',
    text: 'text-[#DC2626]',
    symbol: '✕',
  },
  Withdrawn: {
    bg: 'bg-[#FEE2E2]',
    text: 'text-[#DC2626]',
    symbol: '✕',
  },

  // Orange — Pending / Under Review / Applied / Draft
  Pending: {
    bg: 'bg-[#FFF7ED]',
    text: 'text-[#EA580C]',
    symbol: '◷',
  },
  'Pending Approval': {
    bg: 'bg-[#FFF7ED]',
    text: 'text-[#EA580C]',
    symbol: '◷',
  },
  Applied: {
    bg: 'bg-[#FFF7ED]',
    text: 'text-[#EA580C]',
    symbol: '◷',
  },
  Draft: {
    bg: 'bg-[#FFF7ED]',
    text: 'text-[#EA580C]',
    symbol: '◷',
  },

  // Blue / Amber — Shortlisted / Interview Scheduled / Offered
  Shortlisted: {
    bg: 'bg-[#EEF4FF]',
    text: 'text-[#002068]',
    symbol: '●',
  },
  'Interview Scheduled': {
    bg: 'bg-[#EEF4FF]',
    text: 'text-[#0037b3]',
    symbol: '◷',
  },
  Offered: {
    bg: 'bg-[#FFFBF0]',
    text: 'text-[#92400E]',
    symbol: '★',
  },
};

export function StatusBadge({ status, className = '' }) {
  const style = STATUS_MAP[status] || {
    bg: 'bg-[#EEF4FF]',
    text: 'text-[#002068]',
    symbol: '●',
  };

  return (
    <span
      className={`${style.bg} ${style.text} rounded-lg px-2.5 py-1 text-xs font-semibold inline-flex items-center justify-center gap-1 whitespace-nowrap ${className}`}
    >
      <span aria-hidden="true">{style.symbol}</span>
      <span>{status}</span>
    </span>
  );
}
