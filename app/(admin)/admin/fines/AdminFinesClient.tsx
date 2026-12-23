'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CircleAlert } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { EmptyState } from '@/components/shared/EmptyState';
import { FilterTabs } from '@/components/shared/FilterTabs';
import { AlertBanner } from '@/components/shared/AlertBanner';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { formatCurrency, formatDate } from '@/lib/utils';
import { FINE_TYPE_LABELS } from '@/lib/constants/circulation';
import { confirmFinePayment } from '@/app/actions/fines';
import type { FineWithDetails } from '@/types';

interface AdminFinesClientProps {
  readonly fines: FineWithDetails[];
}

export function AdminFinesClient({ fines }: Readonly<AdminFinesClientProps>) {
  const router = useRouter();
  const [filter, setFilter] = useState<'unpaid' | 'paid' | 'all'>('unpaid');
  const [confirmTarget, setConfirmTarget] = useState<FineWithDetails | null>(
    null
  );
  const [isConfirming, setIsConfirming] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const filteredFines = fines.filter((f) => {
    if (filter === 'all') return true;
    return f.status === filter;
  });

  const handleConfirmPayment = async () => {
    if (!confirmTarget) return;
    setIsConfirming(true);
    setFeedback(null);

    try {
      const res = await confirmFinePayment(confirmTarget.id);
      if (!res.success) {
        setFeedback({
          type: 'error',
          text: res.error || 'Gagal mengonfirmasi pelunasan denda.',
        });
        return;
      }
      setFeedback({
        type: 'success',
        text: `Pelunasan denda atas nama ${confirmTarget.user?.full_name || 'anggota'} berhasil dikonfirmasi.`,
      });
      setConfirmTarget(null);
      router.refresh();
    } catch {
      setFeedback({
        type: 'error',
        text: 'Terjadi kesalahan saat mengonfirmasi pelunasan denda.',
      });
    } finally {
      setIsConfirming(false);
    }
  };

  const tabOptions = [
    {
      value: 'unpaid' as const,
      label: 'Belum Lunas',
      count: fines.filter((f) => f.status === 'unpaid').length,
    },
    {
      value: 'paid' as const,
      label: 'Sudah Lunas',
      count: fines.filter((f) => f.status === 'paid').length,
    },
    { value: 'all' as const, label: 'Semua', count: fines.length },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manajemen Denda & Sanksi Finansial"
        description="Pantau dan konfirmasi pelunasan denda keterlambatan serta biaya ganti rugi fisik koleksi perpustakaan."
      />

      {feedback && <AlertBanner type={feedback.type} message={feedback.text} />}

      <FilterTabs options={tabOptions} value={filter} onChange={setFilter} />

      {filteredFines.length > 0 ? (
        <div className="rounded-2xl border border-border bg-surface overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-secondary/70 border-b border-border text-muted uppercase font-semibold">
                <tr>
                  <th className="px-5 py-3.5">Nama Anggota</th>
                  <th className="px-5 py-3.5">Buku Terkait</th>
                  <th className="px-5 py-3.5">Kategori Denda</th>
                  <th className="px-5 py-3.5">Nominal</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60 text-foreground">
                {filteredFines.map((fine) => (
                  <tr
                    key={fine.id}
                    className="hover:bg-surface-secondary/40 transition-colors"
                  >
                    <td className="px-5 py-4 font-semibold">
                      <div className="text-sm">{fine.user?.full_name}</div>
                      <div className="lib-index-label text-xs text-primary">
                        {fine.user?.member_number}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-foreground max-w-xs truncate">
                      {fine.loan_item?.book?.title || 'Buku Perpustakaan'}
                    </td>
                    <td className="px-5 py-4 text-foreground">
                      <div>{FINE_TYPE_LABELS[fine.type] || fine.type}</div>
                      {fine.days_overdue > 0 && (
                        <div className="text-xs text-amber-600 dark:text-amber-400">
                          {fine.days_overdue} hari telat
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-4 font-bold text-sm tabular-nums">
                      {formatCurrency(fine.amount)}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={fine.status} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      {fine.status === 'unpaid' ? (
                        <button
                          type="button"
                          onClick={() => setConfirmTarget(fine)}
                          className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors cursor-pointer"
                        >
                          Konfirmasi Lunas
                        </button>
                      ) : (
                        <span className="text-xs text-muted">
                          Lunas {formatDate(fine.paid_at)}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <EmptyState
          icon={CircleAlert}
          title="Tidak Ada Data Denda"
          description="Tidak ditemukan catatan tagihan denda untuk filter ini."
        />
      )}

      <ConfirmDialog
        isOpen={Boolean(confirmTarget)}
        title="Konfirmasi Pelunasan Denda"
        message={
          confirmTarget
            ? `Konfirmasi bahwa ${confirmTarget.user?.full_name || 'anggota'} telah melunasi denda sebesar ${formatCurrency(confirmTarget.amount)} di loket perpustakaan?`
            : ''
        }
        confirmText="Ya, Konfirmasi Lunas"
        cancelText="Batal"
        isLoading={isConfirming}
        onConfirm={handleConfirmPayment}
        onCancel={() => setConfirmTarget(null)}
      />
    </div>
  );
}
