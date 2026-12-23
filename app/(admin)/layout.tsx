import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { DashboardShell } from '@/components/layout/DashboardShell';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: {
    default: 'Panel Pustakawan — Lexora',
    template: '%s',
  },
};

export default async function AdminLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  const { user, profile } = await getCurrentUser();

  if (!user) {
    redirect('/login?redirectTo=/admin/dashboard');
  }

  const role = profile?.role || user.user_metadata?.role;
  if (role !== 'admin') {
    redirect('/dashboard');
  }

  return (
    <DashboardShell user={{ email: user.email || undefined, profile }} isAdmin>
      {children}
    </DashboardShell>
  );
}
