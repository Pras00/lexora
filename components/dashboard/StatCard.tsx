import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  readonly title: string;
  readonly value: string | number;
  readonly unit?: string;
  readonly description?: string;
  readonly icon: LucideIcon;
  readonly variant?: 'primary' | 'amber' | 'emerald' | 'rose' | 'default';
  readonly highlight?: boolean;
  readonly href?: string;
}

const variantStyles = {
  primary: {
    icon: 'bg-accent-subtle text-primary dark:text-indigo-300',
    border: 'border-primary/35 dark:border-indigo-400/40',
  },
  amber: {
    icon: 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
    border: 'border-amber-300/80 dark:border-amber-800/70',
  },
  emerald: {
    icon: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300',
    border: 'border-emerald-300/80 dark:border-emerald-800/70',
  },
  rose: {
    icon: 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300',
    border: 'border-rose-300/80 dark:border-rose-800/70',
  },
  default: {
    icon: 'bg-surface-secondary text-muted',
    border: 'border-border',
  },
};

export function StatCard({
  title,
  value,
  unit,
  description,
  icon: Icon,
  variant = 'default',
  highlight = false,
  href,
}: Readonly<StatCardProps>) {
  const current = variantStyles[variant];
  const cardClasses = cn(
    'flex flex-col justify-between p-5 bg-surface border rounded-2xl shadow-xs transition-colors',
    highlight ? current.border : 'border-border',
    href &&
      'hover:border-primary/40 dark:hover:border-indigo-400/50 hover:bg-surface-secondary/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40'
  );

  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium text-muted leading-snug pt-0.5">
          {title}
        </p>
        <div
          className={cn(
            'w-9 h-9 rounded-xl flex items-center justify-center shrink-0',
            current.icon
          )}
        >
          <Icon className="w-4 h-4" aria-hidden="true" />
        </div>
      </div>

      <div className="mt-3 flex items-baseline gap-1.5 min-w-0">
        <span className="text-2xl sm:text-[28px] font-bold tracking-tight text-foreground tabular-nums leading-none">
          {value}
        </span>
        {unit && (
          <span className="text-sm font-medium text-muted truncate">
            {unit}
          </span>
        )}
      </div>

      {description && (
        <p className="text-xs text-muted mt-2 leading-relaxed">
          {description}
        </p>
      )}
    </>
  );

  if (href) {
    return (
      <Link href={href} className={cardClasses}>
        {content}
      </Link>
    );
  }

  return <div className={cardClasses}>{content}</div>;
}
