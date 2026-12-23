'use client';

import { useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { AdminSidebar } from '@/components/layout/AdminSidebar';
import { UserSidebar } from '@/components/layout/UserSidebar';
import { TopBar } from '@/components/layout/TopBar';
import { MobileNav } from '@/components/layout/MobileNav';
import {
  ADMIN_NAVIGATION,
  ADMIN_NAV_GROUPS,
  USER_NAVIGATION,
} from '@/lib/navigation';
import type { Profile } from '@/types';

interface DashboardShellProps {
  readonly children: ReactNode;
  readonly user: {
    email?: string;
    profile: Profile | null;
  };
  readonly isAdmin?: boolean;
}

function resolvePageTitle(pathname: string, isAdmin: boolean): string {
  const nav = isAdmin ? ADMIN_NAVIGATION : USER_NAVIGATION;
  const exact = nav.find((item) => item.href === pathname);
  if (exact) return exact.name;
  const prefix = nav.find(
    (item) =>
      item.href !== '/dashboard' &&
      item.href !== '/admin/dashboard' &&
      pathname.startsWith(item.href)
  );
  return prefix?.name ?? (isAdmin ? 'Panel Pustakawan' : 'Portal Anggota');
}

export function DashboardShell({
  children,
  user,
  isAdmin = false,
}: Readonly<DashboardShellProps>) {
  const pathname = usePathname();
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const pageTitle = resolvePageTitle(pathname, isAdmin);

  return (
    <div className="flex min-h-dvh bg-background">
      {isAdmin ? <AdminSidebar /> : <UserSidebar />}

      <MobileNav
        isOpen={isMobileNavOpen}
        onClose={() => setIsMobileNavOpen(false)}
        navigation={isAdmin ? [...ADMIN_NAVIGATION] : [...USER_NAVIGATION]}
        groups={isAdmin ? ADMIN_NAV_GROUPS : undefined}
        isAdmin={isAdmin}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          onToggleMobileSidebar={() => setIsMobileNavOpen(true)}
          user={user}
          title={pageTitle}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
