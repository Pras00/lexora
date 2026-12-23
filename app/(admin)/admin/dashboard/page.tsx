import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowRightLeft,
  BookOpen,
  CircleAlert,
  Inbox,
  KeyRound,
  Plus,
} from 'lucide-react';
import { sql } from '@/lib/db/neon';
import { processExpiredRequests } from '@/lib/services/request-expiry';
import { markOverdueLoans } from '@/lib/services/circulation';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/dashboard/StatCard';
import { EmptyState } from '@/components/shared/EmptyState';
import {
  RequestsTable,
  type RequestsTableRow,
} from '@/components/requests/RequestsTable';

export const metadata: Metadata = {
  title: 'Dashboard Pustakawan — Admin Lexora',
};

export default async function AdminDashboardPage() {
  let totalBooks = 0;
  let availableBooks = 0;
  let pendingRequestsCount = 0;
  let activeLoansCount = 0;
  let overdueLoansCount = 0;
  let unpaidFinesCount = 0;
  let recentRequests: RequestsTableRow[] = [];

  try {
    if (process.env.DATABASE_URL) {
      await Promise.all([processExpiredRequests(), markOverdueLoans()]);

      const [booksData, requestsCount, loansCount, finesCount, recentReq] =
        await Promise.all([
          sql`
            SELECT
              COALESCE(SUM(total_stock), 0)::int AS total,
              COALESCE(SUM(available_stock), 0)::int AS available
            FROM public.books
            WHERE status = 'active'
          `,
          sql`SELECT COUNT(*)::int AS count FROM public.loan_requests WHERE status = 'pending'`,
          sql`
            SELECT
              COUNT(*)::int AS active_count,
              COUNT(CASE WHEN status = 'overdue' THEN 1 END)::int AS overdue_count
            FROM public.loans
            WHERE status IN ('active', 'overdue')
          `,
          sql`SELECT COUNT(*)::int AS count FROM public.fines WHERE status = 'unpaid'`,
          sql`
            SELECT lr.id, lr.request_number, lr.requested_at, lr.expires_at, lr.pickup_deadline, lr.status,
              json_build_object('full_name', p.full_name, 'member_number', p.member_number) AS user,
              (
                SELECT json_agg(
                  json_build_object(
                    'id', lri.id,
                    'book', json_build_object(
                      'id', b.id,
                      'title', b.title,
                      'cover_url', b.cover_url
                    )
                  )
                )
                FROM public.loan_request_items lri
                JOIN public.books b ON lri.book_id = b.id
                WHERE lri.request_id = lr.id
              ) AS items
            FROM public.loan_requests lr
            LEFT JOIN public.profiles p ON lr.user_id = p.id
            ORDER BY CASE WHEN lr.status = 'pending' THEN 0 ELSE 1 END, lr.created_at DESC
            LIMIT 5
          `,
        ]);

      if (booksData[0]) {
        totalBooks = Number(booksData[0].total) || 0;
        availableBooks = Number(booksData[0].available) || 0;
      }
      if (requestsCount[0]) {
        pendingRequestsCount = Number(requestsCount[0].count) || 0;
      }
      if (loansCount[0]) {
        activeLoansCount = Number(loansCount[0].active_count) || 0;
        overdueLoansCount = Number(loansCount[0].overdue_count) || 0;
      }
      if (finesCount[0]) {
        unpaidFinesCount = Number(finesCount[0].count) || 0;
      }
      if (recentReq) {
        recentRequests = recentReq as unknown as RequestsTableRow[];
      }
    }
  } catch (err) {
    console.warn('Admin dashboard fetch error from NeonDB:', err);
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard Pustakawan"
        description="Ringkasan operasional sirkulasi, ketersediaan rak, dan antrean layanan hari ini."
        action={
          <>
            <Link
              href="/admin/loans"
              className="inline-flex items-center gap-2 min-h-10 px-4 rounded-xl border border-border bg-surface hover:bg-surface-secondary text-xs font-semibold text-foreground transition-colors shadow-xs"
            >
              <KeyRound className="w-4 h-4 text-primary dark:text-accent" aria-hidden="true" />
              <span>Konfirmasi Pengambilan</span>
            </Link>
            <Link
              href="/admin/books/new"
              className="inline-flex items-center gap-1.5 min-h-10 px-4 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-semibold transition-colors shadow-xs"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Tambah Buku</span>
            </Link>
          </>
        }
      />

      {/* Ringkasan Operasional — Sorotan hanya muncul bila perlu tindakan */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Pengajuan menunggu"
          value={pendingRequestsCount}
          unit="pengajuan"
          description={
            pendingRequestsCount > 0
              ? 'Perlu verifikasi fisik di rak'
              : 'Seluruh antrean sudah terproses'
          }
          icon={Inbox}
          variant={pendingRequestsCount > 0 ? 'amber' : 'default'}
          highlight={pendingRequestsCount > 0}
        />
        <StatCard
          title="Peminjaman berjalan"
          value={activeLoansCount}
          unit="transaksi"
          description={
            overdueLoansCount > 0
              ? `${overdueLoansCount} transaksi melewati jatuh tempo`
              : 'Tidak ada buku terlambat'
          }
          icon={ArrowRightLeft}
          variant={overdueLoansCount > 0 ? 'rose' : 'primary'}
          highlight={overdueLoansCount > 0}
        />
        <StatCard
          title="Stok rak aktif"
          value={availableBooks}
          unit={`/ ${totalBooks} eks.`}
          description="Buku aktif siap dipinjam"
          icon={BookOpen}
          variant="emerald"
        />
        <StatCard
          title="Denda belum lunas"
          value={unpaidFinesCount}
          unit="tagihan"
          description={
            unpaidFinesCount > 0
              ? 'Menunggu pelunasan di loket'
              : 'Tidak ada tunggakan aktif'
          }
          icon={CircleAlert}
          variant={unpaidFinesCount > 0 ? 'rose' : 'default'}
          highlight={unpaidFinesCount > 0}
        />
      </div>

      {/* Antrean Pengajuan Terbaru */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-foreground">
              Pengajuan peminjaman terbaru
            </h2>
            <p className="text-xs text-muted mt-0.5">
              Pengajuan menunggu ditampilkan paling atas agar cepat ditindaklanjuti.
            </p>
          </div>
          <Link
            href="/admin/requests"
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary dark:text-accent hover:underline"
          >
            <span>Lihat semua pengajuan</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        {recentRequests.length > 0 ? (
          <RequestsTable requests={recentRequests} />
        ) : (
          <EmptyState
            icon={Inbox}
            title="Belum ada pengajuan masuk"
            description="Saat ini seluruh pengajuan peminjaman buku anggota sudah selesai diproses."
          />
        )}
      </section>
    </div>
  );
}
