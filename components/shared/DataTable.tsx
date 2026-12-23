import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface DataTableCardProps {
  readonly children: ReactNode;
  readonly footer?: ReactNode;
  readonly className?: string;
}

export function DataTableCard({
  children,
  footer,
  className,
}: Readonly<DataTableCardProps>) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-border bg-surface overflow-hidden shadow-xs',
        className
      )}
    >
      <div className="overflow-x-auto">{children}</div>
      {footer}
    </div>
  );
}

interface DataTableHeaderProps {
  readonly children: ReactNode;
}

export function DataTableHeader({ children }: Readonly<DataTableHeaderProps>) {
  return (
    <thead className="bg-surface-secondary/70 border-b border-border text-xs font-semibold text-muted">
      {children}
    </thead>
  );
}
