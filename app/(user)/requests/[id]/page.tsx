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

  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL belum dikonfigurasi.');
  }

  const isAdmin = profile.role === 'admin';
  await processExpiredRequests(isAdmin ? undefined : user.id);

  // Proyeksi kolom eksplisit (tidak membocorkan admin_id / admin_notes ke RSC payload member)
  const rows = isAdmin
    ? await queryRows<LoanRequestWithDetails>`
        SELECT
          lr.id,
          lr.request_number,
          lr.user_id,
          lr.status,
          lr.requested_at,
          lr.processed_at,
          lr.expires_at,
          lr.pickup_deadline,
          lr.created_at,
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
            SELECT json_build_object(
              'id', pp.id,
              'pickup_code', pp.pickup_code,
              'status', pp.status,
              'expires_at', pp.expires_at,
              'used_at', pp.used_at
            )
            FROM public.pickup_passes pp
            WHERE pp.request_id = lr.id
            LIMIT 1
          ) AS pass
        FROM public.loan_requests lr
        WHERE lr.id = ${id}::uuid
        LIMIT 1
      `
    : await queryRows<LoanRequestWithDetails>`
        SELECT
          lr.id,
          lr.request_number,
          lr.user_id,
          lr.status,
          lr.requested_at,
          lr.processed_at,
          lr.expires_at,
          lr.pickup_deadline,
          lr.created_at,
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
            SELECT json_build_object(
              'id', pp.id,
              'pickup_code', pp.pickup_code,
              'status', pp.status,
              'expires_at', pp.expires_at,
              'used_at', pp.used_at
            )
            FROM public.pickup_passes pp
            WHERE pp.request_id = lr.id
            LIMIT 1
          ) AS pass
        FROM public.loan_requests lr
        WHERE lr.id = ${id}::uuid
          AND lr.user_id = ${user.id}::uuid
        LIMIT 1
      `;

  const request = rows[0] ?? null;
  if (!request) {
    notFound();
  }

  return <RequestDetailClient request={request} />;
}
