import type { Metadata } from 'next';
import { sql } from '@/lib/db/neon';
import { markOverdueLoans } from '@/lib/services/circulation';
import { AdminLoansClient } from './AdminLoansClient';
import type { LoanWithDetails } from '@/types';

export const metadata: Metadata = {
  title: 'Peminjaman & Pengembalian — Admin Lexora',
};

export default async function AdminLoansPage() {
  let activeLoans: LoanWithDetails[] = [];

  try {
    if (process.env.DATABASE_URL) {
      await markOverdueLoans();
    }

    const rows = await sql`
      SELECT l.*,
        json_build_object('id', p.id, 'full_name', p.full_name, 'member_number', p.member_number, 'phone', p.phone) as user,
        (
          SELECT json_agg(
            json_build_object(
              'id', li.id,
              'status', li.status,
              'due_date', li.due_date,
              'book', json_build_object('id', b.id, 'title', b.title, 'author', b.author, 'cover_url', b.cover_url, 'isbn', b.isbn)
            )
          )
          FROM loan_items li
          JOIN books b ON li.book_id = b.id
          WHERE li.loan_id = l.id
        ) as items
      FROM loans l
      LEFT JOIN profiles p ON l.user_id = p.id
      WHERE l.status IN ('active', 'overdue')
      ORDER BY CASE WHEN l.status = 'overdue' THEN 0 ELSE 1 END, l.created_at DESC
    `;

    if (rows) activeLoans = rows as unknown as LoanWithDetails[];
  } catch (err) {
    console.warn('Error fetching active loans from NeonDB:', err);
  }

  return <AdminLoansClient activeLoans={activeLoans} />;
}
