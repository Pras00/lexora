'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Clock, RefreshCw } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { AlertBanner } from '@/components/shared/AlertBanner';
import { BookCover } from '@/components/shared/BookCover';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { CIRCULATION_RULES } from '@/lib/constants/circulation';
import { diffWibCalendarDays, formatDate } from '@/lib/utils';
import { extendLoanItem } from '@/app/actions/loans';
import type { LoanWithDetails, LoanItemWithBook } from '@/types';

interface LoanDetailClientProps {
  readonly loan: LoanWithDetails;
}

function getExtendButtonLabel(
  isExtending: boolean,
  extensionCount: number,
  isOverdue: boolean,
  status: string
): string {
  if (isExtending) return 'Memproses...';
  if (status !== 'borrowed') return 'Sudah Diproses';
  if (extensionCount >= CIRCULATION_RULES.MAX_EXTENSIONS) {
    return `Maks. ${CIRCULATION_RULES.MAX_EXTENSIONS}x Perpanjangan`;
  }
  if (isOverdue) return 'Tidak Dapat Diperpanjang';
  return `Perpanjang +${CIRCULATION_RULES.EXTENSION_DAYS} Hari`;
}

export function LoanDetailClient({ loan }: Readonly<LoanDetailClientProps>) {
  const router = useRouter();
  const [extendingItemId, setExtendingItemId] = useState<string | null>(null);
  const [confirmItem, setConfirmItem] = useState<LoanItemWithBook | null>(null);
  const [statusMsg, setStatusMsg] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const handleConfirmExtend = async () => {
    if (!confirmItem) return;
    const targetItem = confirmItem;
    setExtendingItemId(targetItem.id);
    setStatusMsg(null);

    try {
      const res = await extendLoanItem(targetItem.id);
      if (!res.success) {
        setStatusMsg({
          type: 'error',
          text: res.error || 'Gagal memproses perpanjangan buku.',
        });
        setConfirmItem(null);
        return;
      }

      setConfirmItem(null);
      setStatusMsg({
        type: 'success',
        text: `Berhasil diperpanjang ${CIRCULATION_RULES.EXTENSION_DAYS} hari! Jatuh tempo baru: ${formatDate(res.newDueDate)}.`,
      });
      router.refresh();
    } catch {
      setConfirmItem(null);
      setStatusMsg({
        type: 'error',
        text: 'Terjadi kesalahan saat memproses perpanjangan buku. Silakan coba lagi.',
      });
    } finally {
      setExtendingItemId(null);
    }
  };

  return (
    <div className="space-y-6">
      <Link
        href="/loans"
        className="inline-flex items-center gap-1.5 min-h-10 text-sm font-medium text-muted hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Kembali ke Buku Dipinjam</span>
      </Link>

      <PageHeader
        title="Kelola Peminjaman Buku"
        description={`Pengambilan buku fisik dilakukan pada ${formatDate(loan.pickup_confirmed_at)}.`}
      />

      {statusMsg && (
        <AlertBanner type={statusMsg.type} message={statusMsg.text} />
      )}

      <section aria-labelledby="loan-items-heading" className="space-y-4">
        <h2 id="loan-items-heading" className="sr-only">
          Daftar Buku dalam Peminjaman
        </h2>
        {loan.items?.map((item: LoanItemWithBook) => {
          const diffDays = diffWibCalendarDays(item.due_date, new Date());
          const isOverdue = item.status === 'overdue' || (item.status === 'borrowed' && diffDays < 0);
          const canExtend =
            item.extension_count < CIRCULATION_RULES.MAX_EXTENSIONS &&
            !isOverdue &&
            item.status === 'borrowed';

          return (
            <article
              key={item.id}
              className="p-5 sm:p-6 rounded-2xl border border-border bg-surface shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-5"
            >
              <div className="flex items-start gap-4 min-w-0">
                <Link
                  href={`/catalog/${item.book?.id}`}
                  className="w-14 aspect-2/3 rounded-lg overflow-hidden border border-border shrink-0"
                  tabIndex={-1}
                  aria-hidden="true"
                >
                  <BookCover
                    src={item.book?.cover_url}
                    alt={item.book?.title ?? 'Sampul buku'}
                    sizes="56px"
                    className="w-full h-full"
                    iconClassName="w-5 h-5"
                  />
                </Link>

                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-base text-foreground">
                      <Link
                        href={`/catalog/${item.book?.id}`}
                        className="hover:text-primary dark:hover:text-indigo-300 transition-colors"
                      >
                        {item.book?.title}
                      </Link>
                    </h3>
                    <StatusBadge status={isOverdue ? 'overdue' : item.status} />
                  </div>
                  <p className="text-xs text-muted">
                    Pengarang: {item.book?.author}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs pt-1 text-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock
                        className="w-3.5 h-3.5 text-primary dark:text-indigo-300"
                        aria-hidden="true"
                      />
                      <span>
                        Batas Kembali:{' '}
                        <strong className="text-foreground">
                          {formatDate(item.due_date)}
                        </strong>
                      </span>
                    </span>
                    <span>
                      Perpanjangan:{' '}
                      <strong className="text-foreground">
                        {item.extension_count >= CIRCULATION_RULES.MAX_EXTENSIONS
                          ? `Sudah ${item.extension_count}x (Maksimal)`
                          : 'Belum pernah'}
                      </strong>
                    </span>
                  </div>
                </div>
              </div>

              <div className="shrink-0">
                <button
                  type="button"
                  onClick={() => setConfirmItem(item)}
                  disabled={!canExtend || extendingItemId === item.id}
                  className={`w-full md:w-auto inline-flex items-center justify-center gap-2 px-4 min-h-11 sm:min-h-10 rounded-xl text-xs font-semibold transition-colors ${
                    canExtend
                      ? 'bg-primary hover:bg-primary-hover text-white shadow-xs cursor-pointer'
                      : 'bg-surface-secondary text-muted cursor-not-allowed'
                  }`}
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${
                      extendingItemId === item.id ? 'animate-spin' : ''
                    }`}
                    aria-hidden="true"
                  />
                  <span>
                    {getExtendButtonLabel(
                      extendingItemId === item.id,
                      item.extension_count,
                      isOverdue,
                      item.status
                    )}
                  </span>
                </button>
              </div>
            </article>
          );
        })}
      </section>

      <ConfirmDialog
        isOpen={!!confirmItem}
        onClose={() => setConfirmItem(null)}
        onConfirm={handleConfirmExtend}
        title="Konfirmasi Perpanjangan Buku"
        description={`Perpanjang batas waktu peminjaman "${confirmItem?.book?.title}" selama ${CIRCULATION_RULES.EXTENSION_DAYS} hari? Kesempatan perpanjangan mandiri hanya berlaku ${CIRCULATION_RULES.MAX_EXTENSIONS} kali per buku.`}
        confirmLabel={`Ya, Perpanjang +${CIRCULATION_RULES.EXTENSION_DAYS} Hari`}
        cancelLabel="Batal"
        isLoading={!!extendingItemId}
      />
    </div>
  );
}
