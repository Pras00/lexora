import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { getUserActiveHeldBooksCount } from '@/lib/services/circulation';
import { NewRequestClient } from './NewRequestClient';

export const metadata: Metadata = {
  title: 'Ajukan Peminjaman — Lexora',
};

export default async function NewRequestPage() {
  const { user } = await getCurrentUser();
  if (!user) {
    redirect('/login');
  }

  const existingHeldBooks = await getUserActiveHeldBooksCount(user.id);

  return <NewRequestClient existingHeldBooks={existingHeldBooks} />;
}
