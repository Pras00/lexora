'use client';

import { useState, type ReactNode } from 'react';
import { AdminSidebar } from '@/components/layout/AdminSidebar';
import { UserSidebar } from '@/components/layout/UserSidebar';
import { TopBar } from '@/components/layout/TopBar';
import { MobileNav } from '@/components/layout/MobileNav';
import { ADMIN_NAVIGATION, USER_NAVIGATION } from '@/lib/navigation';
import type { Profile } from '@/types';

interface DashboardShellProps {
  readonly children: ReactNode;
  readonly user: {
    email?: string;
    profile: Profile | null;
  };
  readonly isAdmin?: boolean;
}

export function DashboardShell({
  children,
  user,
  isAdmin = false,
}: Readonly<DashboardShellProps>) {
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  return (
    <div className="flex min-h-dvh bg-surface">
      {isAdmin ? <AdminSidebar /> : <UserSidebar />}

      <MobileNav
        isOpen={isMobileNavOpen}
        onClose={() => setIsMobileNavOpen(false)}
        navigation={isAdmin ? [...ADMIN_NAVIGATION] : [...USER_NAVIGATION]}
        isAdmin={isAdmin}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          onToggleMobileSidebar={() => setIsMobileNavOpen(true)}
          user={user}
        />
        <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
