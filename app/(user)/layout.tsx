import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { DashboardShell } from '@/components/layout/DashboardShell';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: {
    default: 'Area Anggota — Lexora',
    template: '%s',
  },
};

export default async function UserLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  const { user, profile } = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  return (
    <DashboardShell user={{ email: user.email || undefined, profile }}>
      {children}
    </DashboardShell>
  );
}
