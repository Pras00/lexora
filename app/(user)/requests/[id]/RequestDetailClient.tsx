'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Clock, AlertCircle } from 'lucide-react';
import { LoanRequestWithDetails } from '@/types';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { BookCover } from '@/components/shared/BookCover';
import { PickupPass } from '@/components/requests/PickupPass';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { AlertBanner } from '@/components/shared/AlertBanner';
import { CIRCULATION_RULES } from '@/lib/constants/circulation';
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
        className="inline-flex items-center gap-1.5 min-h-10 text-sm font-medium text-muted hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Kembali ke Daftar Pengajuan</span>
      </Link>

      <PageHeader
        title={`Rincian Pengajuan ${request.request_number}`}
        description={`Diajukan pada ${formatDateTime(request.requested_at)} WIB`}
        action={
          canCancel && (
            <button
              type="button"
              onClick={() => setIsCancelModalOpen(true)}
              className="px-4 min-h-11 sm:min-h-10 text-xs font-semibold rounded-xl border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
            >
              Batalkan Pengajuan
            </button>
          )
        }
      />

      {errorMsg && <AlertBanner type="error" message={errorMsg} />}

      {request.status === 'approved' && request.pass && (
        <PickupPass pass={request.pass} requestNumber={request.request_number} />
      )}

      {request.status === 'expired' && (
        <AlertBanner
          type="warning"
          message={`Pengajuan ini telah melewati batas waktu verifikasi pustakawan (${CIRCULATION_RULES.VERIFICATION_WORKING_DAYS} hari kerja). Kuota peminjaman Anda telah dikembalikan utuh dan Anda dapat mengajukan kembali kapan saja.`}
        />
      )}

      {request.status === 'not_picked_up' && (
        <AlertBanner
          type="error"
          message={`Batas pengambilan fisik (${CIRCULATION_RULES.PICKUP_WORKING_DAYS} hari kerja) telah berakhir sehingga stok buku dikembalikan ke rak dan tercatat sebagai no-show.`}
        />
      )}

      <section
        aria-labelledby="request-summary-heading"
        className="p-5 sm:p-6 rounded-2xl border border-border bg-surface shadow-xs space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border">
          <div>
            <p className="text-xs text-muted">Status Pengajuan</p>
            <div className="mt-1">
              <StatusBadge status={request.status} size="md" />
            </div>
          </div>

          {request.expires_at && request.status === 'pending' && (
            <div className="text-left sm:text-right">
              <p className="text-xs text-muted flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
                <span>Kedaluwarsa Otomatis</span>
              </p>
              <p className="text-xs font-semibold text-foreground mt-0.5 tabular-nums">
                {formatDateTime(request.expires_at)} WIB
              </p>
            </div>
          )}
        </div>

        <h2
          id="request-summary-heading"
          className="text-sm font-bold text-foreground"
        >
          Daftar Buku ({request.items?.length || 0} buku)
        </h2>

        <div className="space-y-3">
          {request.items?.map((item) => {
            const displayStatus =
              item.status === 'rejected' &&
              (request.status === 'expired' || request.status === 'not_picked_up')
                ? 'expired'
                : item.status === 'rejected' && request.status === 'cancelled'
                  ? 'cancelled'
                  : item.status;

            return (
              <article
                key={item.id}
                className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-xl border border-border bg-surface-secondary/40"
              >
                <div className="flex items-start sm:items-center gap-4 flex-1 min-w-0">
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
                      iconClassName="w-5 h-5"
                    />
                  </Link>

                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-sm sm:text-base text-foreground truncate">
                      <Link
                        href={`/catalog/${item.book?.id}`}
                        className="hover:text-primary dark:hover:text-indigo-300 transition-colors"
                      >
                        {item.book?.title}
                      </Link>
                    </h3>
                    <p className="text-xs text-muted mt-0.5">{item.book?.author}</p>
                    {item.rejection_reason && (
                      <p className="text-xs text-muted mt-1.5 flex items-start gap-1.5 leading-relaxed">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>Catatan: {item.rejection_reason}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="shrink-0 self-start sm:self-center">
                  <StatusBadge status={displayStatus} />
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <ConfirmDialog
        isOpen={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        onConfirm={handleCancelRequest}
        title="Batalkan Pengajuan Peminjaman?"
        description="Apakah Anda yakin ingin membatalkan pengajuan ini? Tindakan ini tidak dapat diurungkan."
        confirmLabel="Ya, Batalkan"
        cancelLabel="Tetap Lanjutkan"
        variant="danger"
        isLoading={isLoading}
      />
    </div>
  );
}
