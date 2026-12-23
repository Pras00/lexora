import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { queryRows } from '@/lib/db/neon';
import { uuidSchema } from '@/lib/validations/common.schema';
import type { LoanWithDetails } from '@/types';
import { LoanDetailClient } from './LoanDetailClient';

export const metadata: Metadata = {
  title: 'Detail Peminjaman — Lexora',
};

interface LoanDetailPageProps {
  readonly params: Promise<{ id: string }>;
}

export default async function LoanDetailPage({
  params,
}: Readonly<LoanDetailPageProps>) {
  const { user, profile } = await getCurrentUser();
  if (!user || !profile) {
    redirect('/login');
  }

  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) {
    notFound();
  }

  const isAdmin = profile.role === 'admin';
  let loan: LoanWithDetails | null = null;

  try {
    const rows = isAdmin
      ? await queryRows<LoanWithDetails>`
          SELECT l.*,
            (
              SELECT json_agg(
                json_build_object(
                  'id', li.id,
                  'status', li.status,
                  'due_date', li.due_date,
                  'extension_count', li.extension_count,
                  'returned_at', li.returned_at,
                  'damage_level', li.damage_level,
                  'replacement_cost', li.replacement_cost,
                  'book', json_build_object('id', b.id, 'title', b.title, 'author', b.author, 'cover_url', b.cover_url, 'isbn', b.isbn)
                )
              )
              FROM public.loan_items li
              JOIN public.books b ON li.book_id = b.id
              WHERE li.loan_id = l.id
            ) AS items
          FROM public.loans l
          WHERE l.id = ${id}::uuid
          LIMIT 1
        `
      : await queryRows<LoanWithDetails>`
          SELECT l.*,
            (
              SELECT json_agg(
                json_build_object(
                  'id', li.id,
                  'status', li.status,
                  'due_date', li.due_date,
                  'extension_count', li.extension_count,
                  'returned_at', li.returned_at,
                  'damage_level', li.damage_level,
                  'replacement_cost', li.replacement_cost,
                  'book', json_build_object('id', b.id, 'title', b.title, 'author', b.author, 'cover_url', b.cover_url, 'isbn', b.isbn)
                )
              )
              FROM public.loan_items li
              JOIN public.books b ON li.book_id = b.id
              WHERE li.loan_id = l.id
            ) AS items
          FROM public.loans l
          WHERE l.id = ${id}::uuid
            AND l.user_id = ${user.id}::uuid
          LIMIT 1
        `;

    loan = rows[0] ?? null;
  } catch (err) {
    console.warn('[Lexora] Error fetching loan detail from NeonDB:', err);
  }

  if (!loan) {
    notFound();
  }

  return <LoanDetailClient loan={loan} />;
}
