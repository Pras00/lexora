import type { Metadata } from 'next';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import { markOverdueLoans } from '@/lib/services/circulation';
import { processExpiredRequests } from '@/lib/services/request-expiry';
import { queryRows } from '@/lib/db/neon';
import { PageHeader } from '@/components/shared/PageHeader';
import { AlertBanner } from '@/components/shared/AlertBanner';
import { StatCard } from '@/components/dashboard/StatCard';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { BookCover } from '@/components/shared/BookCover';
import {
  diffWibCalendarDays,
  formatCurrency,
  formatDate,
} from '@/lib/utils';
import {
  BookmarkCheck,
  Clock,
  CircleAlert,
  History,
  BookOpen,
  ArrowRight,
  QrCode,
  Calendar,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'Dashboard Anggota — Lexora',
};

interface LoanItemRow {
  id: string;
  loan_id: string;
  book_id: string;
  status: string;
  due_date: string;
  title: string;
  author: string;
  cover_url: string | null;
}

interface ActivePassRow {
  id: string;
  request_number: string;
}

function getDueUrgency(dueDateStr: string) {
  const diffDays = diffWibCalendarDays(dueDateStr, new Date());

  if (diffDays < 0) {
    return {
      text: `Terlambat ${Math.abs(diffDays)} hari`,
      className:
        'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border-rose-200 dark:border-rose-900/50',
    };
  }
  if (diffDays === 0) {
    return {
      text: 'Jatuh tempo hari ini',
      className:
        'bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300 border-amber-200 dark:border-amber-900/50',
    };
  }
  if (diffDays <= 2) {
    return {
      text: `${diffDays} hari lagi`,
      className:
        'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border-amber-200 dark:border-amber-900/50',
    };
  }
  return {
    text: `${diffDays} hari tersisa`,
    className:
      'bg-surface-secondary text-foreground border-border',
  };
}

