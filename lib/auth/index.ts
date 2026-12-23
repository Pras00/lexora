import { cache } from 'react';
import { cookies } from 'next/headers';
import type { Profile, User } from '@/types';
import { queryRows } from '@/lib/db/neon';
import {
  SESSION_COOKIE_NAME,
  isDemoAuthEnabled,
  verifySessionToken,
} from './session';

export {
  SESSION_COOKIE_NAME,
  isDemoAuthEnabled,
  verifySessionToken,
  signSessionToken,
  getSessionCookieOptions,
  type SessionPayload,
} from './session';

export interface AuthSessionResult {
  user: User;
  profile: Profile;
}

type DbProfileRow = Profile & { email: string };

function buildUserFromProfile(profile: DbProfileRow): User {
  return {
    id: profile.id,
    email: profile.email,
    user_metadata: {
      full_name: profile.full_name,
      role: profile.role,
    },
  };
}

/**
 * Mengambil user & profile terautentikasi dari cookie sesi bertanda tangan (Server Side).
 * Selalu memverifikasi status dan role aktual dari PostgreSQL.
 */
export const getCurrentUser = cache(async (): Promise<{
  user: User | null;
  profile: Profile | null;
}> => {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    const payload = await verifySessionToken(sessionCookie);

    if (!payload) {
      return { user: null, profile: null };
    }

    if (process.env.DATABASE_URL) {
      const rows = await queryRows<DbProfileRow>`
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
        WHERE id = ${payload.id}
        LIMIT 1
      `;

      const dbProfile = rows[0];
      if (dbProfile) {
        if (dbProfile.status === 'blocked') {
          return { user: null, profile: null };
        }
        return {
          user: buildUserFromProfile(dbProfile),
          profile: dbProfile,
        };
      }
    }

    // Fallback non-production khusus jika database belum dikonfigurasi dan mode demo aktif
    if (isDemoAuthEnabled() && !process.env.DATABASE_URL) {
      const devProfile: DbProfileRow = {
        id: payload.id,
        email: payload.email,
        role: payload.role,
        full_name: payload.full_name,
        member_number: payload.member_number,
        phone: null,
        status: 'active',
        no_show_count: 0,
        suspended_until: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      return {
        user: buildUserFromProfile(devProfile),
        profile: devProfile,
      };
    }

    return { user: null, profile: null };
  } catch (err) {
    console.error('[Lexora Auth] Gagal memuat sesi pengguna:', err);
    return { user: null, profile: null };
  }
});

export async function requireAuth(): Promise<
  { ok: true; user: User; profile: Profile } | { ok: false; error: string }
> {
  const { user, profile } = await getCurrentUser();
  if (!user || !profile) {
    return { ok: false, error: 'Sesi tidak valid. Silakan masuk kembali.' };
  }
  if (profile.status === 'blocked') {
    return { ok: false, error: 'Akun Anda sedang diblokir. Hubungi pustakawan.' };
  }
  return { ok: true, user, profile };
}

export async function requireAdmin(): Promise<
  { ok: true; user: User; profile: Profile } | { ok: false; error: string }
> {
  const auth = await requireAuth();
  if (!auth.ok) return auth;
  if (auth.profile.role !== 'admin') {
    return { ok: false, error: 'Akses ditolak. Fitur ini khusus pustakawan.' };
  }
  return auth;
}
