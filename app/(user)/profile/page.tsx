import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { ProfileClient } from '@/components/profile/ProfileClient';

export const metadata: Metadata = {
  title: 'Profil Saya — Lexora',
};

export default async function ProfilePage() {
  const { user, profile } = await getCurrentUser();
  if (!user) {
    redirect('/login');
  }

  return (
    <ProfileClient userEmail={user.email || ''} initialProfile={profile} />
  );
}
