import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { ProfileClient } from '@/components/profile/ProfileClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Profil Pustakawan — Admin Lexora',
};

export default async function AdminProfilePage() {
  const { user, profile } = await getCurrentUser();
  if (!user) {
    redirect('/login?redirectTo=/admin/profile');
  }

  return (
    <ProfileClient userEmail={user.email || ''} initialProfile={profile} />
  );
}
