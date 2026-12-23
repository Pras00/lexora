'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  X,
  BookOpen,
  Clock,
  AlertCircle,
  ShieldCheck,
  User,
  Phone,
  CheckCircle2,
  XCircle,
  CheckCheck,
  Ban,
  ArrowRight,
} from 'lucide-react';
import type {
  LoanRequestWithDetails,
  BookWithCategory,
  RequestItemWithBook,
} from '@/types';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { PickupPass } from '@/components/requests/PickupPass';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { AlertBanner } from '@/components/shared/AlertBanner';
import { formatDateTime, formatCurrency } from '@/lib/utils';
import { reviewLoanRequest } from '@/app/actions/requests';

interface AdminRequestReviewClientProps {
  readonly request: LoanRequestWithDetails;
  readonly userActiveBooks?: number;
  readonly userUnpaidFines?: number;
}

interface BookDecision {
  approved: boolean;
  reason: string;
}

const REJECTION_PRESETS = [
  'Buku belum ditemukan di rak',
  'Fisik buku perlu perbaikan',
  'Sedang dipajang / reservasi',
  'Sedang digunakan internal loket',
];

function getItemCardBorderClass(isPending: boolean, approved: boolean): string {
  if (!isPending) return 'border-border';
  return approved
    ? 'border-emerald-200 dark:border-emerald-900/50 hover:border-emerald-300'
    : 'border-rose-200 dark:border-rose-900/50 hover:border-rose-300';
}

interface RequestStatusSummaryProps {
  readonly isPending: boolean;
  readonly status: string;
  readonly approvedCount: number;
}

