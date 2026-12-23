'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { LexoraLogo } from '@/components/shared/LexoraLogo';
import { CIRCULATION_RULES } from '@/lib/constants/circulation';
import type { NavGroup, NavItem } from '@/lib/navigation';

export function isNavItemActive(pathname: string, href: string): boolean {
  if (href === '/dashboard' || href === '/admin/dashboard') {
    return pathname === href;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

interface AppSidebarProps {
  readonly navigation: readonly NavItem[];
  readonly groups?: readonly NavGroup[];
  readonly isAdmin?: boolean;
}

export function AppSidebar({
  navigation,
  groups,
  isAdmin = false,
}: Readonly<AppSidebarProps>) {
  const pathname = usePathname();
  const sections: readonly NavGroup[] =
    groups && groups.length > 0
      ? groups
      : [{ label: 'Menu Utama', items: navigation }];

  return (
    <aside className="hidden lg:flex flex-col w-64 bg-surface border-r border-border h-dvh sticky top-0 shrink-0">
      <Link
        href="/"
        title="Kembali ke Beranda"
        className="flex items-center h-16 px-6 border-b border-border hover:bg-surface-secondary/60 transition-colors group cursor-pointer shrink-0"
      >
        <LexoraLogo
          size="md"
          badge={isAdmin ? 'Admin' : undefined}
          subtitle={isAdmin ? 'Panel Pustakawan' : undefined}
        />
      </Link>

      <nav
        aria-label={isAdmin ? 'Navigasi pustakawan' : 'Navigasi anggota'}
        className="flex-1 px-3 py-5 space-y-5 overflow-y-auto"
      >
        {sections.map((group) => (
          <div key={group.label} className="space-y-1">
            <p className="px-3 text-xs font-semibold text-muted uppercase tracking-wider">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = isNavItemActive(pathname, item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      'relative flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-xl border border-transparent transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 group',
                      isActive
                        ? 'bg-accent-subtle text-primary dark:text-indigo-300 font-semibold'
                        : 'text-muted hover:text-foreground hover:bg-surface-secondary/70'
                    )}
                  >
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-2 bottom-2 w-1 bg-primary dark:bg-indigo-400 rounded-r"
                      />
                    )}
                    <Icon
                      aria-hidden="true"
                      className={cn(
                        'w-4 h-4 shrink-0 transition-colors',
                        isActive
                          ? 'text-primary dark:text-indigo-300'
                          : 'text-muted group-hover:text-foreground'
                      )}
                    />
                    <span className="truncate">{item.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-border shrink-0">
        <div className="px-3.5 py-3 rounded-xl bg-surface-secondary/70 border border-border">
          <span className="text-xs font-semibold text-foreground block">
            Jam Layanan Loket
          </span>
          <span className="text-xs text-muted block mt-0.5 leading-snug">
            {CIRCULATION_RULES.OPERATING_HOURS_LABEL}
          </span>
        </div>
      </div>
    </aside>
  );
}
