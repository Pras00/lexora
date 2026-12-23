'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown,
  Clock,
  BookOpen,
  ClipboardList,
  XCircle,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { LoanRequestWithDetails, BookWithCategory } from '@/types';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { FilterTabs, type FilterTabOption } from '@/components/shared/FilterTabs';
import { AlertBanner } from '@/components/shared/AlertBanner';
import { BookCover } from '@/components/shared/BookCover';
import { PickupPass } from '@/components/requests/PickupPass';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { EmptyState } from '@/components/shared/EmptyState';
import { CIRCULATION_RULES } from '@/lib/constants/circulation';
import { formatDate, formatDateTime } from '@/lib/utils';
import { useMounted } from '@/lib/hooks/use-mounted';
import { cancelLoanRequest } from '@/app/actions/requests';

interface RequestsClientProps {
  readonly initialRequests: LoanRequestWithDetails[];
  readonly activeLoansCount?: number;
}

type FilterTab = 'all' | 'pending' | 'approved' | 'history';

export function RequestsClient({
  initialRequests,
  activeLoansCount = 0,
}: Readonly<RequestsClientProps>) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mounted = useMounted();
  const openId = searchParams.get('openId') || searchParams.get('id');

  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => {
    return openId && initialRequests.some((r) => r.id === openId)
      ? new Set([openId])
      : new Set();
  });
  const [cancellingRequest, setCancellingRequest] =
    useState<LoanRequestWithDetails | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [actionMessage, setActionMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!openId) return;
    const timer = setTimeout(() => {
      if (initialRequests.some((r) => r.id === openId)) {
        setExpandedIds((prev) => {
          if (prev.has(openId)) return prev;
          const next = new Set(prev);
          next.add(openId);
          return next;
        });
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [openId, initialRequests]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const pendingRequests = useMemo(
    () => initialRequests.filter((r) => r.status === 'pending'),
    [initialRequests]
  );
  const approvedRequests = useMemo(
    () => initialRequests.filter((r) => r.status === 'approved'),
    [initialRequests]
  );
  const historyRequests = useMemo(
    () =>
      initialRequests.filter((r) =>
        ['completed', 'rejected', 'cancelled', 'expired', 'not_picked_up'].includes(
          r.status
        )
      ),
    [initialRequests]
  );

  const tabOptions: readonly FilterTabOption<FilterTab>[] = useMemo(
    () => [
      { value: 'all', label: 'Semua Pengajuan', count: initialRequests.length },
      { value: 'pending', label: 'Menunggu', count: pendingRequests.length },
      { value: 'approved', label: 'Siap Diambil', count: approvedRequests.length },
      { value: 'history', label: 'Riwayat', count: historyRequests.length },
    ],
    [
      initialRequests.length,
      pendingRequests.length,
      approvedRequests.length,
      historyRequests.length,
    ]
  );

  const activeHeldBooks = useMemo(() => {
    const fromRequests = [...pendingRequests, ...approvedRequests].reduce(
      (acc, r) =>
        acc +
        (r.items?.filter(
          (i) => i.status === 'pending' || i.status === 'approved'
        ).length || 0),
      0
    );
    return fromRequests + activeLoansCount;
  }, [pendingRequests, approvedRequests, activeLoansCount]);

  const maxQuota = CIRCULATION_RULES.MAX_ACTIVE_BOOKS;
  const remainingQuota = Math.max(0, maxQuota - activeHeldBooks);
  const quotaPct = Math.min(100, Math.round((activeHeldBooks / maxQuota) * 100));

  const filteredRequests = useMemo(() => {
    if (activeTab === 'pending') return pendingRequests;
    if (activeTab === 'approved') return approvedRequests;
    if (activeTab === 'history') return historyRequests;
    return initialRequests;
  }, [
    activeTab,
    initialRequests,
    pendingRequests,
    approvedRequests,
    historyRequests,
  ]);

  const handleCancelRequest = async () => {
    if (!cancellingRequest) return;
    setIsCancelling(true);
    setActionMessage(null);

    try {
      const res = await cancelLoanRequest(cancellingRequest.id);
      if (!res.success) {
        setActionMessage({
          type: 'error',
          text: res.error || 'Gagal membatalkan pengajuan.',
        });
        setCancellingRequest(null);
        return;
      }

      const reqNum = cancellingRequest.request_number;
      setCancellingRequest(null);
      setActionMessage({
        type: 'success',
        text: `Pengajuan ${reqNum} berhasil dibatalkan.`,
      });
      router.refresh();
    } catch {
      setCancellingRequest(null);
      setActionMessage({
        type: 'error',
        text: 'Terjadi kesalahan sistem saat membatalkan pengajuan.',
      });
    } finally {
      setIsCancelling(false);
    }
  };

  if (initialRequests.length === 0) {
    return (
      <EmptyState
        icon={ClipboardList}
        title="Belum Ada Pengajuan Peminjaman"
        description="Anda belum memiliki riwayat pengajuan peminjaman buku fisik. Pilih koleksi favorit Anda dari katalog."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <FilterTabs
          options={tabOptions}
          value={activeTab}
          onChange={setActiveTab}
        />
      </div>

      {actionMessage && (
        <AlertBanner type={actionMessage.type} message={actionMessage.text} />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ── Daftar Pengajuan (8 Kolom) ── */}
        <section aria-labelledby="requests-list-heading" className="lg:col-span-8 space-y-4">
          <h2 id="requests-list-heading" className="sr-only">
            Daftar Pengajuan Peminjaman
          </h2>

          {filteredRequests.length > 0 ? (
            <div className="space-y-4">
              {filteredRequests.map((req) => {
                const isExpanded = expandedIds.has(req.id);
                const canCancel =
                  req.status === 'pending' || req.status === 'approved';
                const bookItems = req.items || [];
                const totalBooks = bookItems.length;
                const firstBookTitle = bookItems[0]?.book?.title;
                const isPickupActive =
                  req.status === 'approved' &&
                  Boolean(req.pickup_deadline) &&
                  (mounted
                    ? new Date(req.pickup_deadline as string) > new Date()
                    : true);

                return (
                  <article
                    key={req.id}
                    className={`rounded-2xl border transition-colors bg-surface shadow-xs overflow-hidden ${
                      isExpanded
                        ? 'border-primary/50 ring-1 ring-primary/15'
                        : 'border-border hover:border-primary/30 dark:hover:border-indigo-400/40'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleExpand(req.id)}
                      aria-expanded={isExpanded}
                      className="w-full text-left p-4 sm:p-5 cursor-pointer select-none transition-colors hover:bg-surface-secondary/40 space-y-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                          <div className="flex items-center -space-x-3 shrink-0">
                            {bookItems.slice(0, 3).map((item, idx) => (
                              <div
                                key={item.id}
                                style={{ zIndex: 10 - idx }}
                                className="w-9 aspect-2/3 rounded-md overflow-hidden border-2 border-surface shadow-xs shrink-0"
                              >
                                <BookCover
                                  src={item.book?.cover_url}
                                  alt={item.book?.title ?? 'Sampul buku'}
                                  sizes="36px"
                                  className="w-full h-full"
                                  iconClassName="w-3.5 h-3.5"
                                />
                              </div>
                            ))}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono font-bold text-sm text-foreground tracking-tight tabular-nums">
                                {req.request_number}
                              </span>
                              <StatusBadge status={req.status} />
                            </div>
                            {firstBookTitle && (
                              <p className="text-sm font-medium text-foreground truncate mt-1">
                                {firstBookTitle}
                                {totalBooks > 1 ? ` (+${totalBooks - 1} buku)` : ''}
                              </p>
                            )}
                            <p className="text-xs text-muted mt-0.5 tabular-nums">
                              Diajukan {formatDate(req.requested_at)} · {totalBooks}{' '}
                              buku
                            </p>
                          </div>
                        </div>

                        <div className="shrink-0 self-end sm:self-center">
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 min-h-10 sm:min-h-9 text-xs font-semibold rounded-xl border transition-colors ${
                              isExpanded
                                ? 'bg-primary text-white border-primary'
                                : 'border-border bg-surface-secondary/70 text-foreground'
                            }`}
                          >
                            <span>{isExpanded ? 'Tutup' : 'Rincian'}</span>
                            <motion.span
                              animate={{ rotate: isExpanded ? 180 : 0 }}
                              transition={{ duration: 0.2, ease: 'easeInOut' }}
                              className="inline-flex shrink-0"
                            >
                              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                            </motion.span>
                          </span>
                        </div>
                      </div>

                      {isPickupActive && req.pickup_deadline && (
                        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/40 text-xs text-emerald-700 dark:text-emerald-300 font-semibold">
                          <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>
                            Batas Ambil di Loket: {formatDateTime(req.pickup_deadline)} WIB
                          </span>
                        </div>
                      )}
                    </button>

                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          key={`accordion-content-${req.id}`}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{
                            height: 'auto',
                            opacity: 1,
                            transition: {
                              height: { duration: 0.24, ease: 'easeInOut' },
                              opacity: { duration: 0.18, delay: 0.04 },
                            },
                          }}
                          exit={{
                            height: 0,
                            opacity: 0,
                            transition: {
                              height: { duration: 0.2, ease: 'easeInOut' },
                              opacity: { duration: 0.12 },
                            },
                          }}
                          className="overflow-hidden border-t border-border bg-surface-secondary/25"
                        >
                          <div className="p-4 sm:p-5 space-y-5">
                            {(canCancel || (req.expires_at && req.status === 'pending')) && (
                              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border/80">
                                {req.expires_at && req.status === 'pending' ? (
                                  <div className="flex items-center gap-1.5 text-xs text-muted">
                                    <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" aria-hidden="true" />
                                    <span>
                                      Kedaluwarsa otomatis:{' '}
                                      <strong className="text-foreground font-semibold">
                                        {formatDateTime(req.expires_at)} WIB
                                      </strong>
                                    </span>
                                  </div>
                                ) : (
                                  <span />
                                )}

                                {canCancel && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setCancellingRequest(req);
                                    }}
                                    className="px-3.5 min-h-10 sm:min-h-9 text-xs font-semibold rounded-xl border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                                  >
                                    Batalkan Pengajuan
                                  </button>
                                )}
                              </div>
                            )}

                            {req.status === 'approved' && req.pass && (
                              <PickupPass
                                pass={req.pass}
                                requestNumber={req.request_number}
                              />
                            )}

                            <div className="space-y-3">
                              <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
                                <BookOpen
                                  className="w-4 h-4 text-primary dark:text-indigo-300"
                                  aria-hidden="true"
                                />
                                <span>Koleksi dalam Pengajuan ({totalBooks} buku)</span>
                              </h3>

                              <div className="space-y-2.5">
                                {bookItems.map((item) => {
                                  const bookWithCat =
                                    item.book as unknown as BookWithCategory;
                                  const categoryName = bookWithCat.category?.name;
                                  const itemDisplayStatus =
                                    item.status === 'rejected' &&
                                    (req.status === 'expired' ||
                                      req.status === 'not_picked_up')
                                      ? 'expired'
                                      : item.status === 'rejected' &&
                                          req.status === 'cancelled'
                                        ? 'cancelled'
                                        : item.status;

                                  return (
                                    <div
                                      key={item.id}
                                      className="flex flex-col sm:flex-row sm:items-center gap-3.5 p-3.5 rounded-xl border border-border bg-surface"
                                    >
                                      <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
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
                                            iconClassName="w-4 h-4"
                                          />
                                        </Link>

                                        <div className="min-w-0 flex-1">
                                          {categoryName && (
                                            <span className="inline-block text-xs font-medium text-muted mb-0.5">
                                              {categoryName}
                                            </span>
                                          )}
                                          <h4 className="font-semibold text-sm text-foreground line-clamp-2 sm:truncate">
                                            <Link
                                              href={`/catalog/${item.book?.id}`}
                                              className="hover:text-primary dark:hover:text-indigo-300 transition-colors"
                                            >
                                              {item.book?.title}
                                            </Link>
                                          </h4>
                                          <p className="text-xs text-muted mt-0.5 truncate">
                                            {item.book?.author}
                                            {item.book?.published_year
                                              ? ` · ${item.book.published_year}`
                                              : ''}
                                          </p>
                                          {item.rejection_reason && (
                                            <p
                                              className={`text-xs mt-1.5 flex items-start gap-1.5 leading-relaxed ${
                                                itemDisplayStatus === 'rejected'
                                                  ? 'text-rose-700 dark:text-rose-300'
                                                  : 'text-muted'
                                              }`}
                                            >
                                              {itemDisplayStatus === 'rejected' ? (
                                                <XCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                                              ) : (
                                                <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                                              )}
                                              <span>{item.rejection_reason}</span>
                                            </p>
                                          )}
                                        </div>
                                      </div>

                                      <div className="shrink-0 self-start sm:self-center">
                                        <StatusBadge status={itemDisplayStatus} />
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="p-8 rounded-2xl border border-dashed border-border text-center space-y-2">
              <ClipboardList className="w-8 h-8 text-muted mx-auto opacity-40" aria-hidden="true" />
              <p className="text-sm font-semibold text-foreground">
                Tidak ada pengajuan pada filter ini.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('all')}
                className="text-xs font-semibold text-primary dark:text-indigo-300 hover:underline cursor-pointer"
              >
                Tampilkan Semua Pengajuan
              </button>
            </div>
          )}
        </section>

        {/* ── Sidebar Kuota & Alur (4 Kolom) ── */}
        <aside aria-label="Informasi kuota dan alur" className="lg:col-span-4 space-y-5 lg:sticky lg:top-20">
          <div className="p-5 rounded-2xl border border-border bg-surface shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h2 className="font-bold text-sm text-foreground flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-primary dark:text-indigo-300" aria-hidden="true" />
                <span>Kuota Peminjaman</span>
              </h2>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-accent-subtle text-primary dark:text-indigo-300 tabular-nums">
                {activeHeldBooks} / {maxQuota}
              </span>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs text-muted mb-2">
                <span>Diajukan / sedang dipinjam</span>
                <span className="font-semibold text-foreground tabular-nums">
                  {activeHeldBooks} buku
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-surface-secondary overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-300"
                  style={{ width: `${quotaPct}%` }}
                />
              </div>
            </div>

            <p className="text-xs text-muted leading-relaxed">
              {remainingQuota > 0 ? (
                <>
                  Sisa kuota Anda:{' '}
                  <strong className="text-foreground">
                    {remainingQuota} buku fisik
                  </strong>{' '}
                  lagi.
                </>
              ) : (
                <>
                  Kuota maksimal ({maxQuota} buku) telah tercapai. Kembalikan buku aktif untuk meminjam lagi.
                </>
              )}
            </p>
          </div>

          <div className="p-5 rounded-2xl border border-border bg-surface shadow-xs space-y-4">
            <h2 className="font-bold text-sm text-foreground flex items-center gap-2 pb-3 border-b border-border">
              <ShieldCheck
                className="w-4 h-4 text-emerald-600 dark:text-emerald-400"
                aria-hidden="true"
              />
              <span>Alur Sirkulasi Fisik</span>
            </h2>

            <ol className="space-y-3 text-xs">
              <li className="flex items-start gap-3">
                <span className="w-5 h-5 rounded-full bg-accent-subtle text-primary dark:text-indigo-300 flex items-center justify-center font-bold shrink-0 mt-0.5">
                  1
                </span>
                <div>
                  <strong className="text-foreground font-semibold block">
                    Verifikasi di Rak
                  </strong>
                  <p className="text-muted mt-0.5 leading-relaxed">
                    Pustakawan memeriksa fisik buku maksimal{' '}
                    {CIRCULATION_RULES.VERIFICATION_WORKING_DAYS} hari kerja.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-5 h-5 rounded-full bg-accent-subtle text-primary dark:text-indigo-300 flex items-center justify-center font-bold shrink-0 mt-0.5">
                  2
                </span>
                <div>
                  <strong className="text-foreground font-semibold block">
                    Terbit QR Pickup Pass
                  </strong>
                  <p className="text-muted mt-0.5 leading-relaxed">
                    Tiket pengambilan aktif selama{' '}
                    {CIRCULATION_RULES.PICKUP_WORKING_DAYS} hari kerja.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-5 h-5 rounded-full bg-accent-subtle text-primary dark:text-indigo-300 flex items-center justify-center font-bold shrink-0 mt-0.5">
                  3
                </span>
                <div>
                  <strong className="text-foreground font-semibold block">
                    Ambil di Loket Sirkulasi
                  </strong>
                  <p className="text-muted mt-0.5 leading-relaxed">
                    Durasi pinjam {CIRCULATION_RULES.LOAN_DURATION_DAYS} hari kalender.
                  </p>
                </div>
              </li>
            </ol>
          </div>
        </aside>
      </div>

      <ConfirmDialog
        isOpen={!!cancellingRequest}
        onClose={() => setCancellingRequest(null)}
        onConfirm={handleCancelRequest}
        title="Batalkan Pengajuan Peminjaman"
        description={`Apakah Anda yakin ingin membatalkan pengajuan ${cancellingRequest?.request_number}? Tindakan ini tidak dapat diurungkan.`}
        confirmLabel="Ya, Batalkan"
        cancelLabel="Kembali"
        variant="danger"
        isLoading={isCancelling}
      />
    </div>
  );
}
