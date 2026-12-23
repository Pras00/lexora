'use server';

import { revalidatePath } from 'next/cache';
import { queryRows } from '@/lib/db/neon';
import { toSafeActionError } from '@/lib/db/errors';
import { requireAdmin } from '@/lib/auth';
import { CIRCULATION_RULES } from '@/lib/constants/circulation';
import { memberStatusSchema, uuidSchema } from '@/lib/validations/common.schema';

export async function updateMemberStatus(
  id: string,
  newStatus: 'active' | 'suspended' | 'blocked'
) {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, error: auth.error };

  const idCheck = uuidSchema.safeParse(id);
  const statusCheck = memberStatusSchema.safeParse(newStatus);
  if (!idCheck.success || !statusCheck.success) {
    return { success: false, error: 'Parameter status anggota tidak valid.' };
  }

  if (idCheck.data === auth.profile.id) {
    return {
      success: false,
      error: 'Anda tidak dapat mengubah status akun pustakawan Anda sendiri.',
    };
  }

  try {
    let updated: { id: string }[] = [];

    if (statusCheck.data === 'suspended') {
      const suspendedUntil = new Date();
      suspendedUntil.setDate(
        suspendedUntil.getDate() + CIRCULATION_RULES.SUSPENSION_DAYS
      );
      updated = await queryRows<{ id: string }>`
        UPDATE public.profiles
        SET status = 'suspended',
            suspended_until = ${suspendedUntil.toISOString()},
            updated_at = now()
        WHERE id = ${idCheck.data}
          AND role != 'admin'
          AND status != 'blocked'
        RETURNING id
      `;
    } else if (statusCheck.data === 'active') {
      updated = await queryRows<{ id: string }>`
        UPDATE public.profiles
        SET status = 'active',
            suspended_until = NULL,
            no_show_count = 0,
            updated_at = now()
        WHERE id = ${idCheck.data}
          AND role != 'admin'
        RETURNING id
      `;
    } else {
      updated = await queryRows<{ id: string }>`
        UPDATE public.profiles
        SET status = 'blocked',
            suspended_until = NULL,
            updated_at = now()
        WHERE id = ${idCheck.data}
          AND role != 'admin'
        RETURNING id
      `;
    }

    if (updated.length === 0) {
      return {
        success: false,
        error: 'Anggota tidak ditemukan atau akun admin tidak dapat diubah statusnya.',
      };
    }

    revalidatePath('/admin/members');
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: toSafeActionError(
        err,
        'Gagal memperbarui status anggota.',
        'updateMemberStatus'
      ),
    };
  }
}
