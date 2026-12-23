import type { Metadata } from 'next';
import { Suspense } from 'react';
import Link from 'next/link';
import { BookOpen } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { queryRows } from '@/lib/db/neon';
import { processExpiredRequests } from '@/lib/services/request-expiry';
import { PageHeader } from '@/components/shared/PageHeader';
import { AlertBanner } from '@/components/shared/AlertBanner';
import type { LoanRequestWithDetails } from '@/types';
import { RequestsClient } from './RequestsClient';

export const metadata: Metadata = {
  title: 'Pengajuan Peminjaman — Lexora',
};

export default async function RequestsPage() {
  const { user, profile } = await getCurrentUser();
  let requests: LoanRequestWithDetails[] = [];
  let activeLoansCount = 0;
  let dbError = false;

  try {
    if (!user || !process.env.DATABASE_URL) {
      dbError = !process.env.DATABASE_URL;
    } else {
      await processExpiredRequests(user.id);

      const [data, loansCountRes] = await Promise.all([
        queryRows<LoanRequestWithDetails>`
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
                  'book', json_build_object(
                    'id', b.id,
                    'title', b.title,
                    'author', b.author,
                    'cover_url', b.cover_url,
                    'published_year', b.published_year,
                    'publisher', b.publisher,
                    'isbn', b.isbn,
                    'price', b.price,
                    'category', CASE
                      WHEN c.id IS NOT NULL THEN json_build_object('name', c.name, 'slug', c.slug)
                      ELSE NULL
                    END
                  )
                )
              )
              FROM public.loan_request_items lri
              JOIN public.books b ON lri.book_id = b.id
              LEFT JOIN public.categories c ON b.category_id = c.id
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
          WHERE lr.user_id = ${user.id}
          ORDER BY lr.created_at DESC
        `,
        queryRows<{ count: string | number }>`
          SELECT COALESCE(COUNT(li.id), 0) AS count
          FROM public.loans l
          JOIN public.loan_items li ON li.loan_id = l.id
          WHERE l.user_id = ${user.id}
            AND l.status IN ('active', 'overdue')
            AND li.status IN ('borrowed', 'overdue')
        `,
      ]);

      requests = data;
      activeLoansCount = Number(loansCountRes[0]?.count ?? 0);
    }
  } catch (err) {
    console.warn('[Lexora] Error fetching requests from NeonDB:', err);
    dbError = true;
  }

  const isSuspended =
    profile?.status === 'suspended' &&
    (!profile.suspended_until || new Date(profile.suspended_until) > new Date());

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pengajuan Peminjaman Saya"
        description="Pantau status persetujuan pustakawan dan kartu pengambilan (pickup pass) buku Anda."
        action={
          <Link
            href="/catalog"
            className="inline-flex items-center justify-center gap-1.5 px-4 min-h-11 sm:min-h-10 text-sm font-semibold rounded-xl bg-primary hover:bg-primary-hover text-white shadow-xs transition-colors"
          >
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <span>Ajukan Buku Baru</span>
          </Link>
        }
      />

      {dbError && (
        <AlertBanner
          type="error"
          message="Daftar pengajuan sedang tidak dapat dimuat dari server database. Silakan muat ulang halaman beberapa saat lagi."
        />
      )}

      {isSuspended && (
        <AlertBanner
          type="warning"
          message="Akun Anda sedang dalam masa penangguhan sementara karena riwayat tidak mengambil buku (no-show). Pengajuan baru dinonaktifkan hingga masa penangguhan berakhir."
        />
      )}

      {!dbError && (
        <Suspense
          fallback={
            <div className="h-40 flex items-center justify-center text-sm text-muted">
              Memuat pengajuan...
            </div>
          }
        >
          <RequestsClient
            initialRequests={requests}
            activeLoansCount={activeLoansCount}
          />
        </Suspense>
      )}
    </div>
  );
}
