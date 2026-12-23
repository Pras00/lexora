'use client';

import { useMemo, useState } from 'react';
import { Inbox } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { FilterTabs } from '@/components/shared/FilterTabs';
import { SearchInput } from '@/components/shared/SearchInput';
import { EmptyState } from '@/components/shared/EmptyState';
import { Pagination } from '@/components/shared/Pagination';
import { RequestsTable } from '@/components/requests/RequestsTable';
import type { LoanRequestWithDetails } from '@/types';

interface AdminRequestsClientProps {
  readonly initialRequests: LoanRequestWithDetails[];
}

type RequestFilter =
  | 'all'
  | 'pending'
  | 'approved'
  | 'completed'
  | 'rejected'
  | 'expired'
  | 'not_picked_up'
  | 'cancelled';

export function AdminRequestsClient({
  initialRequests,
}: Readonly<AdminRequestsClientProps>) {
  const [selectedStatus, setSelectedStatus] = useState<RequestFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const counts = useMemo(
    () => ({
      all: initialRequests.length,
      pending: initialRequests.filter((r) => r.status === 'pending').length,
      approved: initialRequests.filter((r) => r.status === 'approved').length,
      completed: initialRequests.filter((r) => r.status === 'completed').length,
      rejected: initialRequests.filter((r) => r.status === 'rejected').length,
      expired: initialRequests.filter((r) => r.status === 'expired').length,
      not_picked_up: initialRequests.filter((r) => r.status === 'not_picked_up').length,
      cancelled: initialRequests.filter((r) => r.status === 'cancelled').length,
    }),
    [initialRequests]
  );

  const tabOptions = useMemo(() => {
    const options: Array<{ value: RequestFilter; label: string; count: number }> = [
      { value: 'all', label: 'Semua', count: counts.all },
      { value: 'pending', label: 'Menunggu', count: counts.pending },
      { value: 'approved', label: 'Siap Ambil', count: counts.approved },
      { value: 'completed', label: 'Selesai', count: counts.completed },
      { value: 'rejected', label: 'Ditolak', count: counts.rejected },
      { value: 'expired', label: 'Kedaluwarsa', count: counts.expired },
    ];
    if (counts.not_picked_up > 0) {
      options.push({
        value: 'not_picked_up',
        label: 'Tidak Diambil',
        count: counts.not_picked_up,
      });
    }
    if (counts.cancelled > 0) {
      options.push({
        value: 'cancelled',
        label: 'Dibatalkan',
        count: counts.cancelled,
      });
    }
    return options;
  }, [counts]);

  const filteredRequests = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    return initialRequests.filter((req) => {
      if (selectedStatus !== 'all' && req.status !== selectedStatus) return false;
      if (!query) return true;

      const matchNumber = req.request_number?.toLowerCase().includes(query);
      const matchName = req.user?.full_name?.toLowerCase().includes(query);
      const matchMemberId = req.user?.member_number?.toLowerCase().includes(query);
      const matchBooks = req.items?.some((i) =>
        i.book?.title?.toLowerCase().includes(query)
      );

      return Boolean(matchNumber || matchName || matchMemberId || matchBooks);
    });
  }, [initialRequests, selectedStatus, searchQuery]);

  const totalPages = Math.ceil(filteredRequests.length / pageSize) || 1;
  const activePage = Math.min(currentPage, totalPages);

  const paginatedRequests = useMemo(() => {
    const start = (activePage - 1) * pageSize;
    return filteredRequests.slice(start, start + pageSize);
  }, [filteredRequests, activePage, pageSize]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Daftar Pengajuan Peminjaman"
        description="Verifikasi kesiapan fisik buku di rak dan pantau seluruh status reservasi anggota."
      />

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <FilterTabs
          options={tabOptions}
          value={selectedStatus}
          onChange={(val) => {
            setSelectedStatus(val);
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
            placeholder="Cari nomor, nama, atau buku..."
          />
        </div>
      </div>

      {filteredRequests.length > 0 ? (
        <RequestsTable
          requests={paginatedRequests}
          footer={
            <Pagination
              currentPage={activePage}
              totalPages={totalPages}
              totalItems={filteredRequests.length}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
              onPageSizeChange={setPageSize}
            />
          }
        />
      ) : (
        <EmptyState
          icon={Inbox}
          title="Tidak ada pengajuan ditemukan"
          description={
            searchQuery
              ? `Tidak ada pengajuan yang cocok dengan "${searchQuery}".`
              : 'Belum ada data pengajuan untuk filter status yang dipilih.'
          }
          action={
            searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="inline-flex items-center min-h-10 px-4 text-xs font-semibold rounded-xl border border-border bg-surface hover:bg-surface-secondary text-foreground transition-colors cursor-pointer"
              >
                Reset pencarian
              </button>
            ) : undefined
          }
        />
      )}
    </div>
  );
}
