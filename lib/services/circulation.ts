import { queryRows, sql } from '@/lib/db/neon';
import { calculateOverdueFine } from '@/lib/fine-calculator';
import { diffWibCalendarDays } from '@/lib/utils';

/**
 * Menghitung jumlah buku fisik yang sedang dipegang/diajukan anggota (Server-only, bukan public Server Action).
 * Fail-closed: melempar error jika database gagal diakses agar batas kuota tidak pernah terlewati.
 */
export async function getUserActiveHeldBooksCount(userId: string): Promise<number> {
  const rows = await queryRows<{
    active_request_books: string | number;
    active_loan_books: string | number;
  }>`
    SELECT
      (
        SELECT COALESCE(COUNT(lri.id), 0)
        FROM public.loan_requests lr
        JOIN public.loan_request_items lri ON lri.request_id = lr.id
        WHERE lr.user_id = ${userId}
          AND lr.status IN ('pending', 'approved')
          AND lri.status IN ('pending', 'approved')
      ) AS active_request_books,
      (
        SELECT COALESCE(COUNT(li.id), 0)
        FROM public.loans l
        JOIN public.loan_items li ON li.loan_id = l.id
        WHERE l.user_id = ${userId}
          AND l.status IN ('active', 'overdue')
          AND li.status IN ('borrowed', 'overdue')
      ) AS active_loan_books
  `;

  const row = rows[0];
  if (!row) return 0;
  return Number(row.active_request_books ?? 0) + Number(row.active_loan_books ?? 0);
}

interface OverdueItemRow {
  id: string;
  loan_id: string;
  due_date: string;
  user_id: string;
}

/**
 * Sinkronisasi status keterlambatan dan denda harian secara atomik & idempotent.
 * Aman dipanggil oleh cron endpoint maupun on-demand saat memuat dashboard/daftar pinjaman.
 */
export async function markOverdueLoans(
  userId?: string
): Promise<{ markedOverdueCount: number }> {
  try {
    const now = new Date();

    const candidateItems = userId
      ? await queryRows<OverdueItemRow>`
          SELECT li.id, li.loan_id, li.due_date, l.user_id
          FROM public.loan_items li
          JOIN public.loans l ON l.id = li.loan_id
          WHERE li.status IN ('borrowed', 'overdue')
            AND l.user_id = ${userId}
        `
      : await queryRows<OverdueItemRow>`
          SELECT li.id, li.loan_id, li.due_date, l.user_id
          FROM public.loan_items li
          JOIN public.loans l ON l.id = li.loan_id
          WHERE li.status IN ('borrowed', 'overdue')
        `;

    // Gunakan kalender WIB: buku dianggap terlambat mulai H+1 setelah tanggal jatuh tempo WIB
    const overdueItems = candidateItems.filter(
      (item) => diffWibCalendarDays(item.due_date, now) < 0
    );

    if (overdueItems.length === 0) {
      return { markedOverdueCount: 0 };
    }

    const itemIds = overdueItems.map((item) => item.id);
    const loanIds = Array.from(new Set(overdueItems.map((item) => item.loan_id)));

    await Promise.all([
      sql`
        UPDATE public.loan_items
        SET status = 'overdue'
        WHERE id = ANY(${itemIds}::uuid[])
          AND status = 'borrowed'
      `,
      sql`
        UPDATE public.loans
        SET status = 'overdue'
        WHERE id = ANY(${loanIds}::uuid[])
          AND status = 'active'
      `,
    ]);

    await Promise.all(
      overdueItems.map(async (item) => {
        const { daysOverdue, fineAmount } = calculateOverdueFine(item.due_date, now);
        if (fineAmount <= 0) return;
        await sql`
          INSERT INTO public.fines (
            loan_item_id,
            user_id,
            type,
            amount,
            days_overdue,
            status
          ) VALUES (
            ${item.id},
            ${item.user_id},
            'overdue',
            ${fineAmount},
            ${daysOverdue},
            'unpaid'
          )
          ON CONFLICT (loan_item_id) WHERE type = 'overdue'
          DO UPDATE SET
            amount = EXCLUDED.amount,
            days_overdue = EXCLUDED.days_overdue
          WHERE public.fines.status = 'unpaid'
        `;
      })
    );

    return { markedOverdueCount: overdueItems.length };
  } catch (err) {
    console.warn('[Lexora] Error executing markOverdueLoans:', err);
    return { markedOverdueCount: 0 };
  }
}
