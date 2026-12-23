import type { Metadata } from 'next';
import Link from 'next/link';
import { History, BookOpen } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { queryRows } from '@/lib/db/neon';
import { PageHeader } from '@/components/shared/PageHeader';
import { AlertBanner } from '@/components/shared/AlertBanner';
import { DataTableCard, DataTableHeader } from '@/components/shared/DataTable';
import { BookCover } from '@/components/shared/BookCover';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { EmptyState } from '@/components/shared/EmptyState';
import { formatDate } from '@/lib/utils';
import type { DamageLevel } from '@/types';

export const metadata: Metadata = {
  title: 'Riwayat Peminjaman — Lexora',
};

interface ReturnedHistoryRow {
  id: string;
  returned_at: string | null;
  damage_level: DamageLevel;
  book: {
    id: string;
    title: string;
    author: string;
    cover_url: string | null;
    isbn: string;
  } | null;
  loan: {
    user_id: string;
    pickup_confirmed_at: string | null;
  } | null;
}

export default async function HistoryPage() {
  let returnedItems: ReturnedHistoryRow[] = [];
  let dbError = false;

  try {
    const { user } = await getCurrentUser();

    if (!user || !process.env.DATABASE_URL) {
      dbError = !process.env.DATABASE_URL;
    } else {
      returnedItems = await queryRows<ReturnedHistoryRow>`
        SELECT
          li.id,
          li.returned_at,
          li.damage_level,
          json_build_object(
            'id', b.id,
            'title', b.title,
            'author', b.author,
            'cover_url', b.cover_url,
            'isbn', b.isbn
          ) AS book,
          json_build_object(
            'user_id', l.user_id,
            'pickup_confirmed_at', l.pickup_confirmed_at
          ) AS loan
        FROM public.loan_items li
        JOIN public.loans l ON li.loan_id = l.id
        JOIN public.books b ON li.book_id = b.id
        WHERE l.user_id = ${user.id}
          AND li.status IN ('returned', 'damaged', 'lost')
        ORDER BY li.returned_at DESC NULLS LAST
        LIMIT 200
      `;
    }
  } catch (err) {
    console.warn('[Lexora] Error fetching history from NeonDB:', err);
    dbError = true;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Riwayat Peminjaman Selesai"
        description="Daftar buku yang pernah Anda pinjam dan telah selesai diproses di perpustakaan."
      />

      {dbError && (
        <AlertBanner
          type="error"
          message="Riwayat peminjaman sedang tidak dapat dimuat dari server database. Silakan muat ulang halaman beberapa saat lagi."
        />
      )}

      {!dbError && returnedItems.length > 0 ? (
        <section aria-labelledby="history-table-heading">
          <h2 id="history-table-heading" className="sr-only">
            Tabel Riwayat Pengembalian Buku
          </h2>
          <DataTableCard>
            <table className="w-full text-sm">
              <DataTableHeader>
                <tr>
                  <th className="px-4 py-3 text-left">Buku</th>
                  <th className="px-4 py-3 text-left whitespace-nowrap">
                    Tanggal Ambil
                  </th>
                  <th className="px-4 py-3 text-left whitespace-nowrap">
                    Tanggal Kembali
                  </th>
                  <th className="px-4 py-3 text-left">Kondisi</th>
                </tr>
              </DataTableHeader>
              <tbody className="divide-y divide-border/70 text-foreground">
                {returnedItems.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-surface-secondary/45 transition-colors"
                  >
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <Link
                          href={`/catalog/${item.book?.id}`}
                          className="w-9 aspect-2/3 rounded-md overflow-hidden border border-border shrink-0"
                          tabIndex={-1}
                          aria-hidden="true"
                        >
                          <BookCover
                            src={item.book?.cover_url}
                            alt={item.book?.title ?? 'Sampul buku'}
                            sizes="36px"
                            className="w-full h-full"
                            iconClassName="w-4 h-4"
                          />
                        </Link>
                        <div className="min-w-0">
                          <Link
                            href={`/catalog/${item.book?.id}`}
                            className="font-semibold text-xs sm:text-sm text-foreground hover:text-primary dark:hover:text-indigo-300 transition-colors line-clamp-1"
                          >
                            {item.book?.title}
                          </Link>
                          <p className="text-xs text-muted truncate">
                            {item.book?.author}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-muted whitespace-nowrap tabular-nums">
                      {item.loan?.pickup_confirmed_at
                        ? formatDate(item.loan.pickup_confirmed_at)
                        : '-'}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-muted whitespace-nowrap tabular-nums">
                      {item.returned_at ? formatDate(item.returned_at) : '-'}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <StatusBadge
                        status={
                          item.damage_level === 'none'
                            ? 'returned'
                            : item.damage_level
                        }
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </DataTableCard>
        </section>
      ) : !dbError ? (
        <EmptyState
          icon={History}
          title="Belum Ada Riwayat Peminjaman"
          description="Buku yang telah Anda pinjam dan kembalikan akan otomatis tercatat di sini."
          action={
            <Link
              href="/catalog"
              className="inline-flex items-center justify-center gap-2 px-5 min-h-11 text-sm font-semibold bg-primary text-white rounded-xl hover:bg-primary-hover shadow-xs transition-colors"
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>Pinjam Buku Pertama</span>
            </Link>
          }
        />
      ) : null}
    </div>
  );
}
