'use client';

import { cn } from '@/lib/utils';

export interface FilterTabOption<T extends string> {
  readonly value: T;
  readonly label: string;
  readonly count?: number;
}

interface FilterTabsProps<T extends string> {
  readonly options: readonly FilterTabOption<T>[];
  readonly value: T;
  readonly onChange: (next: T) => void;
  readonly className?: string;
}

export function FilterTabs<T extends string>({
  options,
  value,
  onChange,
  className,
}: Readonly<FilterTabsProps<T>>) {
  return (
    <div
      className={cn(
        'flex flex-nowrap sm:flex-wrap items-center gap-1 p-1 rounded-xl bg-surface-secondary border border-border overflow-x-auto max-w-full',
        className
      )}
    >
      {options.map((opt) => {
        const isActive = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            aria-pressed={isActive}
            className={cn(
              'min-h-10 sm:min-h-8 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0',
              isActive
                ? 'bg-surface text-foreground shadow-2xs border border-border/60'
                : 'text-muted hover:text-foreground border border-transparent'
            )}
          >
            <span>{opt.label}</span>
            {typeof opt.count === 'number' && (
              <span className="ml-1.5 opacity-75 tabular-nums">({opt.count})</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
