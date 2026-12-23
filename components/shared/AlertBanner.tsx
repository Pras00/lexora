import { AlertCircle, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AlertBannerProps {
  readonly type: 'success' | 'error' | 'warning';
  readonly message: string;
  readonly className?: string;
}

const bannerStyles: Record<AlertBannerProps['type'], string> = {
  success:
    'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/50 text-emerald-700 dark:text-emerald-300',
  warning:
    'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900/50 text-amber-800 dark:text-amber-300',
  error:
    'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900/50 text-rose-700 dark:text-rose-300',
};

export function AlertBanner({
  type,
  message,
  className,
}: Readonly<AlertBannerProps>) {
  const baseClass = cn(
    'p-3.5 rounded-xl border flex items-start gap-2.5 text-xs sm:text-sm leading-snug',
    bannerStyles[type],
    className
  );

  if (type === 'success') {
    return (
      <output className={baseClass}>
        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
        <span>{message}</span>
      </output>
    );
  }

  if (type === 'warning') {
    return (
      <div role="alert" className={baseClass}>
        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
        <span>{message}</span>
      </div>
    );
  }

  return (
    <div role="alert" className={baseClass}>
      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
