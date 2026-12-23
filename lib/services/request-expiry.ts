import { queryRows, sql } from '@/lib/db/neon';
import { CIRCULATION_RULES } from '@/lib/constants/circulation';

export interface ProcessExpiredResult {
  expiredPendingCount: number;
  notPickedUpCount: number;
}

async function refundBooksByQuantity(
  items: { book_id: string; qty: string | number }[]
): Promise<void> {
  await Promise.all(
    items.map(
      (item) => sql`
        UPDATE public.books
        SET available_stock = LEAST(total_stock, available_stock + ${Number(item.qty)}),
            updated_at = NOW()
        WHERE id = ${item.book_id}
      `
    )
  );
}

async function applyNoShowPenalties(userCounts: Map<string, number>): Promise<void> {
  await Promise.all(
    Array.from(userCounts.entries()).map(async ([userId, increment]) => {
      const profileRows = await queryRows<{ no_show_count: number }>`
        SELECT no_show_count
        FROM public.profiles
        WHERE id = ${userId}
        LIMIT 1
      `;

      const currentCount = profileRows[0]?.no_show_count ?? 0;
      const newCount = currentCount + increment;

      if (newCount >= CIRCULATION_RULES.MAX_NO_SHOW_BEFORE_SUSPEND) {
        const suspendUntil = new Date();
        suspendUntil.setDate(suspendUntil.getDate() + CIRCULATION_RULES.SUSPENSION_DAYS);
        await sql`
          UPDATE public.profiles
          SET no_show_count = ${newCount},
              status = 'suspended',
              suspended_until = ${suspendUntil.toISOString()},
              updated_at = NOW()
          WHERE id = ${userId}
            AND role != 'admin'
            AND status != 'blocked'
        `;
      } else {
        await sql`
          UPDATE public.profiles
          SET no_show_count = ${newCount},
              updated_at = NOW()
          WHERE id = ${userId}
        `;
      }
    })
  );
}

/**
 * Memproses pengajuan kedaluwarsa secara aman dari race condition:
 * 1. Pengajuan pending melewati expires_at -> 'expired' + soft-hold release.
 * 2. Pengajuan approved melewati pickup_deadline -> 'not_picked_up' + stok kembali + penalti no-show.
 */
export async function processExpiredRequests(): Promise<ProcessExpiredResult> {
  try {
    const now = new Date().toISOString();

    // 1. Klaim secara atomik pengajuan pending yang kedaluwarsa
    const claimedExpired = await queryRows<{ id: string }>`
      UPDATE public.loan_requests
      SET status = 'expired'
      WHERE status = 'pending' AND expires_at < ${now}
      RETURNING id
    `;

    const expiredIds = claimedExpired.map((row) => row.id);
    if (expiredIds.length > 0) {
      const itemsToRefund = await queryRows<{ book_id: string; qty: string | number }>`
        SELECT book_id, COUNT(*) AS qty
        FROM public.loan_request_items
        WHERE request_id = ANY(${expiredIds}::uuid[])
          AND status = 'pending'
        GROUP BY book_id
      `;

      await refundBooksByQuantity(itemsToRefund);

      await sql`
        UPDATE public.loan_request_items
        SET status = 'rejected',
            rejection_reason = 'Kedaluwarsa otomatis (melewati batas waktu verifikasi pustakawan).'
        WHERE request_id = ANY(${expiredIds}::uuid[])
          AND status = 'pending'
      `;
    }

    // 2. Klaim secara atomik pengajuan approved yang tidak diambil melewati pickup_deadline
    const claimedNotPickedUp = await queryRows<{ id: string; user_id: string }>`
      UPDATE public.loan_requests
      SET status = 'not_picked_up'
      WHERE status = 'approved' AND pickup_deadline < ${now}
      RETURNING id, user_id
    `;

    const notPickedUpIds = claimedNotPickedUp.map((row) => row.id);
    if (notPickedUpIds.length > 0) {
      await sql`
        UPDATE public.pickup_passes
        SET status = 'expired'
        WHERE request_id = ANY(${notPickedUpIds}::uuid[])
          AND status = 'active'
      `;

      const approvedItems = await queryRows<{ book_id: string; qty: string | number }>`
        SELECT book_id, COUNT(*) AS qty
        FROM public.loan_request_items
        WHERE request_id = ANY(${notPickedUpIds}::uuid[])
          AND status = 'approved'
        GROUP BY book_id
      `;

      await refundBooksByQuantity(approvedItems);

      const noShowIncrements = new Map<string, number>();
      for (const req of claimedNotPickedUp) {
        noShowIncrements.set(req.user_id, (noShowIncrements.get(req.user_id) ?? 0) + 1);
      }
      await applyNoShowPenalties(noShowIncrements);
    }

    return {
      expiredPendingCount: expiredIds.length,
      notPickedUpCount: notPickedUpIds.length,
    };
  } catch (err) {
    console.warn('[Lexora] Error executing processExpiredRequests:', err);
    return { expiredPendingCount: 0, notPickedUpCount: 0 };
  }
}
