'use client';

import { useMemo, useState, type SyntheticEvent } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  ArrowRight,
  ArrowRightLeft,
  BookOpen,
  KeyRound,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { EmptyState } from '@/components/shared/EmptyState';
import { AlertBanner } from '@/components/shared/AlertBanner';
import { SearchInput } from '@/components/shared/SearchInput';
import { FilterTabs } from '@/components/shared/FilterTabs';
import { Pagination } from '@/components/shared/Pagination';
import { DataTableCard, DataTableHeader } from '@/components/shared/DataTable';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { formatDate } from '@/lib/utils';
import { verifyPickupAndCreateLoan } from '@/app/actions/loans';
import type { LoanWithDetails } from '@/types';

interface AdminLoansClientProps {
  readonly activeLoans: LoanWithDetails[];
}

export function AdminLoansClient({
  activeLoans,
}: Readonly<AdminLoansClientProps>) {
  const router = useRouter();
  const [pickupCodeInput, setPickupCodeInput] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'overdue'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [verifyResult, setVerifyResult] = useState<{
    type: 'success' | 'error';
    text: string;
    loanId?: string;
  } | null>(null);

  const overdueCount = useMemo(
    () => activeLoans.filter((l) => l.status === 'overdue').length,
    [activeLoans]
  );

  const filteredLoans = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    return activeLoans.filter((loan) => {
      if (statusFilter !== 'all' && loan.status !== statusFilter) return false;
      if (!query) return true;
      const matchName = loan.user?.full_name?.toLowerCase().includes(query);
      const matchMember = loan.user?.member_number?.toLowerCase().includes(query);
      const matchBook = loan.items?.some((item) =>
        item.book?.title?.toLowerCase().includes(query)
      );
      return Boolean(matchName || matchMember || matchBook);
    });
  }, [activeLoans, statusFilter, searchQuery]);

  const totalPages = Math.ceil(filteredLoans.length / pageSize) || 1;
  const activePage = Math.min(currentPage, totalPages);
  const paginatedLoans = useMemo(() => {
    const start = (activePage - 1) * pageSize;
    return filteredLoans.slice(start, start + pageSize);
  }, [filteredLoans, activePage, pageSize]);

  const handleVerifyAndCreateLoan = async (
    e: SyntheticEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    const code = pickupCodeInput.trim().toUpperCase();
    if (!code) return;

    setIsVerifying(true);
    setVerifyResult(null);

    try {
      const res = await verifyPickupAndCreateLoan(code);
      if (!res.success) {
        setVerifyResult({
          type: 'error',
          text: res.error || 'Gagal memproses kode pickup.',
        });
        return;
      }

      setVerifyResult({
        type: 'success',
        text: res.text || 'Pengambilan berhasil diverifikasi!',
        loanId: res.loanId,
      });

      setPickupCodeInput('');
      router.refresh();
    } catch {
      setVerifyResult({
        type: 'error',
        text: 'Gagal memproses kode pickup.',
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const tabOptions = [
    { value: 'all' as const, label: 'Semua', count: activeLoans.length },
    {
      value: 'active' as const,
      label: 'Tepat Waktu',
      count: activeLoans.length - overdueCount,
    },
    { value: 'overdue' as const, label: 'Terlambat', count: overdueCount },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Peminjaman & Pengembalian"
        description="Konfirmasi pengambilan buku menggunakan kode pickup dan proses pengembalian koleksi."
      />

      {/* Form Konfirmasi Pengambilan */}
      <section className="p-5 sm:p-6 rounded-2xl border border-border bg-surface shadow-xs space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent-subtle text-primary dark:text-accent flex items-center justify-center shrink-0">
            <KeyRound className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-foreground">
              Konfirmasi Pengambilan Buku
            </h2>
            <p className="text-xs text-muted mt-0.5">
              Ketik kode pickup pass (contoh: <span className="font-semibold text-foreground">LIB-7F42A9</span>) yang ditunjukkan anggota di loket.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleVerifyAndCreateLoan}
          className="flex flex-col sm:flex-row gap-3 max-w-xl"
        >
          <label htmlFor="pickup-code-input" className="sr-only">
            Kode Pickup Pass
          </label>
          <input
            id="pickup-code-input"
            type="text"
            required
            value={pickupCodeInput}
            onChange={(e) => setPickupCodeInput(e.target.value)}
            placeholder="Masukkan kode LIB-XXXXXX"
            className="flex-1 h-11 px-4 text-base sm:text-sm font-semibold uppercase tracking-wider rounded-xl border border-border bg-surface text-foreground placeholder:font-normal placeholder:tracking-normal placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
          />
          <button
            type="submit"
            disabled={isVerifying || !pickupCodeInput.trim()}
            className="h-11 px-5 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold shadow-xs transition-colors disabled:opacity-50 cursor-pointer shrink-0"
          >
            {isVerifying ? 'Memverifikasi...' : 'Konfirmasi Ambil'}
          </button>
        </form>

        {verifyResult && (
          <div className="space-y-2">
            <AlertBanner type={verifyResult.type} message={verifyResult.text} />
            {verifyResult.loanId && (
              <Link
                href={`/admin/loans/${verifyResult.loanId}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary dark:text-accent hover:underline"
              >
                <span>Buka detail peminjaman</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            )}
          </div>
        )}
      </section>

      {/* Daftar Peminjaman Sedang Berjalan */}
      <section className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <FilterTabs
            options={tabOptions}
            value={statusFilter}
            onChange={(val) => {
              setStatusFilter(val);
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
              placeholder="Cari peminjam atau judul buku..."
            />
          </div>
        </div>

        {filteredLoans.length > 0 ? (
          <DataTableCard
            footer={
              <Pagination
                currentPage={activePage}
                totalPages={totalPages}
                totalItems={filteredLoans.length}
                pageSize={pageSize}
                onPageChange={setCurrentPage}
                onPageSizeChange={setPageSize}
              />
            }
          >
            <table className="w-full text-sm">
              <DataTableHeader>
                <tr>
                  <th className="px-5 py-3 text-left">Peminjam</th>
                  <th className="px-5 py-3 text-left">Koleksi Dipinjam</th>
                  <th className="px-5 py-3 text-left whitespace-nowrap">Tanggal Ambil</th>
                  <th className="px-5 py-3 text-left whitespace-nowrap">Jatuh Tempo Terdekat</th>
                  <th className="px-5 py-3 text-left">Status</th>
                  <th className="px-5 py-3 text-right">Aksi</th>
                </tr>
              </DataTableHeader>
              <tbody className="divide-y divide-border/70 text-foreground">
                {paginatedLoans.map((loan) => {
                  const activeItems = (loan.items ?? []).filter(
                    (i) => i.status === 'borrowed' || i.status === 'overdue'
                  );
                  const displayItems = activeItems.length > 0 ? activeItems : loan.items ?? [];
                  const earliestDue = displayItems
                    .map((i) => i.due_date)
                    .filter(Boolean)
                    .sort()[0];
                  const isOverdue = loan.status === 'overdue';

                  return (
                    <tr
                      key={loan.id}
                      className="hover:bg-surface-secondary/45 transition-colors"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <UserAvatar name={loan.user?.full_name} size="sm" />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-foreground truncate max-w-44">
                              {loan.user?.full_name}
                            </p>
                            <p className="text-xs text-muted tabular-nums">
                              {loan.user?.member_number}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="flex items-center -space-x-2.5 shrink-0">
                            {displayItems.slice(0, 3).map((item, idx) => (
                              <div
                                key={item.id}
                                style={{ zIndex: 10 - idx }}
                                className="relative w-7 h-10 rounded-md overflow-hidden bg-surface-secondary border border-surface shadow-2xs shrink-0"
                              >
                                {item.book?.cover_url ? (
                                  <Image
                                    src={item.book.cover_url}
                                    alt={item.book.title ?? 'Sampul buku'}
                                    fill
                                    sizes="28px"
                                    className="object-cover"
                                  />
                                ) : (
                                  <div className="flex items-center justify-center h-full text-muted">
                                    <BookOpen className="w-3 h-3 opacity-50" aria-hidden="true" />
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-foreground tabular-nums">
                              {displayItems.length} buku
                            </p>
                            <p className="text-xs text-muted truncate max-w-48">
                              {displayItems[0]?.book?.title || 'Koleksi perpustakaan'}
                              {displayItems.length > 1 ? ` (+${displayItems.length - 1})` : ''}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-3.5 text-xs text-muted whitespace-nowrap tabular-nums">
                        {formatDate(loan.pickup_confirmed_at)}
                      </td>

                      <td className="px-5 py-3.5 whitespace-nowrap">
                        {earliestDue ? (
                          <span
                            className={`inline-flex items-center gap-1.5 text-xs font-medium tabular-nums ${
                              isOverdue
                                ? 'text-rose-700 dark:text-rose-300 font-semibold'
                                : 'text-foreground'
                            }`}
                          >
                            {isOverdue && (
                              <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            )}
                            {formatDate(earliestDue)}
                          </span>
                        ) : (
                          <span className="text-xs text-muted">-</span>
                        )}
                      </td>

                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <StatusBadge status={loan.status} />
                      </td>

                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <Link
                          href={`/admin/loans/${loan.id}`}
                          className={`inline-flex items-center gap-1.5 min-h-9 px-3.5 text-xs font-semibold rounded-xl transition-colors ${
                            isOverdue
                              ? 'bg-rose-600 text-white hover:bg-rose-700'
                              : 'bg-primary text-white hover:bg-primary-hover'
                          }`}
                        >
                          <span>Proses Kembali</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </DataTableCard>
        ) : (
          <EmptyState
            icon={ArrowRightLeft}
            title="Tidak ada peminjaman berjalan"
            description={
              searchQuery
                ? `Tidak ada peminjaman yang cocok dengan "${searchQuery}".`
                : 'Semua buku fisik yang dipinjam telah dikembalikan ke perpustakaan.'
            }
          />
        )}
      </section>
    </div>
  );
}
