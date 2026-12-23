'use server';

import { revalidatePath } from 'next/cache';
import { queryRows } from '@/lib/db/neon';
import { toSafeActionError } from '@/lib/db/errors';
import { requireAdmin } from '@/lib/auth';
import { uuidSchema } from '@/lib/validations/common.schema';

export async function confirmFinePayment(fineId: string) {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, error: auth.error };

  const idCheck = uuidSchema.safeParse(fineId);
  if (!idCheck.success) {
    return { success: false, error: 'ID denda tidak valid.' };
  }

  try {
    const updated = await queryRows<{ id: string }>`
      UPDATE public.fines
      SET status = 'paid',
          paid_at = now(),
          confirmed_by = ${auth.user.id}
      WHERE id = ${idCheck.data}
        AND status = 'unpaid'
      RETURNING id
    `;

    if (updated.length === 0) {
      return {
        success: false,
        error: 'Denda tidak ditemukan atau sudah dilunasi sebelumnya.',
      };
    }

    revalidatePath('/admin/fines');
    revalidatePath('/admin/reports');
    revalidatePath('/fines');
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: toSafeActionError(
        err,
        'Gagal mengonfirmasi pelunasan denda.',
        'confirmFinePayment'
      ),
    };
  }
}
