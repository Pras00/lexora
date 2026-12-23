'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CircleAlert } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { EmptyState } from '@/components/shared/EmptyState';
import { FilterTabs } from '@/components/shared/FilterTabs';
import { SearchInput } from '@/components/shared/SearchInput';
import { Pagination } from '@/components/shared/Pagination';
import { DataTableCard, DataTableHeader } from '@/components/shared/DataTable';
import { UserAvatar } from '@/components/shared/UserAvatar';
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
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [confirmTarget, setConfirmTarget] = useState<FineWithDetails | null>(
    null
  );
  const [isConfirming, setIsConfirming] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const filteredFines = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    return fines.filter((f) => {
      if (filter !== 'all' && f.status !== filter) return false;
      if (!query) return true;
      const matchName = f.user?.full_name?.toLowerCase().includes(query);
      const matchMember = f.user?.member_number?.toLowerCase().includes(query);
      const matchBook = f.loan_item?.book?.title?.toLowerCase().includes(query);
      return Boolean(matchName || matchMember || matchBook);
    });
  }, [fines, filter, searchQuery]);

  const totalPages = Math.ceil(filteredFines.length / pageSize) || 1;
  const activePage = Math.min(currentPage, totalPages);
  const paginatedFines = useMemo(() => {
    const start = (activePage - 1) * pageSize;
    return filteredFines.slice(start, start + pageSize);
  }, [filteredFines, activePage, pageSize]);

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
        title="Denda & Sanksi"
        description="Pantau dan konfirmasi pelunasan denda keterlambatan maupun biaya ganti rugi buku."
      />

      {feedback && <AlertBanner type={feedback.type} message={feedback.text} />}

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <FilterTabs
          options={tabOptions}
          value={filter}
          onChange={(val) => {
            setFilter(val);
            setCurrentPage(1);
          }}
        />
        <div className="w-full lg:w-72 shrink-0">
          <SearchInput
            value={searchQuery}
            onChange={(val) => {
              setSearchQuery(val);
              setCurrentPage(1);
            }}
            placeholder="Cari anggota atau judul buku..."
          />
        </div>
      </div>

      {filteredFines.length > 0 ? (
        <DataTableCard
          footer={
            <Pagination
              currentPage={activePage}
              totalPages={totalPages}
              totalItems={filteredFines.length}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
              onPageSizeChange={setPageSize}
            />
          }
        >
          <table className="w-full text-sm">
            <DataTableHeader>
              <tr>
                <th className="px-5 py-3 text-left">Anggota</th>
                <th className="px-5 py-3 text-left">Buku Terkait</th>
                <th className="px-5 py-3 text-left">Kategori Denda</th>
                <th className="px-5 py-3 text-right">Nominal</th>
                <th className="px-5 py-3 text-left">Status</th>
                <th className="px-5 py-3 text-right">Aksi</th>
              </tr>
            </DataTableHeader>
            <tbody className="divide-y divide-border/70 text-foreground">
              {paginatedFines.map((fine) => (
                <tr
                  key={fine.id}
                  className="hover:bg-surface-secondary/45 transition-colors"
                >
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <UserAvatar name={fine.user?.full_name} size="sm" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-foreground truncate max-w-40">
                          {fine.user?.full_name}
                        </p>
                        <p className="text-xs text-muted tabular-nums">
                          {fine.user?.member_number}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-foreground max-w-xs truncate">
                    {fine.loan_item?.book?.title || 'Buku perpustakaan'}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-foreground">
                    <div>{FINE_TYPE_LABELS[fine.type] || fine.type}</div>
                    {fine.days_overdue > 0 && (
                      <div className="text-xs text-amber-700 dark:text-amber-300 tabular-nums">
                        {fine.days_overdue} hari terlambat
                      </div>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-right font-semibold text-xs tabular-nums whitespace-nowrap">
                    {formatCurrency(fine.amount)}
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <StatusBadge status={fine.status} />
                  </td>
                  <td className="px-5 py-3.5 text-right whitespace-nowrap">
                    {fine.status === 'unpaid' ? (
                      <button
                        type="button"
                        onClick={() => setConfirmTarget(fine)}
                        className="inline-flex items-center min-h-9 px-3.5 text-xs font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white transition-colors cursor-pointer"
                      >
                        Konfirmasi Lunas
                      </button>
                    ) : (
                      <span className="text-xs text-muted tabular-nums">
                        Lunas {formatDate(fine.paid_at)}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </DataTableCard>
      ) : (
        <EmptyState
          icon={CircleAlert}
          title="Tidak ada data denda"
          description={
            searchQuery
              ? `Tidak ada tagihan yang cocok dengan "${searchQuery}".`
              : 'Tidak ditemukan catatan tagihan denda untuk filter ini.'
          }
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