function RequestStatusSummary({
  isPending,
  status,
  approvedCount,
}: Readonly<RequestStatusSummaryProps>) {
  if (isPending) {
    if (approvedCount > 0) {
      return (
        <div className="flex items-start gap-3">
          <div className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50 flex items-center justify-center shrink-0 mt-0.5">
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="text-muted leading-relaxed">
            <p className="text-foreground font-semibold mb-0.5">
              Siap Menerbitkan Tiket
            </p>
            <p>
              Sistem akan menerbitkan <strong>QR Pickup Pass</strong> untuk koleksi
              yang disetujui (batas ambil 2 hari kerja).
            </p>
          </div>
        </div>
      );
    }

    return (
      <div className="flex items-start gap-3">
        <div className="w-7 h-7 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900/50 flex items-center justify-center shrink-0 mt-0.5">
          <AlertCircle className="w-4 h-4" aria-hidden="true" />
        </div>
        <div className="text-muted leading-relaxed">
          <p className="text-foreground font-semibold mb-0.5">
            Konfirmasi Penolakan
          </p>
          <p>
            Seluruh buku ditolak. Pengajuan akan ditandai sebagai{' '}
            <strong>Ditolak</strong> dan seluruh stok soft-hold dikembalikan ke rak.
          </p>
        </div>
      </div>
    );
  }

  const summaryMap: Record<
    string,
    { title: string; body: string; tone: 'amber' | 'rose' | 'neutral' | 'emerald' }
  > = {
    expired: {
      title: 'Kedaluwarsa Otomatis',
      body: 'Pengajuan melewati batas verifikasi 2 hari kerja. Seluruh soft-hold buku telah dikembalikan ke rak.',
      tone: 'amber',
    },
    rejected: {
      title: 'Pengajuan Ditolak',
      body: 'Seluruh koleksi pada pengajuan ini telah ditolak oleh pustakawan.',
      tone: 'rose',
    },
    cancelled: {
      title: 'Pengajuan Dibatalkan',
      body: 'Pengajuan telah dibatalkan dan stok soft-hold dikembalikan ke rak.',
      tone: 'neutral',
    },
    approved: {
      title: 'Persetujuan Aktif',
      body: 'Tiket QR Pickup Pass aktif dan dapat diverifikasi di loket saat pemustaka datang.',
      tone: 'emerald',
    },
    not_picked_up: {
      title: 'Buku Tidak Diambil',
      body: 'Buku tidak diambil di loket hingga batas pickup pass berakhir. Stok telah dikembalikan ke rak.',
      tone: 'rose',
    },
  };

  const info = summaryMap[status] ?? {
    title: 'Sirkulasi Selesai',
    body: 'Pengambilan buku telah diverifikasi di loket dan transaksi sirkulasi peminjaman telah selesai.',
    tone: 'emerald' as const,
  };

  const toneClassMap: Record<typeof info.tone, string> = {
    amber:
      'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-900/50',
    rose: 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-900/50',
    neutral:
      'bg-surface-secondary text-muted border-border',
    emerald:
      'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/50',
  };

  const toneIconMap: Record<typeof info.tone, typeof Clock> = {
    amber: Clock,
    emerald: CheckCircle2,
    rose: AlertCircle,
    neutral: AlertCircle,
  };
  const Icon = toneIconMap[info.tone];

  return (
    <div className="flex items-start gap-3">
      <div
        className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 ${toneClassMap[info.tone]}`}
      >
        <Icon className="w-4 h-4" aria-hidden="true" />
      </div>
      <div className="text-muted leading-relaxed">
        <p className="text-foreground font-semibold mb-0.5">{info.title}</p>
        <p>{info.body}</p>
      </div>
    </div>
  );
}

interface ReviewBookItemCardProps {
  readonly item: RequestItemWithBook;
  readonly isPending: boolean;
  readonly decision: BookDecision;
  readonly onToggle: (bookId: string, approved: boolean) => void;
  readonly onReasonChange: (bookId: string, reason: string) => void;
}

function ReviewBookItemCard({
  item,
  isPending,
  decision,
  onToggle,
  onReasonChange,
}: Readonly<ReviewBookItemCardProps>) {
  const bookId = item.book_id || item.book?.id;
  if (!bookId) return null;

  const bookWithCategory = item.book as BookWithCategory | undefined;
  const categoryName = bookWithCategory?.category?.name || 'Koleksi Umum';
  const remainingShelfStock = item.book?.available_stock ?? 0;
  const hasPrice = Boolean(item.book?.price);
  const reasonInputId = `rejection-reason-${bookId}`;

  return (
    <div
      className={`rounded-2xl border p-5 sm:p-6 transition-all duration-200 bg-surface shadow-xs space-y-4 ${getItemCardBorderClass(
        isPending,
        decision.approved
      )}`}
    >
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div className="flex items-start gap-4 min-w-0 flex-1">
          <div className="relative w-16 sm:w-18 h-24 sm:h-26 rounded-xl overflow-hidden bg-surface-secondary shrink-0 shadow-xs border border-border/80">
            {item.book?.cover_url ? (
              <Image
                src={item.book.cover_url}
                alt={item.book.title}
                fill
                sizes="72px"
                className="object-cover"
              />
            ) : (
              <div className="flex items-center justify-center h-full text-muted">
                <BookOpen className="w-6 h-6 opacity-40" />
              </div>
            )}
            <div className="absolute inset-y-0 left-0 w-2 bg-linear-to-r from-black/40 via-white/10 to-transparent pointer-events-none" />
          </div>

          <div className="min-w-0 flex-1 pr-2">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-surface-secondary text-muted border border-border/70">
                {categoryName}
              </span>

              {isPending ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-900/40">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span>
                    1 eks. di-hold · sisa rak {remainingShelfStock}
                  </span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted bg-surface-secondary px-2 py-0.5 rounded-full border border-border/60">
                  Sisa stok rak: {remainingShelfStock}
                </span>
              )}
            </div>

            <h4 className="font-serif font-semibold text-base sm:text-lg text-foreground line-clamp-1 leading-snug">
              {item.book?.title}
            </h4>

            <p className="text-xs text-muted mt-1 leading-relaxed truncate">
              <span>Karya </span>
              <span className="font-medium text-foreground">
                {item.book?.author}
              </span>
              {item.book?.publisher ? ` · ${item.book.publisher}` : ''}
              {item.book?.published_year ? ` (${item.book.published_year})` : ''}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 text-xs text-muted mt-2">
              <span>ISBN: {item.book?.isbn || '-'}</span>
              {hasPrice && (
                <>
                  <span className="text-border-strong">•</span>
                  <span>Nilai Buku: {formatCurrency(item.book?.price)}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {isPending ? (
          <div className="shrink-0 flex flex-col items-end gap-1.5">
            <span className="text-xs font-medium text-muted">
              Keputusan Buku Ini:
            </span>

            <div className="inline-flex items-center p-1 rounded-xl bg-surface-secondary/80 border border-border gap-1">
              <button
                type="button"
                onClick={() => onToggle(bookId, true)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                  decision.approved
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'text-muted hover:text-foreground hover:bg-surface'
                }`}
              >
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Setujui</span>
              </button>

              <button
                type="button"
                onClick={() => onToggle(bookId, false)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                  decision.approved
                    ? 'text-muted hover:text-foreground hover:bg-surface'
                    : 'bg-rose-600 text-white shadow-2xs'
                }`}
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Tolak</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="shrink-0 flex items-center">
            <StatusBadge status={item.status} size="md" />
          </div>
        )}
      </div>

      <AnimatePresence initial={false}>
        {isPending && !decision.approved && (
          <motion.div
            key={`rejection-panel-${bookId}`}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: 'easeInOut' }}
            className="overflow-hidden border-t border-border pt-4 mt-2"
          >
            <div className="p-4 rounded-xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200/80 dark:border-rose-900/40 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-rose-800 dark:text-rose-300 flex items-center gap-1.5">
                  <XCircle
                    className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400"
                    aria-hidden="true"
                  />
                  <span>Alasan Penolakan Buku Ini:</span>
                </span>
                <span className="text-xs text-muted">
                  Pilih alasan standar atau tulis catatan
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {REJECTION_PRESETS.map((preset) => {
                  const isSelected = decision.reason === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => onReasonChange(bookId, preset)}
                      className={`px-3 py-1.5 text-xs rounded-xl border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-800 font-semibold shadow-2xs'
                          : 'bg-surface border-border text-muted hover:text-foreground hover:bg-surface-secondary font-medium'
                      }`}
                    >
                      {preset}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-1 pt-1">
                <label
                  htmlFor={reasonInputId}
                  className="text-xs text-muted block font-medium"
                >
                  Catatan untuk peminjam (opsional):
                </label>
                <input
                  id={reasonInputId}
                  type="text"
                  value={decision.reason}
                  onChange={(e) => onReasonChange(bookId, e.target.value)}
                  placeholder="Tuliskan catatan ramah untuk peminjam jika diperlukan..."
                  className="w-full h-10 px-3.5 text-base sm:text-xs rounded-xl border border-border bg-surface text-foreground placeholder:text-muted/70 focus:outline-none focus:ring-1 focus:ring-primary shadow-2xs transition-all font-normal"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!isPending && item.status === 'rejected' && item.rejection_reason && (
        <div className="p-3.5 rounded-xl bg-surface-secondary/70 border border-border text-xs text-foreground/80 flex items-start gap-2.5 leading-relaxed">
          <AlertCircle
            className="w-4 h-4 shrink-0 text-muted mt-0.5"
            aria-hidden="true"
          />
          <div>
            <span className="font-semibold text-foreground mr-1.5">
              Catatan Status:
            </span>
            <span>{item.rejection_reason}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminRequestReviewClient({
  request,
  userActiveBooks = 0,
  userUnpaidFines = 0,
}: Readonly<AdminRequestReviewClientProps>) {
  const router = useRouter();
  const isPending = request.status === 'pending';
  const totalBooks = request.items?.length || 0;

  // Karena setiap buku pada pengajuan pending sudah di-soft-hold (stok dikurangi 1 saat pengajuan),
  // default persetujuan saat pending adalah true tanpa memblokir buku dengan sisa stok rak 0.
  const [decisions, setDecisions] = useState<Record<string, BookDecision>>(
    () => {
      const initial: Record<string, BookDecision> = {};
      request.items?.forEach((item) => {
        const bookId = item.book_id || item.book?.id;
        if (!bookId) return;
        const isApproved = isPending ? true : item.status === 'approved';
        initial[bookId] = {
          approved: isApproved,
          reason: item.rejection_reason || '',
        };
      });
      return initial;
    }
  );

  const [isLoading, setIsLoading] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleDecisionToggle = (bookId: string, approved: boolean) => {
    setDecisions((prev) => ({
      ...prev,
      [bookId]: {
        approved,
        reason: approved ? '' : prev[bookId]?.reason || REJECTION_PRESETS[0],
      },
    }));
  };

  const handleReasonChange = (bookId: string, reason: string) => {
    setDecisions((prev) => ({
      ...prev,
      [bookId]: {
        ...prev[bookId],
        reason,
      },
    }));
  };

  const handleSetAll = (approved: boolean) => {
    setDecisions((prev) => {
      const next = { ...prev };
      request.items?.forEach((item) => {
        const bookId = item.book_id || item.book?.id;
        if (!bookId) return;
        next[bookId] = {
          approved,
          reason: approved ? '' : next[bookId]?.reason || REJECTION_PRESETS[0],
        };
      });
      return next;
    });
  };

  const approvedCount = useMemo(() => {
    if (!isPending) {
      return request.items?.filter((i) => i.status === 'approved').length || 0;
    }
    return Object.values(decisions).filter((d) => d.approved).length;
  }, [isPending, request.items, decisions]);

  const rejectedCount = useMemo(() => {
    if (!isPending) {
      return request.items?.filter((i) => i.status === 'rejected').length || 0;
    }
    return Object.values(decisions).filter((d) => !d.approved).length;
  }, [isPending, request.items, decisions]);

  const handleSubmitDecision = async () => {
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const res = await reviewLoanRequest(request.id, decisions);
      if (!res.success) {
        setErrorMsg(res.error || 'Gagal memproses persetujuan pengajuan.');
        setIsLoading(false);
        return;
      }

      setIsConfirmOpen(false);
      router.refresh();
    } catch {
      setErrorMsg('Gagal memproses persetujuan pengajuan.');
    } finally {
      setIsLoading(false);
    }
  };

  const confirmDescription = useMemo(() => {
    if (approvedCount > 0 && rejectedCount > 0) {
      return `Anda akan menyetujui ${approvedCount} buku dan menolak ${rejectedCount} buku untuk pengajuan ${request.request_number}. Tiket QR Pickup Pass akan otomatis diterbitkan untuk koleksi yang disetujui.`;
    }
    if (approvedCount > 0) {
      return `Seluruh koleksi (${approvedCount} buku) akan disetujui. Peminjam akan menerima tiket QR Pickup Pass dengan batas ambil fisik 2 hari kerja.`;
    }
    return `Seluruh koleksi (${rejectedCount} buku) akan ditolak. Pengajuan akan ditandai sebagai ditolak dan seluruh soft-hold stok dikembalikan ke rak.`;
  }, [approvedCount, rejectedCount, request.request_number]);

  return (
    <div className="space-y-6">
      <Link
        href="/admin/requests"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-foreground transition-colors group cursor-pointer"
      >
        <ArrowLeft
          className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform"
          aria-hidden="true"
        />
        <span>Kembali ke Daftar Pengajuan</span>
      </Link>

      <PageHeader
        title={`Verifikasi Pengajuan: ${request.request_number}`}
        description="Pemeriksaan fisik ketersediaan koleksi di rak untuk anggota perpustakaan."
      />

      {errorMsg && <AlertBanner type="error" message={errorMsg} />}

      {isPending &&
        (request.user?.status === 'blocked' ||
          request.user?.status === 'suspended' ||
          userUnpaidFines > 0) && (
          <AlertBanner
            type="error"
            message={`Perhatian sebelum menyetujui: status anggota saat ini "${request.user?.status || 'active'}"${
              userUnpaidFines > 0
                ? ` dengan tunggakan denda ${formatCurrency(userUnpaidFines)}`
                : ''
            }.`}
          />
        )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-4">
          <div className="p-5 sm:p-6 rounded-2xl border border-border bg-surface shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-base text-foreground tracking-wide">
                    {request.request_number}
                  </span>
                  <StatusBadge status={request.status} />
                </div>
                <p className="text-xs text-muted mt-1 leading-relaxed tracking-wide">
                  Diajukan pada {formatDateTime(request.requested_at)} • Total{' '}
                  {totalBooks} koleksi buku
                </p>
              </div>

              {request.expires_at && isPending && (
                <div className="text-left sm:text-right">
                  <span className="text-xs text-muted flex items-center gap-1.5 sm:justify-end">
                    <Clock
                      className="w-3.5 h-3.5 text-amber-500"
                      aria-hidden="true"
                    />
                    <span>Batas Verifikasi Pustakawan:</span>
                  </span>
                  <span className="text-xs font-semibold text-foreground block mt-0.5">
                    {formatDateTime(request.expires_at)}
                  </span>
                </div>
              )}
            </div>

            {isPending && totalBooks > 1 && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="text-xs font-medium text-muted">
                  Aksi Massal Pustakawan:
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSetAll(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-emerald-200 dark:border-emerald-900/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition-all cursor-pointer"
                  >
                    <CheckCheck
                      className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400"
                      aria-hidden="true"
                    />
                    <span>Setujui Semua</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSetAll(false)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-all cursor-pointer"
                  >
                    <Ban
                      className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400"
                      aria-hidden="true"
                    />
                    <span>Tolak Semua</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {request.pass && (
            <div className="pt-1">
              <PickupPass
                pass={request.pass}
                requestNumber={request.request_number}
              />
            </div>
          )}

          <div className="space-y-4">
            {request.items?.map((item) => {
              const bookId = item.book_id || item.book?.id;
              if (!bookId) return null;
              return (
                <ReviewBookItemCard
                  key={item.id}
                  item={item}
                  isPending={isPending}
                  decision={
                    decisions[bookId] || { approved: false, reason: '' }
                  }
                  onToggle={handleDecisionToggle}
                  onReasonChange={handleReasonChange}
                />
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-5">
          <div className="rounded-2xl border border-border bg-surface shadow-xs p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-border">
              <User className="w-4 h-4 text-primary" aria-hidden="true" />
              <h3 className="font-semibold text-sm text-foreground">
                Identitas Peminjam
              </h3>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-semibold text-sm shrink-0">
                {request.user?.full_name?.charAt(0) || 'U'}
              </div>
              <div className="min-w-0">
                <h4 className="font-semibold text-sm text-foreground truncate">
                  {request.user?.full_name}
                </h4>
                <p className="text-xs text-muted mt-0.5">
                  ID: {request.user?.member_number}
                </p>
              </div>
            </div>

            <div className="space-y-2.5 text-xs pt-1">
              {request.user?.phone && (
                <div className="flex items-center justify-between text-muted">
                  <span className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-muted" aria-hidden="true" />
                    <span>Kontak Telepon:</span>
                  </span>
                  <a
                    href={`tel:${request.user.phone}`}
                    className="font-medium text-foreground hover:text-primary transition-colors"
                  >
                    {request.user.phone}
                  </a>
                </div>
              )}

              <div className="flex items-center justify-between text-muted">
                <span>Status Keanggotaan:</span>
                <StatusBadge status={request.user?.status || 'active'} />
              </div>

              <div className="flex items-center justify-between text-muted">
                <span>Riwayat No-Show:</span>
                <span className="font-medium text-foreground">
                  {request.user?.no_show_count ?? 0} kali pelanggaran
                </span>
              </div>

              <div className="flex items-center justify-between text-muted">
                <span>Pinjaman Fisik Aktif:</span>
                <span className="font-bold text-foreground">
                  {userActiveBooks} buku
                </span>
              </div>

              <div className="flex items-center justify-between text-muted">
                <span>Status Denda:</span>
                {userUnpaidFines > 0 ? (
                  <span className="font-bold text-rose-600 dark:text-rose-400">
                    Ada tunggakan {formatCurrency(userUnpaidFines)}
                  </span>
                ) : (
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    Lunas (Tidak ada denda)
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="sticky top-20 rounded-2xl border border-border bg-surface shadow-xs p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div className="flex items-center gap-2">
                <ShieldCheck
                  className="w-4 h-4 text-primary"
                  aria-hidden="true"
                />
                <h3 className="font-semibold text-sm text-foreground">
                  {isPending
                    ? 'Ringkasan Keputusan'
                    : 'Status Akhir Pengajuan'}
                </h3>
              </div>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-primary/10 text-primary">
                {totalBooks} Buku
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="p-3 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/40">
                <span className="text-xs text-emerald-700 dark:text-emerald-300 font-medium block">
                  Disetujui
                </span>
                <span className="text-base font-bold text-emerald-700 dark:text-emerald-300 mt-0.5 block">
                  {approvedCount}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-rose-50/60 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/40">
                <span className="text-xs text-rose-700 dark:text-rose-300 font-medium block">
                  Ditolak
                </span>
                <span className="text-base font-bold text-rose-700 dark:text-rose-300 mt-0.5 block">
                  {rejectedCount}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-surface-secondary/50 border border-border text-xs leading-relaxed">
              <RequestStatusSummary
                isPending={isPending}
                status={request.status}
                approvedCount={approvedCount}
              />
            </div>

            {isPending && (
              <div>
                <button
                  type="button"
                  onClick={() => setIsConfirmOpen(true)}
                  disabled={isLoading}
                  className="w-full py-3 px-4 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs sm:text-sm font-bold shadow-xs hover:shadow-md transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Konfirmasi Keputusan Peminjaman</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <p className="text-center text-xs text-muted mt-2 leading-relaxed">
                  Periksa kembali fisik buku di rak sebelum mengonfirmasi keputusan sirkulasi.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleSubmitDecision}
        title="Konfirmasi Keputusan Verifikasi"
        description={confirmDescription}
        confirmLabel={isLoading ? 'Memproses...' : 'Simpan Keputusan'}
        cancelLabel="Batal"
        variant={approvedCount === 0 ? 'danger' : 'primary'}
        isLoading={isLoading}
      />
    </div>
  );
}
