import React from 'react';
import { Award, CheckCircle2, Clock, FileWarning, ShieldCheck, Sparkles, XCircle } from 'lucide-react';
import { PlanId, StockStatus, VerificationStatus } from '../../types';
import { getStockBadgeInfo, getVerificationBadgeInfo } from '../../lib/utils';

export const VerifiedBadge: React.FC<{ className?: string; compact?: boolean }> = ({
  className = '',
  compact = false,
}) => (
  <span
    className={`inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 font-semibold text-emerald-700 ${
      compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
    } ${className}`}
  >
    <ShieldCheck className={compact ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
    {compact ? 'Verified' : 'Verified Pharmacy'}
  </span>
);

export const VerificationStatusBadge: React.FC<{ status: VerificationStatus }> = ({ status }) => {
  const info = getVerificationBadgeInfo(status);
  const Icon =
    status === 'approved'
      ? CheckCircle2
      : status === 'pending'
      ? Clock
      : status === 'rejected'
      ? XCircle
      : FileWarning;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${info.className}`}
    >
      <Icon className="h-3.5 w-3.5" />
      {info.label}
    </span>
  );
};

export const PlanBadge: React.FC<{ planId: PlanId; className?: string }> = ({ planId, className = '' }) => {
  const styles: Record<PlanId, { label: string; cls: string; icon?: React.ReactNode }> = {
    basic: {
      label: 'Basic',
      cls: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    },
    premium: {
      label: 'Premium',
      cls: 'bg-sky-50 text-sky-800 border-sky-200',
      icon: <Award className="h-3 w-3" />,
    },
    pro: {
      label: 'Pro',
      cls: 'bg-purple-50 text-purple-800 border-purple-200',
      icon: <Sparkles className="h-3 w-3 text-amber-500" />,
    },
  };
  const s = styles[planId];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${s.cls} ${className}`}
    >
      {s.icon}
      {s.label}
    </span>
  );
};

export const StockBadge: React.FC<{ status: StockStatus }> = ({ status }) => {
  const info = getStockBadgeInfo(status);
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${info.className}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          status === 'in_stock'
            ? 'bg-emerald-500'
            : status === 'low_stock'
            ? 'bg-amber-500'
            : 'bg-rose-500'
        }`}
      />
      {info.label}
    </span>
  );
};

export const RxBadge: React.FC<{ required: boolean }> = ({ required }) =>
  required ? (
    <span className="inline-flex items-center rounded-md border border-rose-200 bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-rose-700">
      Rx Required
    </span>
  ) : (
    <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-600">
      OTC
    </span>
  );
