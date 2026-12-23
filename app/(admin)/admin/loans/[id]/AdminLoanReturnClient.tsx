'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { AlertBanner } from '@/components/shared/AlertBanner';
import { formatDate, formatCurrency } from '@/lib/utils';
import {
  calculateOverdueFine,
  calculateDamageReplacementCost,
} from '@/lib/fine-calculator';
import type { DamageLevel, LoanWithDetails, LoanItemWithBook } from '@/types';
import { returnLoanItem } from '@/app/actions/loans';

interface AdminLoanReturnClientProps {
  readonly loan: LoanWithDetails;
}

export function AdminLoanReturnClient({
  loan,
}: Readonly<AdminLoanReturnClientProps>) {
  const router = useRouter();
  const [selectedConditions, setSelectedConditions] = useState<
    Record<string, DamageLevel>
  >(() => {
    const init: Record<string, DamageLevel> = {};
    loan.items?.forEach((item: LoanItemWithBook) => {
      init[item.id] = 'none';
    });
    return init;
  });

  const [processingItemId, setProcessingItemId] = useState<string | null>(null);
  const [msg, setMsg] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const handleReturnItem = async (item: LoanItemWithBook) => {
    setProcessingItemId(item.id);
    setMsg(null);

    const condition = selectedConditions[item.id] || 'none';

    try {
      const res = await returnLoanItem(loan.id, item.id, condition);
      if (!res.success) {
        setMsg({
          type: 'error',
          text: res.error || 'Gagal memproses pengembalian buku.',
        });
        return;
      }

      setMsg({
        type: 'success',
        text: `Buku "${item.book?.title}" berhasil diproses kembali ke perpustakaan.`,
      });

      router.refresh();
    } catch {
      setMsg({
        type: 'error',
        text: 'Gagal memproses pengembalian buku.',
      });
    } finally {
      setProcessingItemId(null);
    }
  };

  return (
    <div className="space-y-6">
      <Link
        href="/admin/loans"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Kembali ke Daftar Peminjaman</span>
      </Link>

      <PageHeader
        title="Proses Pengembalian Koleksi Fisik"
        description={`Peminjam: ${loan.user?.full_name} (${loan.user?.member_number}) • Diambil pada: ${formatDate(loan.pickup_confirmed_at)}`}
      />

      {msg && <AlertBanner type={msg.type} message={msg.text} />}

      <div className="space-y-4">
        {loan.items?.map((item: LoanItemWithBook) => {
          const isBorrowed =
            item.status === 'borrowed' || item.status === 'overdue';
          const condition = selectedConditions[item.id] || 'none';
          const { daysOverdue, fineAmount } = calculateOverdueFine(
            item.due_date
          );
          const replacementCost = calculateDamageReplacementCost(
            item.book?.price || 0,
            condition
          );
          const selectId = `return-condition-${item.id}`;

          return (
            <div
              key={item.id}
              className="p-6 rounded-2xl border border-border bg-surface shadow-xs space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-border gap-2">
                <div>
                  <h4 className="font-semibold text-base text-foreground">
                    {item.book?.title}
                  </h4>
                  <p className="text-xs text-muted">
                    {item.book?.author} • Nilai buku:{' '}
                    {formatCurrency(item.book?.price)}
                  </p>
                </div>
                <StatusBadge status={item.status} />
              </div>

              {isBorrowed ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                  <div>
                    <label
                      htmlFor={selectId}
                      className="block text-xs font-medium text-foreground mb-1.5"
                    >
                      Kondisi Fisik Buku Kembali
                    </label>
                    <select
                      id={selectId}
                      value={condition}
                      onChange={(e) =>
                        setSelectedConditions((prev) => ({
                          ...prev,
                          [item.id]: e.target.value as DamageLevel,
                        }))
                      }
                      className="w-full h-11 px-3 text-base sm:text-xs rounded-xl border border-border bg-surface text-foreground focus:outline-none focus:ring-2 focus:ring-primary font-medium"
                    >
                      <option value="none">Kondisi Baik / Utuh</option>
                      <option value="minor">
                        Rusak Ringan (Ganti Rugi 0.5x)
                      </option>
                      <option value="major">
                        Rusak Berat (Ganti Rugi 1.5x)
                      </option>
                      <option value="lost">Buku Hilang (Ganti Rugi 2.0x)</option>
                    </select>
                  </div>

                  <div className="text-xs text-muted space-y-1">
                    <p>
                      Jatuh tempo:{' '}
                      <strong className="text-foreground">
                        {formatDate(item.due_date)}
                      </strong>
                    </p>
                    {daysOverdue > 0 ? (
                      <p className="text-rose-600 dark:text-rose-400 font-semibold">
                        Terlambat {daysOverdue} hari (Denda:{' '}
                        {formatCurrency(fineAmount)})
                      </p>
                    ) : (
                      <p className="text-emerald-600 dark:text-emerald-400 font-medium">
                        Tepat waktu (Tanpa denda telat)
                      </p>
                    )}
                    {replacementCost > 0 && (
                      <p className="text-rose-600 dark:text-rose-400 font-semibold">
                        Biaya Kerusakan: {formatCurrency(replacementCost)}
                      </p>
                    )}
                  </div>

                  <div className="flex items-end justify-end">
                    <button
                      type="button"
                      onClick={() => handleReturnItem(item)}
                      disabled={processingItemId === item.id}
                      className="w-full sm:w-auto h-11 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      {processingItemId === item.id
                        ? 'Menyimpan...'
                        : 'Konfirmasi Penerimaan'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-xs text-muted">
                  Buku ini telah dikembalikan pada{' '}
                  {formatDate(item.returned_at)} (Kondisi: {item.damage_level}).
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
