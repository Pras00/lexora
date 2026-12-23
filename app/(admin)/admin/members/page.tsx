import type { Metadata } from 'next';
import { queryRows } from '@/lib/db/neon';
import { AdminMembersClient } from './AdminMembersClient';
import type { Profile } from '@/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Kelola Anggota — Admin Lexora',
};

export default async function AdminMembersPage() {
  let members: Profile[] = [];

  try {
    members = await queryRows<Profile>`
      SELECT
        id,
        email,
        role,
        full_name,
        phone,
        member_number,
        status,
        no_show_count,
        suspended_until,
        created_at,
        updated_at
      FROM public.profiles
      ORDER BY created_at DESC
    `;
  } catch (err) {
    console.warn('[Lexora] Error fetching members from NeonDB:', err);
  }

  return <AdminMembersClient initialMembers={members} />;
}
