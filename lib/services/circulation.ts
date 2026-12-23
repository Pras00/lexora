import { queryRows } from '@/lib/db/neon';

/**
 * Menghitung jumlah buku fisik yang sedang dipegang/diajukan anggota (Server-only, bukan public Server Action).
 */
export async function getUserActiveHeldBooksCount(userId: string): Promise<number> {
  try {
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
  } catch (err) {
    console.error('[Lexora] Gagal menghitung buku aktif pengguna:', err);
    return 0;
  }
}
