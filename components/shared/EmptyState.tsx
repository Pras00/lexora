import React from 'react';
import { LucideIcon, Inbox } from 'lucide-react';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
}: Readonly<EmptyStateProps>) {
  return (
    <div className="flex flex-col items-center justify-center text-center px-6 py-12 rounded-2xl border border-border bg-surface shadow-xs">
      <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-surface-secondary text-muted mb-3.5">
        <Icon className="w-5 h-5" aria-hidden="true" />
      </div>
      <h3 className="text-sm sm:text-base font-semibold text-foreground">{title}</h3>
      <p className="text-sm text-muted max-w-sm mt-1 leading-relaxed">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
