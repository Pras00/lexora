import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { queryRows } from '@/lib/db/neon';
import { processExpiredRequests } from '@/lib/services/request-expiry';
import { uuidSchema } from '@/lib/validations/common.schema';
import type { LoanRequestWithDetails } from '@/types';
import { RequestDetailClient } from './RequestDetailClient';

export const metadata: Metadata = {
  title: 'Detail Pengajuan — Lexora',
};

interface RequestDetailPageProps {
  readonly params: Promise<{ id: string }>;
}

export default async function RequestDetailPage({
  params,
}: Readonly<RequestDetailPageProps>) {
  const { user, profile } = await getCurrentUser();
  if (!user || !profile) {
    redirect('/login');
  }

  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) {
    notFound();
  }

  const isAdmin = profile.role === 'admin';
  let request: LoanRequestWithDetails | null = null;

  try {
    await processExpiredRequests();
    const rows = isAdmin
      ? await queryRows<LoanRequestWithDetails>`
          SELECT lr.*,
            (
              SELECT json_agg(
                json_build_object(
                  'id', lri.id,
                  'status', lri.status,
                  'rejection_reason', lri.rejection_reason,
                  'book', json_build_object('id', b.id, 'title', b.title, 'author', b.author, 'cover_url', b.cover_url)
                )
              )
              FROM public.loan_request_items lri
              JOIN public.books b ON lri.book_id = b.id
              WHERE lri.request_id = lr.id
            ) AS items,
            (
              SELECT row_to_json(pp.*)
              FROM public.pickup_passes pp
              WHERE pp.request_id = lr.id
              LIMIT 1
            ) AS pass,
            (
              SELECT json_build_object(
                'id', p.id,
                'email', p.email,
                'role', p.role,
                'full_name', p.full_name,
                'phone', p.phone,
                'member_number', p.member_number,
                'status', p.status
              )
              FROM public.profiles p
              WHERE p.id = lr.user_id
              LIMIT 1
            ) AS "user"
          FROM public.loan_requests lr
          WHERE lr.id = ${id}::uuid
          LIMIT 1
        `
      : await queryRows<LoanRequestWithDetails>`
          SELECT lr.*,
            (
              SELECT json_agg(
                json_build_object(
                  'id', lri.id,
                  'status', lri.status,
                  'rejection_reason', lri.rejection_reason,
                  'book', json_build_object('id', b.id, 'title', b.title, 'author', b.author, 'cover_url', b.cover_url)
                )
              )
              FROM public.loan_request_items lri
              JOIN public.books b ON lri.book_id = b.id
              WHERE lri.request_id = lr.id
            ) AS items,
            (
              SELECT row_to_json(pp.*)
              FROM public.pickup_passes pp
              WHERE pp.request_id = lr.id
              LIMIT 1
            ) AS pass,
            (
              SELECT json_build_object(
                'id', p.id,
                'email', p.email,
                'role', p.role,
                'full_name', p.full_name,
                'phone', p.phone,
                'member_number', p.member_number,
                'status', p.status
              )
              FROM public.profiles p
              WHERE p.id = lr.user_id
              LIMIT 1
            ) AS "user"
          FROM public.loan_requests lr
          WHERE lr.id = ${id}::uuid
            AND lr.user_id = ${user.id}::uuid
          LIMIT 1
        `;

    request = rows[0] ?? null;
  } catch (err) {
    console.warn('[Lexora] Error fetching request detail from NeonDB:', err);
  }

  if (!request) {
    notFound();
  }

  return <RequestDetailClient request={request} />;
}
