import type { Metadata } from 'next';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import { markOverdueLoans } from '@/lib/services/circulation';
import { queryRows } from '@/lib/db/neon';
import { PageHeader } from '@/components/shared/PageHeader';
import { AlertBanner } from '@/components/shared/AlertBanner';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { EmptyState } from '@/components/shared/EmptyState';
import { BookCover } from '@/components/shared/BookCover';
import { diffWibCalendarDays, formatDate } from '@/lib/utils';
import { BookmarkCheck, Clock, ArrowRight, AlertTriangle } from 'lucide-react';
import type { Loan, LoanItem, Book } from '@/types';

export const metadata: Metadata = {
  title: 'Buku Dipinjam — Lexora',
};

type ActiveLoan = Loan & {
  items: (LoanItem & {
    book: Book | null;
  })[];
};

export default async function LoansPage() {
  let activeLoans: ActiveLoan[] = [];
  let dbError = false;

  try {
    const { user } = await getCurrentUser();

    if (!user || !process.env.DATABASE_URL) {
      dbError = !process.env.DATABASE_URL;
    } else {
      await markOverdueLoans(user.id);
      activeLoans = await queryRows<ActiveLoan>`
        SELECT
          l.id,
          l.request_id,
          l.user_id,
          l.pickup_confirmed_at,
          l.status,
          l.created_at,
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
                'book', json_build_object(
                  'id', b.id,
                  'title', b.title,
                  'author', b.author,
                  'cover_url', b.cover_url,
                  'isbn', b.isbn
                )
              )
            )
            FROM public.loan_items li
            JOIN public.books b ON li.book_id = b.id
            WHERE li.loan_id = l.id
              AND li.status IN ('borrowed', 'overdue')
          ) AS items
        FROM public.loans l
        WHERE l.user_id = ${user.id}
          AND l.status IN ('active', 'overdue')
        ORDER BY l.created_at DESC
      `;
    }
  } catch (err) {
    console.warn('[Lexora] Error fetching loans from NeonDB:', err);
    dbError = true;
  }

  const loansWithItems = activeLoans.filter(
    (loan) => (loan.items?.length ?? 0) > 0
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Buku yang Sedang Dipinjam"
        description="Pantau batas waktu pengembalian dan kelola perpanjangan buku fisik Anda."
      />

      {dbError && (
        <AlertBanner
          type="error"
          message="Daftar peminjaman sedang tidak dapat dimuat dari server database. Silakan muat ulang halaman beberapa saat lagi."
        />
      )}

      {!dbError && loansWithItems.length > 0 ? (
        <section aria-labelledby="active-loans-list" className="space-y-5">
          <h2 id="active-loans-list" className="sr-only">
            Daftar Pinjaman Aktif
          </h2>
          {loansWithItems.map((loan) => (
            <div
              key={loan.id}
              className="p-5 sm:p-6 rounded-2xl border border-border bg-surface shadow-xs space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-border gap-2">
                <div>
                  <span className="text-xs text-muted">
                    Tanggal Pengambilan Fisik
                  </span>
                  <p className="text-sm font-semibold text-foreground mt-0.5 tabular-nums">
                    {formatDate(loan.pickup_confirmed_at)}
                  </p>
                </div>
                <Link
                  href={`/loans/${loan.id}`}
                  className="inline-flex items-center gap-1.5 min-h-10 text-xs font-semibold text-primary dark:text-indigo-300 hover:underline shrink-0"
                >
                  <span>Kelola Pinjaman & Perpanjangan</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {loan.items?.map((item) => {
                  const diffDays = diffWibCalendarDays(item.due_date, new Date());
                  const isOverdue = item.status === 'overdue' || diffDays < 0;

                  return (
                    <article
                      key={item.id}
                      className="p-4 rounded-xl border border-border bg-surface-secondary/40 flex items-start gap-3.5"
                    >
                      <Link
                        href={`/catalog/${item.book?.id}`}
                        className="w-12 aspect-2/3 rounded-lg overflow-hidden border border-border shrink-0"
                        tabIndex={-1}
                        aria-hidden="true"
                      >
                        <BookCover
                          src={item.book?.cover_url}
                          alt={item.book?.title ?? 'Sampul buku'}
                          sizes="48px"
                          className="w-full h-full"
                          iconClassName="w-4 h-4"
                        />
                      </Link>

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold text-foreground line-clamp-1">
                            <Link
                              href={`/catalog/${item.book?.id}`}
                              className="hover:text-primary dark:hover:text-indigo-300 transition-colors"
                            >
                              {item.book?.title}
                            </Link>
                          </h3>
                          <StatusBadge status={isOverdue ? 'overdue' : item.status} />
                        </div>
                        <p className="text-xs text-muted mt-0.5 truncate">
                          {item.book?.author}
                        </p>

                        <div className="flex items-center gap-1.5 text-xs mt-2.5">
                          {isOverdue ? (
                            <span className="flex items-center gap-1 text-rose-700 dark:text-rose-300 font-semibold">
                              <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>
                                Terlambat {Math.abs(diffDays)} hari · Batas:{' '}
                                {formatDate(item.due_date)}
                              </span>
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-muted">
                              <Clock className="w-3.5 h-3.5 text-primary dark:text-indigo-300 shrink-0" aria-hidden="true" />
                              <span>
                                Jatuh tempo:{' '}
                                <strong className="text-foreground">
                                  {formatDate(item.due_date)}
                                </strong>
                              </span>
                            </span>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          ))}
        </section>
      ) : !dbError ? (
        <EmptyState
          icon={BookmarkCheck}
          title="Tidak Ada Pinjaman Aktif"
          description="Saat ini Anda tidak sedang meminjam buku fisik apa pun."
          action={
            <Link
              href="/catalog"
              className="inline-flex items-center justify-center px-5 min-h-11 text-sm font-semibold rounded-xl bg-primary hover:bg-primary-hover text-white shadow-xs transition-colors"
            >
              Pinjam Buku Sekarang
            </Link>
          }
        />
      ) : null}
    </div>
  );
}