export default async function DashboardPage() {
  const { user, profile } = await getCurrentUser();
  let activeLoanItems: LoanItemRow[] = [];
  let pendingRequestsCount = 0;
  let unpaidFinesTotal = 0;
  let completedLoansCount = 0;
  let activePasses: ActivePassRow[] = [];
  let dbError = false;

  try {
    if (!user || !process.env.DATABASE_URL) {
      dbError = !process.env.DATABASE_URL;
    } else {
      await Promise.all([
        processExpiredRequests(user.id),
        markOverdueLoans(user.id),
      ]);

      const [loanItems, pendingRows, unpaidRows, completedRows, passRows] =
        await Promise.all([
          queryRows<LoanItemRow>`
            SELECT
              li.id,
              li.loan_id,
              li.book_id,
              li.status,
              li.due_date,
              b.title,
              b.author,
              b.cover_url
            FROM public.loan_items li
            JOIN public.loans l ON l.id = li.loan_id
            JOIN public.books b ON b.id = li.book_id
            WHERE l.user_id = ${user.id}
              AND l.status IN ('active', 'overdue')
              AND li.status IN ('borrowed', 'overdue')
            ORDER BY li.due_date ASC
            LIMIT 12
          `,
          queryRows<{ count: string | number }>`
            SELECT COUNT(*) AS count
            FROM public.loan_requests
            WHERE user_id = ${user.id} AND status = 'pending'
          `,
          queryRows<{ total: string | number }>`
            SELECT COALESCE(SUM(amount), 0) AS total
            FROM public.fines
            WHERE user_id = ${user.id} AND status = 'unpaid'
          `,
          queryRows<{ count: string | number }>`
            SELECT COUNT(*) AS count
            FROM public.loan_items li
            JOIN public.loans l ON l.id = li.loan_id
            WHERE l.user_id = ${user.id}
              AND li.status IN ('returned', 'damaged', 'lost')
          `,
          queryRows<ActivePassRow>`
            SELECT lr.id, lr.request_number
            FROM public.loan_requests lr
            JOIN public.pickup_passes pp ON pp.request_id = lr.id
            WHERE lr.user_id = ${user.id}
              AND lr.status = 'approved'
              AND pp.status = 'active'
              AND pp.expires_at > now()
            ORDER BY pp.expires_at ASC
            LIMIT 5
          `,
        ]);

      activeLoanItems = loanItems;
      pendingRequestsCount = Number(pendingRows[0]?.count ?? 0);
      unpaidFinesTotal = Number(unpaidRows[0]?.total ?? 0);
      completedLoansCount = Number(completedRows[0]?.count ?? 0);
      activePasses = passRows;
    }
  } catch (err) {
    console.warn('[Lexora] Dashboard data fetch error:', err);
    dbError = true;
  }

  const activeLoansCount = activeLoanItems.length;
  const isSuspended =
    profile?.status === 'suspended' &&
    (!profile.suspended_until || new Date(profile.suspended_until) > new Date());

  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard Anggota"
        description="Pantau status peminjaman, batas pengembalian, dan aktivitas perpustakaan Anda."
        action={
          <Link
            href="/catalog"
            className="inline-flex items-center justify-center gap-2 px-4 min-h-11 sm:min-h-10 text-sm font-semibold bg-primary text-white rounded-xl hover:bg-primary-hover shadow-xs transition-colors"
          >
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <span>Pinjam Buku Baru</span>
          </Link>
        }
      />

      {dbError && (
        <AlertBanner
          type="error"
          message="Data dashboard sedang tidak dapat dimuat dari database. Angka di bawah mungkin belum akurat, silakan muat ulang halaman beberapa saat lagi."
        />
      )}

      {isSuspended && (
        <AlertBanner
          type="warning"
          message={`Akun Anda sedang ditangguhkan sementara${profile?.suspended_until ? ` hingga ${formatDate(profile.suspended_until)}` : ''} karena riwayat tidak mengambil buku (no-show). Selama masa penangguhan, pengajuan peminjaman baru dinonaktifkan.`}
        />
      )}

      {/* ── 4 Stat Cards (Clickable) ──────────────────────────────── */}
      <section aria-labelledby="summary-heading">
        <h2 id="summary-heading" className="sr-only">
          Ringkasan Aktivitas Peminjaman
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Buku Dipinjam"
            value={activeLoansCount}
            description="Buku fisik aktif di tangan Anda"
            icon={BookmarkCheck}
            variant={activeLoansCount > 0 ? 'primary' : 'default'}
            highlight={activeLoansCount > 0}
            href="/loans"
          />
          <StatCard
            title="Pengajuan Menunggu"
            value={pendingRequestsCount}
            description="Menunggu verifikasi pustakawan"
            icon={Clock}
            variant={pendingRequestsCount > 0 ? 'amber' : 'default'}
            highlight={pendingRequestsCount > 0}
            href="/requests"
          />
          <StatCard
            title="Denda Belum Lunas"
            value={formatCurrency(unpaidFinesTotal)}
            description={
              unpaidFinesTotal > 0
                ? 'Harap lunasi di loket sirkulasi'
                : 'Tidak ada tagihan denda'
            }
            icon={CircleAlert}
            variant={unpaidFinesTotal > 0 ? 'rose' : 'default'}
            highlight={unpaidFinesTotal > 0}
            href="/fines"
          />
          <StatCard
            title="Riwayat Selesai"
            value={completedLoansCount}
            description="Total buku telah dikembalikan"
            icon={History}
            variant={completedLoansCount > 0 ? 'emerald' : 'default'}
            href="/history"
          />
        </div>
      </section>

      {/* ── Pickup Pass Banner ────────────────────────────────────── */}
      {activePasses.length > 0 && (
        <section
          aria-labelledby="pickup-pass-heading"
          className="rounded-2xl border border-primary/25 dark:border-indigo-400/30 bg-accent-subtle p-5 shadow-xs"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center shadow-xs shrink-0 mt-0.5">
                <QrCode className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2
                    id="pickup-pass-heading"
                    className="font-bold text-sm text-foreground"
                  >
                    QR Pickup Pass Siap Digunakan
                  </h2>
                  <span className="inline-flex items-center px-2 py-0.5 text-xs font-semibold rounded-full bg-emerald-600 text-white">
                    Siap Ambil
                  </span>
                </div>
                <p className="text-xs text-muted mt-1 max-w-xl leading-relaxed">
                  Pengajuan peminjaman Anda telah disetujui oleh pustakawan.
                  Tunjukkan kode QR di loket sirkulasi sebelum batas pengambilan berakhir.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {activePasses.map((p) => (
                <Link
                  key={p.id}
                  href={`/requests/${p.id}`}
                  className="inline-flex items-center justify-center gap-1.5 px-4 min-h-11 sm:min-h-9 text-xs font-semibold bg-primary text-white rounded-xl hover:bg-primary-hover shadow-xs transition-colors"
                >
                  <span>Pass #{p.request_number}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Pinjaman Berjalan ────────────────────────────────────── */}
      <section aria-labelledby="active-loans-heading" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2
              id="active-loans-heading"
              className="text-base font-bold text-foreground"
            >
              Pinjaman Sedang Berjalan
            </h2>
            <p className="text-xs text-muted mt-0.5">
              Daftar buku yang sedang Anda bawa beserta batas waktu pengembalian.
            </p>
          </div>
          <Link
            href="/loans"
            className="text-xs font-semibold text-primary dark:text-indigo-300 hover:underline whitespace-nowrap shrink-0"
          >
            Lihat Semua Pinjaman →
          </Link>
        </div>

        {activeLoanItems.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeLoanItems.slice(0, 6).map((item) => {
              const urgency = getDueUrgency(item.due_date);

              return (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl bg-surface border border-border shadow-xs flex items-start gap-4 hover:border-primary/30 dark:hover:border-indigo-400/40 transition-colors"
                >
                  <Link
                    href={`/catalog/${item.book_id}`}
                    className="shrink-0 w-14 aspect-2/3 rounded-lg overflow-hidden border border-border"
                    tabIndex={-1}
                    aria-hidden="true"
                  >
                    <BookCover
                      src={item.cover_url}
                      alt={item.title}
                      sizes="56px"
                      className="w-full h-full"
                      iconClassName="w-5 h-5"
                    />
                  </Link>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <span
                        className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${urgency.className}`}
                      >
                        {urgency.text}
                      </span>
                      <StatusBadge status={item.status} />
                    </div>
                    <h3 className="text-sm font-bold text-foreground line-clamp-1">
                      <Link
                        href={`/catalog/${item.book_id}`}
                        className="hover:text-primary dark:hover:text-indigo-300 transition-colors"
                      >
                        {item.title}
                      </Link>
                    </h3>
                    <p className="text-xs font-medium text-muted mt-0.5 truncate">
                      {item.author}
                    </p>
                    <div className="flex items-center justify-between gap-2 mt-2.5 text-xs text-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Batas:</span>
                        <strong className="text-foreground font-semibold">
                          {formatDate(item.due_date)}
                        </strong>
                      </span>
                      <Link
                        href={`/loans/${item.loan_id}`}
                        className="font-semibold text-primary dark:text-indigo-300 hover:underline shrink-0"
                      >
                        Rincian
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="border border-dashed border-border-strong rounded-3xl bg-surface p-8 sm:p-10 text-center">
            <BookmarkCheck
              className="w-10 h-10 text-muted/50 mb-3 mx-auto stroke-1"
              aria-hidden="true"
            />
            <h3 className="text-base font-bold text-foreground mb-1">
              Tidak Ada Pinjaman Aktif
            </h3>
            <p className="text-sm text-muted max-w-sm mx-auto leading-relaxed">
              Anda tidak memiliki tanggungan peminjaman buku fisik saat ini.
              Gunakan tombol <strong className="text-foreground">Pinjam Buku Baru</strong> di atas untuk menjelajahi katalog.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
