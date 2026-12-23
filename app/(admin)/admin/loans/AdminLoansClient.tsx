'use client';

import { useState, type SyntheticEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { QrCode, ArrowRightLeft, ArrowRight } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { EmptyState } from '@/components/shared/EmptyState';
import { AlertBanner } from '@/components/shared/AlertBanner';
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
  const [verifyResult, setVerifyResult] = useState<{
    type: 'success' | 'error';
    text: string;
    loanId?: string;
  } | null>(null);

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

  return (
    <div className="space-y-8">
      <PageHeader
        title="Loket Peminjaman & Pengembalian"
        description="Konfirmasi penyerahan buku fisik via kode QR dan proses pengembalian koleksi perpustakaan."
      />

      <div className="p-6 rounded-2xl border border-primary/30 bg-surface shadow-xs">
        <h3 className="text-sm font-bold text-foreground flex items-center gap-2 mb-2">
          <QrCode className="w-5 h-5 text-primary" aria-hidden="true" />
          <span>Loket Sirkulasi: Konfirmasi Pengambilan Buku (Pickup Pass)</span>
        </h3>
        <p className="text-xs text-muted mb-4">
          Masukkan kode pickup (contoh: <code>LIB-7F42A9</code>) yang ditunjukkan oleh anggota peminjam.
        </p>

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
            placeholder="Ketik kode LIB-XXXXXX..."
            className="flex-1 h-11 px-4 lib-index-label text-base sm:text-sm uppercase tracking-wider rounded-xl border border-border bg-surface text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <button
            type="submit"
            disabled={isVerifying || !pickupCodeInput.trim()}
            className="h-11 px-6 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs sm:text-sm font-semibold shadow-xs transition-colors disabled:opacity-50 cursor-pointer"
          >
            {isVerifying ? 'Memverifikasi...' : 'Konfirmasi Ambil Buku'}
          </button>
        </form>

        {verifyResult && (
          <div className="mt-4 space-y-2">
            <AlertBanner type={verifyResult.type} message={verifyResult.text} />
            {verifyResult.loanId && (
              <Link
                href={`/admin/loans/${verifyResult.loanId}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                <span>Lihat Detail Pinjaman</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            )}
          </div>
        )}
      </div>

      <div className="space-y-4">
        <h3 className="text-base font-semibold text-foreground">
          Daftar Peminjaman Fisik Sedang Berjalan ({activeLoans.length})
        </h3>

        {activeLoans.length > 0 ? (
          <div className="rounded-2xl border border-border bg-surface overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-surface-secondary/70 border-b border-border text-muted uppercase font-semibold">
                  <tr>
                    <th className="px-5 py-3.5">Nama Peminjam</th>
                    <th className="px-5 py-3.5">No. Anggota</th>
                    <th className="px-5 py-3.5">Jumlah Buku</th>
                    <th className="px-5 py-3.5">Tanggal Ambil</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60 text-foreground">
                  {activeLoans.map((loan) => (
                    <tr
                      key={loan.id}
                      className="hover:bg-surface-secondary/40 transition-colors"
                    >
                      <td className="px-5 py-4 font-semibold text-sm">
                        {loan.user?.full_name}
                      </td>
                      <td className="px-5 py-4 lib-index-label text-muted">
                        {loan.user?.member_number}
                      </td>
                      <td className="px-5 py-4 font-medium">
                        {loan.items?.length || 0} buku
                      </td>
                      <td className="px-5 py-4 text-muted">
                        {formatDate(loan.pickup_confirmed_at)}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={loan.status} />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          href={`/admin/loans/${loan.id}`}
                          className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                        >
                          <span>Proses Kembali</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <EmptyState
            icon={ArrowRightLeft}
            title="Tidak Ada Peminjaman Aktif"
            description="Semua buku pinjaman fisik saat ini telah dikembalikan ke perpustakaan."
          />
        )}
      </div>
    </div>
  );
}
