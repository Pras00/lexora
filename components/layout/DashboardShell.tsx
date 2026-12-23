'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { AppSidebar, isNavItemActive } from '@/components/layout/AppSidebar';
import { TopBar } from '@/components/layout/TopBar';
import { MobileNav } from '@/components/layout/MobileNav';
import { useCartStore } from '@/stores/cart.store';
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
  if (!isAdmin && pathname === '/requests/new') {
    return 'Keranjang Pengajuan';
  }
  const nav = isAdmin ? ADMIN_NAVIGATION : USER_NAVIGATION;
  const active = nav.find((item) => isNavItemActive(pathname, item.href));
  return active?.name ?? (isAdmin ? 'Panel Pustakawan' : 'Portal Anggota');
}

export function DashboardShell({
  children,
  user,
  isAdmin = false,
}: Readonly<DashboardShellProps>) {
  const pathname = usePathname();
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const pageTitle = resolvePageTitle(pathname, isAdmin);
  const userId = user.profile?.id ?? null;

  useEffect(() => {
    if (!isAdmin) {
      useCartStore.getState().setOwnerUser(userId);
    }
  }, [isAdmin, userId]);

  return (
    <div className="flex min-h-dvh bg-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-primary focus:text-white focus:text-sm focus:font-semibold focus:shadow-lg"
      >
        Lewati ke konten utama
      </a>

      <AppSidebar
        navigation={isAdmin ? ADMIN_NAVIGATION : USER_NAVIGATION}
        groups={isAdmin ? ADMIN_NAV_GROUPS : undefined}
        isAdmin={isAdmin}
      />

      <MobileNav
        isOpen={isMobileNavOpen}
        onClose={() => setIsMobileNavOpen(false)}
        navigation={isAdmin ? ADMIN_NAVIGATION : USER_NAVIGATION}
        groups={isAdmin ? ADMIN_NAV_GROUPS : undefined}
        isAdmin={isAdmin}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          onToggleMobileSidebar={() => setIsMobileNavOpen(true)}
          user={user}
          title={pageTitle}
        />
        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto focus:outline-none"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
