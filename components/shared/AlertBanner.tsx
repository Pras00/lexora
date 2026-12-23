import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AlertBannerProps {
  readonly type: 'success' | 'error';
  readonly message: string;
  readonly className?: string;
}

export function AlertBanner({
  type,
  message,
  className,
}: Readonly<AlertBannerProps>) {
  const isSuccess = type === 'success';
  const baseClass = cn(
    'p-3.5 rounded-xl border flex items-start gap-2.5 text-xs sm:text-sm leading-snug',
    isSuccess
      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/50 text-emerald-700 dark:text-emerald-300'
      : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900/50 text-rose-700 dark:text-rose-300',
    className
  );

  if (isSuccess) {
    return (
      <output className={baseClass}>
        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
        <span>{message}</span>
      </output>
    );
  }

  return (
    <div role="alert" className={baseClass}>
      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
