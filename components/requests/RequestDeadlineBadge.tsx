import { Clock } from 'lucide-react';
import { formatDate } from '@/lib/utils';

interface RequestDeadlineBadgeProps {
  readonly status: string;
  readonly expiresAt?: string | null;
  readonly pickupDeadline?: string | null;
  readonly requestedAt: string;
}

export function RequestDeadlineBadge({
  status,
  expiresAt,
  pickupDeadline,
  requestedAt,
}: Readonly<RequestDeadlineBadgeProps>) {
  if (status === 'pending') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900/40 whitespace-nowrap">
        <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" aria-hidden="true" />
        <span>Batas: {expiresAt ? formatDate(expiresAt) : '2 Hari Kerja'}</span>
      </span>
    );
  }

  if (pickupDeadline && status === 'approved') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/40 whitespace-nowrap">
        <Clock className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
        <span>Batas: {formatDate(pickupDeadline)}</span>
      </span>
    );
  }

  if (status === 'expired' || status === 'not_picked_up') {
    const expiredRef = pickupDeadline || expiresAt || requestedAt;
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900/40 whitespace-nowrap">
        <Clock className="w-3.5 h-3.5 text-rose-500 shrink-0" aria-hidden="true" />
        <span>Lewat: {formatDate(expiredRef)}</span>
      </span>
    );
  }

  return <span className="text-muted text-xs">-</span>;
}
