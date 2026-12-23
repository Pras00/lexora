import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { queryRows } from '@/lib/db/neon';
import { uuidSchema } from '@/lib/validations/common.schema';
import { AdminLoanReturnClient } from './AdminLoanReturnClient';
import type { LoanWithDetails } from '@/types';

export const metadata: Metadata = {
  title: 'Proses Pengembalian — Admin Lexora',
};

interface AdminLoanDetailPageProps {
  readonly params: Promise<{ id: string }>;
}

export default async function AdminLoanDetailPage({
  params,
}: Readonly<AdminLoanDetailPageProps>) {
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) {
    notFound();
  }

  let loan: LoanWithDetails | null = null;

  try {
    const rows = await queryRows<LoanWithDetails>`
      SELECT l.*,
        json_build_object(
          'id', p.id,
          'full_name', p.full_name,
          'member_number', p.member_number,
          'phone', p.phone
        ) AS "user",
        (
          SELECT json_agg(
            json_build_object(
              'id', li.id,
              'status', li.status,
              'due_date', li.due_date,
              'returned_at', li.returned_at,
              'damage_level', li.damage_level,
              'book', json_build_object(
                'id', b.id,
                'title', b.title,
                'author', b.author,
                'price', b.price,
                'cover_url', b.cover_url,
                'isbn', b.isbn
              )
            )
          )
          FROM public.loan_items li
          JOIN public.books b ON li.book_id = b.id
          WHERE li.loan_id = l.id
        ) AS items
      FROM public.loans l
      LEFT JOIN public.profiles p ON l.user_id = p.id
      WHERE l.id = ${id}::uuid
      LIMIT 1
    `;

    loan = rows[0] ?? null;
  } catch (err) {
    console.warn('[Lexora] Error fetching loan return detail from NeonDB:', err);
  }

  if (!loan) {
    notFound();
  }

  return <AdminLoanReturnClient loan={loan} />;
}
