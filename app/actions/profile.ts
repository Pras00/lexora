'use server';

import { revalidatePath } from 'next/cache';
import { queryRows, sql } from '@/lib/db/neon';
import { toSafeActionError } from '@/lib/db/errors';
import { requireAuth } from '@/lib/auth';
import {
  updatePasswordSchema,
  updateProfileSchema,
} from '@/lib/validations/common.schema';

export async function updateProfile(fullName: string, phone: string | null) {
  const auth = await requireAuth();
  if (!auth.ok) return { success: false, error: auth.error };

  const validated = updateProfileSchema.safeParse({
    fullName,
    phone: phone ?? '',
  });
  if (!validated.success) {
    return {
      success: false,
      error: validated.error.issues[0]?.message || 'Data profil tidak valid.',
    };
  }

  try {
    await sql`
      UPDATE public.profiles
      SET full_name = ${validated.data.fullName},
          phone = ${validated.data.phone || null},
          updated_at = now()
      WHERE id = ${auth.user.id}
    `;

    revalidatePath('/profile');
    revalidatePath('/admin/profile');
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: toSafeActionError(err, 'Gagal memperbarui profil.', 'updateProfile'),
    };
  }
}

export async function updatePassword(
  currentPassword: string,
  newPassword: string
) {
  const auth = await requireAuth();
  if (!auth.ok) return { success: false, error: auth.error };

  const validated = updatePasswordSchema.safeParse({
    currentPassword,
    newPassword,
  });
  if (!validated.success) {
    return {
      success: false,
      error: validated.error.issues[0]?.message || 'Kata sandi tidak valid.',
    };
  }

  if (validated.data.currentPassword === validated.data.newPassword) {
    return {
      success: false,
      error: 'Kata sandi baru tidak boleh sama dengan kata sandi saat ini.',
    };
  }

  try {
    const matched = await queryRows<{ id: string }>`
      SELECT id
      FROM public.profiles
      WHERE id = ${auth.user.id}
        AND password_hash IS NOT NULL
        AND password_hash = crypt(${validated.data.currentPassword}, password_hash)
      LIMIT 1
    `;

    if (matched.length === 0) {
      return {
        success: false,
        error: 'Kata sandi saat ini tidak sesuai.',
      };
    }

    await sql`
      UPDATE public.profiles
      SET password_hash = crypt(${validated.data.newPassword}, gen_salt('bf')),
          updated_at = now()
      WHERE id = ${auth.user.id}
    `;

    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: toSafeActionError(
        err,
        'Gagal memperbarui kata sandi.',
        'updatePassword'
      ),
    };
  }
}
