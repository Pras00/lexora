import type { Metadata } from 'next';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import { markOverdueLoans } from '@/lib/services/circulation';
import { queryRows } from '@/lib/db/neon';
import { PageHeader } from '@/components/shared/PageHeader';
import { AlertBanner } from '@/components/shared/AlertBanner';
import { DataTableCard, DataTableHeader } from '@/components/shared/DataTable';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { EmptyState } from '@/components/shared/EmptyState';
import { formatCurrency, formatDate } from '@/lib/utils';
import { FINE_TYPE_LABELS } from '@/lib/constants/circulation';
import { ShieldCheck } from 'lucide-react';
import type { FineWithDetails } from '@/types';

export const metadata: Metadata = {
  title: 'Daftar Denda — Lexora',
};

export default async function FinesPage() {
  let fines: FineWithDetails[] = [];
  let totalUnpaid = 0;
  let dbError = false;

  try {
    const { user } = await getCurrentUser();

    if (!user || !process.env.DATABASE_URL) {
      dbError = !process.env.DATABASE_URL;
    } else {
      await markOverdueLoans(user.id);
      const data = await queryRows<FineWithDetails>`
        SELECT
          f.id,
          f.loan_item_id,
          f.user_id,
          f.type,
          f.amount::float AS amount,
          f.status,
          f.days_overdue,
          f.paid_at,
          f.created_at,
          json_build_object(
            'id', li.id,
            'status', li.status,
            'due_date', li.due_date,
            'damage_level', li.damage_level,
            'book', CASE
              WHEN b.id IS NOT NULL THEN json_build_object(
                'id', b.id,
                'title', b.title,
                'author', b.author,
                'cover_url', b.cover_url
              )
              ELSE NULL
            END
          ) AS loan_item
        FROM public.fines f
        LEFT JOIN public.loan_items li ON f.loan_item_id = li.id
        LEFT JOIN public.books b ON li.book_id = b.id
        WHERE f.user_id = ${user.id}
        ORDER BY f.created_at DESC
        LIMIT 200
      `;

      fines = data;
      totalUnpaid = fines
        .filter((f) => f.status === 'unpaid')
        .reduce((acc, f) => acc + Number(f.amount), 0);
    }
  } catch (err) {
    console.warn('[Lexora] Error fetching fines from NeonDB:', err);
    dbError = true;
  }

  const unpaidFines = fines.filter((f) => f.status === 'unpaid');
  const paidFines = fines.filter((f) => f.status === 'paid');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Daftar Denda & Kewajiban"
        description="Informasi denda keterlambatan atau ganti rugi fisik buku perpustakaan."
      />

      {dbError && (
        <AlertBanner
          type="error"
          message="Data denda sedang tidak dapat dimuat dari server database. Jangan menganggap tagihan lunas — silakan muat ulang halaman beberapa saat lagi."
        />
      )}

      {!dbError && totalUnpaid > 0 && (
        <section
          aria-labelledby="unpaid-total-heading"
          className="p-5 sm:p-6 rounded-2xl border-2 border-rose-500/40 bg-rose-50/50 dark:bg-rose-950/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div>
            <h2
              id="unpaid-total-heading"
              className="text-xs font-semibold text-rose-700 dark:text-rose-300 uppercase tracking-wider"
            >
              Total Denda Aktif Belum Lunas
            </h2>
            <p className="text-3xl font-extrabold text-rose-700 dark:text-rose-300 mt-1 tabular-nums">
              {formatCurrency(totalUnpaid)}
            </p>
            <p className="text-xs text-muted mt-1">
              Pengajuan peminjaman baru terkunci hingga denda ini diselesaikan.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-surface border border-border text-xs text-foreground max-w-sm leading-relaxed">
            <p className="font-semibold mb-1">Cara Pembayaran</p>
            <p className="text-muted">
              Datang ke loket sirkulasi fisik perpustakaan dan lakukan pembayaran tunai atau QRIS kepada petugas untuk verifikasi pelunasan.
            </p>
          </div>
        </section>
      )}

      {!dbError && unpaidFines.length > 0 && (
        <section aria-labelledby="unpaid-fines-heading" className="space-y-3">
          <h2 id="unpaid-fines-heading" className="text-sm font-bold text-foreground">
            Denda yang Perlu Diselesaikan ({unpaidFines.length})
          </h2>
          <DataTableCard>
            <table className="w-full text-sm">
              <DataTableHeader>
                <tr>
                  <th className="px-4 py-3 text-left">Buku Terkait</th>
                  <th className="px-4 py-3 text-left">Jenis Denda</th>
                  <th className="px-4 py-3 text-left whitespace-nowrap">
                    Keterlambatan
                  </th>
                  <th className="px-4 py-3 text-right whitespace-nowrap">
                    Nominal
                  </th>
                  <th className="px-4 py-3 text-left">Status</th>
                </tr>
              </DataTableHeader>
              <tbody className="divide-y divide-border/70 text-foreground">
                {unpaidFines.map((fine) => {
                  const book = fine.loan_item?.book;
                  return (
                    <tr key={fine.id} className="hover:bg-surface-secondary/45">
                      <td className="px-4 py-3.5 text-xs sm:text-sm font-semibold">
                        {book?.id ? (
                          <Link
                            href={`/catalog/${book.id}`}
                            className="hover:text-primary dark:hover:text-indigo-300 transition-colors"
                          >
                            {book.title}
                          </Link>
                        ) : (
                          'Buku Perpustakaan'
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-muted">
                        {FINE_TYPE_LABELS[fine.type] || fine.type}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-muted whitespace-nowrap tabular-nums">
                        {fine.days_overdue ? `${fine.days_overdue} hari` : '-'}
                      </td>
                      <td className="px-4 py-3.5 text-xs sm:text-sm font-bold text-rose-700 dark:text-rose-300 text-right whitespace-nowrap tabular-nums">
                        {formatCurrency(fine.amount)}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <StatusBadge status={fine.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </DataTableCard>
        </section>
      )}

      {!dbError && paidFines.length > 0 && (
        <section aria-labelledby="paid-fines-heading" className="space-y-3 pt-2">
          <h2 id="paid-fines-heading" className="text-sm font-bold text-foreground">
            Riwayat Denda Lunas ({paidFines.length})
          </h2>
          <DataTableCard>
            <table className="w-full text-sm">
              <DataTableHeader>
                <tr>
                  <th className="px-4 py-3 text-left">Buku Terkait</th>
                  <th className="px-4 py-3 text-left">Jenis Denda</th>
                  <th className="px-4 py-3 text-right whitespace-nowrap">
                    Nominal
                  </th>
                  <th className="px-4 py-3 text-left whitespace-nowrap">
                    Tanggal Lunas
                  </th>
                  <th className="px-4 py-3 text-left">Status</th>
                </tr>
              </DataTableHeader>
              <tbody className="divide-y divide-border/70 text-foreground">
                {paidFines.map((fine) => {
                  const book = fine.loan_item?.book;
                  return (
                    <tr key={fine.id} className="hover:bg-surface-secondary/45">
                      <td className="px-4 py-3.5 text-xs sm:text-sm font-medium">
                        {book?.id ? (
                          <Link
                            href={`/catalog/${book.id}`}
                            className="hover:text-primary dark:hover:text-indigo-300 transition-colors"
                          >
                            {book.title}
                          </Link>
                        ) : (
                          'Buku Perpustakaan'
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-muted">
                        {FINE_TYPE_LABELS[fine.type] || fine.type}
                      </td>
                      <td className="px-4 py-3.5 text-xs sm:text-sm text-right whitespace-nowrap tabular-nums">
                        {formatCurrency(fine.amount)}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-muted whitespace-nowrap tabular-nums">
                        {formatDate(fine.paid_at)}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <StatusBadge status={fine.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </DataTableCard>
        </section>
      )}

      {!dbError && fines.length === 0 && (
        <EmptyState
          icon={ShieldCheck}
          title="Tidak Ada Catatan Denda"
          description="Saat ini tidak ada tagihan denda keterlambatan maupun ganti rugi yang aktif atau pernah tercatat pada akun Anda."
        />
      )}
    </div>
  );
}
