'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Clock, RefreshCw } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { AlertBanner } from '@/components/shared/AlertBanner';
import { formatDate } from '@/lib/utils';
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
  if (extensionCount > 0) return 'Maksimal 1x Perpanjangan';
  if (isOverdue) return 'Tidak Dapat Diperpanjang';
  return 'Perpanjang +7 Hari';
}

export function LoanDetailClient({ loan }: Readonly<LoanDetailClientProps>) {
  const router = useRouter();
  const [extendingItemId, setExtendingItemId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleExtendItem = async (item: LoanItemWithBook) => {
    setExtendingItemId(item.id);
    setStatusMsg(null);

    try {
      const res = await extendLoanItem(item.id);
      if (!res.success) {
        setStatusMsg({
          type: 'error',
          text: res.error || 'Gagal memproses perpanjangan buku.',
        });
        return;
      }

      setStatusMsg({
        type: 'success',
        text: `Berhasil diperpanjang 7 hari! Tanggal jatuh tempo baru: ${formatDate(res.newDueDate)}.`,
      });

      router.refresh();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Gagal memproses perpanjangan buku.';
      setStatusMsg({
        type: 'error',
        text: message,
      });
    } finally {
      setExtendingItemId(null);
    }
  };

  return (
    <div className="space-y-6">
      <Link
        href="/loans"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Kembali ke Daftar Pinjaman Aktif
      </Link>

      <PageHeader
        title="Kelola Peminjaman Buku"
        description={`Pengambilan buku fisik dilakukan pada ${formatDate(loan.pickup_confirmed_at)}`}
      />

      {statusMsg && (
        <AlertBanner type={statusMsg.type} message={statusMsg.text} />
      )}

      {/* Daftar Item Buku */}
      <div className="space-y-4">
        {loan.items?.map((item: LoanItemWithBook) => {
          const isOverdue = new Date(item.due_date) < new Date() && item.status === 'borrowed';
          const canExtend = item.extension_count === 0 && !isOverdue && item.status === 'borrowed';

          return (
            <div
              key={item.id}
              className="p-6 rounded-2xl border border-border bg-surface shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2.5">
                  <h4 className="font-semibold text-base text-foreground">
                    {item.book?.title}
                  </h4>
                  <StatusBadge status={isOverdue ? 'overdue' : item.status} />
                </div>
                <p className="text-xs text-foreground">Pengarang: {item.book?.author}</p>
                <div className="flex flex-wrap items-center gap-4 text-xs mt-3 text-foreground">
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    Batas Kembali: <strong className="text-foreground">{formatDate(item.due_date)}</strong>
                  </span>
                  <span>
                    Status Perpanjangan:{' '}
                    <strong>{item.extension_count > 0 ? 'Sudah 1x (Maksimal)' : 'Belum pernah'}</strong>
                  </span>
                </div>
              </div>

              <div>
                <button
                  onClick={() => handleExtendItem(item)}
                  disabled={!canExtend || extendingItemId === item.id}
                  className={`flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                    canExtend
                      ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${extendingItemId === item.id ? 'animate-spin' : ''}`} />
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
            </div>
          );
        })}
      </div>
    </div>
  );
}
