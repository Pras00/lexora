'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ArrowLeft, BookOpen, Clock, AlertCircle } from 'lucide-react';
import { LoanRequestWithDetails } from '@/types';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { PickupPass } from '@/components/requests/PickupPass';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { AlertBanner } from '@/components/shared/AlertBanner';
import { formatDateTime } from '@/lib/utils';
import { cancelLoanRequest } from '@/app/actions/requests';

interface RequestDetailClientProps {
  readonly request: LoanRequestWithDetails;
}

export function RequestDetailClient({
  request,
}: Readonly<RequestDetailClientProps>) {
  const router = useRouter();
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const canCancel = request.status === 'pending' || request.status === 'approved';

  const handleCancelRequest = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await cancelLoanRequest(request.id);
      if (!res.success) {
        setErrorMsg(res.error || 'Gagal membatalkan pengajuan.');
        setIsCancelModalOpen(false);
        return;
      }

      setIsCancelModalOpen(false);
      router.refresh();
    } catch {
      setErrorMsg('Gagal membatalkan pengajuan.');
      setIsCancelModalOpen(false);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Link
        href="/requests"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Kembali ke Daftar Pengajuan
      </Link>

      <PageHeader
        title={`Rincian Pengajuan ${request.request_number}`}
        description={`Diajukan pada ${formatDateTime(request.requested_at)}`}
        action={
          canCancel && (
            <button
              onClick={() => setIsCancelModalOpen(true)}
              className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
            >
              Batalkan Pengajuan
            </button>
          )
        }
      />

      {errorMsg && <AlertBanner type="error" message={errorMsg} />}

      {/* Jika Status Approved & Memiliki Pass, tampilkan Kartu QR */}
      {request.status === 'approved' && request.pass && (
        <PickupPass pass={request.pass} requestNumber={request.request_number} />
      )}

      {/* Jika Status Expired, tampilkan Banner Penjelasan Kalem & Informatif */}
      {request.status === 'expired' && (
        <div className="p-4 rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/20 flex items-start gap-3 text-xs text-amber-800 dark:text-amber-200 shadow-2xs">
          <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <strong className="font-semibold block text-amber-900 dark:text-amber-100">
              Pengajuan Telah Kedaluwarsa Otomatis
            </strong>
            <p className="leading-relaxed text-amber-800/90 dark:text-amber-300/90">
              Pengajuan ini telah melewati batas waktu verifikasi pustakawan (2 hari kerja). Sisa kuota peminjaman Anda telah dikembalikan secara utuh dan Anda dapat mengajukan kembali koleksi buku yang diinginkan kapan saja.
            </p>
          </div>
        </div>
      )}

      {request.status === 'not_picked_up' && (
        <div className="p-4 rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/50 dark:bg-rose-950/20 flex items-start gap-3 text-xs text-rose-800 dark:text-rose-200 shadow-2xs">
          <Clock className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <strong className="font-semibold block text-rose-900 dark:text-rose-100">
              Buku Tidak Diambil Melewati Batas Waktu
            </strong>
            <p className="leading-relaxed text-rose-800/90 dark:text-rose-300/90">
              Batas pengambilan fisik (2 hari kerja) telah berakhir sehingga stok buku dikembalikan ke rak dan tercatat sebagai pelanggaran no-show.
            </p>
          </div>
        </div>
      )}

      {/* Ringkasan Status Request */}
      <div className="p-6 rounded-2xl border border-border bg-surface space-y-4">
        <div className="flex items-center justify-between pb-4 border-b border-border">
          <div>
            <p className="text-xs text-foreground">Status Pengajuan:</p>
            <div className="mt-1">
              <StatusBadge status={request.status} size="md" />
            </div>
          </div>

          {request.expires_at && request.status === 'pending' && (
            <div className="text-right">
              <p className="text-xs text-foreground flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-amber-500" />
                Kedaluwarsa Otomatis:
              </p>
              <p className="text-xs font-medium text-foreground mt-0.5">
                {formatDateTime(request.expires_at)}
              </p>
            </div>
          )}
        </div>

        {/* Daftar Buku dalam Pengajuan */}
        <h4 className="text-sm font-semibold text-foreground pt-2">
          Daftar Buku ({request.items?.length || 0} buku)
        </h4>

        <div className="space-y-3">
          {request.items?.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-4 p-4 rounded-xl border border-border bg-slate-50/50 dark:bg-slate-900/30"
            >
              <div className="relative w-12 h-16 bg-slate-200 dark:bg-slate-800 rounded-md overflow-hidden shrink-0">
                {item.book?.cover_url ? (
                  <Image
                    src={item.book.cover_url}
                    alt={item.book.title}
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-slate-400">
                    <BookOpen className="w-5 h-5" />
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <h5 className="font-serif font-semibold text-sm md:text-base text-foreground truncate">
                  {item.book?.title}
                </h5>
                <p className="text-xs text-muted mt-0.5">{item.book?.author}</p>
                {item.rejection_reason && (
                  <p className="text-xs text-muted mt-1.5 flex items-start gap-1.5 leading-relaxed">
                    <AlertCircle className="w-3.5 h-3.5 text-muted shrink-0 mt-0.5" />
                    <span>Catatan: {item.rejection_reason}</span>
                  </p>
                )}
              </div>

              <div>
                <StatusBadge status={item.status} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Dialog Konfirmasi Batal */}
      <ConfirmDialog
        isOpen={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        onConfirm={handleCancelRequest}
        title="Batalkan Pengajuan Peminjaman?"
        description="Apakah Anda yakin ingin membatalkan pengajuan ini? Tindakan ini tidak dapat dibatalkan kembali."
        confirmLabel="Ya, Batalkan"
        cancelLabel="Tetap Lanjutkan"
        variant="danger"
        isLoading={isLoading}
      />
    </div>
  );
}
