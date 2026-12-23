'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Trash2,
  BookOpen,
  Clock,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Plus,
  ShieldAlert,
  MapPin,
  Calendar,
  RefreshCw,
} from 'lucide-react';
import { useCartStore } from '@/stores/cart.store';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { AlertBanner } from '@/components/shared/AlertBanner';
import { BookCover } from '@/components/shared/BookCover';
import { createLoanRequest } from '@/app/actions/requests';
import { getLatestBooksStock } from '@/app/actions/books';
import { CIRCULATION_RULES } from '@/lib/constants/circulation';
import { formatCurrency } from '@/lib/utils';
import type { BookWithCategory } from '@/types';
import { useMounted } from '@/lib/hooks/use-mounted';

interface NewRequestClientProps {
  readonly existingHeldBooks?: number;
}

function SyncStatusBadge({
  isSyncing,
  lastSyncedAt,
  onSync,
}: Readonly<{
  isSyncing: boolean;
  lastSyncedAt: Date | null;
  onSync: () => void;
}>) {
  if (isSyncing) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-muted">
        <RefreshCw className="w-3 h-3 text-primary animate-spin" aria-hidden="true" />
        <span>Menyinkronkan stok...</span>
      </span>
    );
  }
  if (!lastSyncedAt) return null;
  return (
    <button
      type="button"
      onClick={onSync}
      className="inline-flex items-center gap-1 text-xs text-muted hover:text-foreground transition-colors cursor-pointer"
      title="Klik untuk menyinkronkan stok fisik terbaru dari rak"
    >
      <CheckCircle2 className="w-3 h-3 text-emerald-500" aria-hidden="true" />
      <span>Stok terverifikasi</span>
      <RefreshCw className="w-2.5 h-2.5 ml-0.5 opacity-60" aria-hidden="true" />
    </button>
  );
}

function SubmitHelperText({
  hasInvalidItem,
  isFullQuota,
  isOverQuota,
  maxQuota,
  remainingQuotaBeforeThis,
}: Readonly<{
  hasInvalidItem: boolean;
  isFullQuota: boolean;
  isOverQuota: boolean;
  maxQuota: number;
  remainingQuotaBeforeThis: number;
}>) {
  if (hasInvalidItem) {
    return (
      <p className="text-center text-xs text-rose-600 dark:text-rose-400 mt-2.5 font-semibold leading-relaxed">
        Hapus buku yang habis stok atau nonaktif untuk melanjutkan pengajuan.
      </p>
    );
  }
  if (isFullQuota) {
    return (
      <p className="text-center text-xs text-amber-700 dark:text-amber-300 mt-2.5 font-semibold leading-relaxed">
        Kuota maksimal ({maxQuota} buku) sudah penuh. Kembalikan buku aktif untuk meminjam lagi.
      </p>
    );
  }
  if (isOverQuota) {
    return (
      <p className="text-center text-xs text-rose-600 dark:text-rose-400 mt-2.5 font-semibold leading-relaxed">
        Melebihi kuota tersedia ({remainingQuotaBeforeThis} buku). Kurangi isi keranjang.
      </p>
    );
  }
  return (
    <p className="text-center text-xs text-muted mt-2.5 leading-relaxed">
      Buku langsung di-hold aman. Pustakawan akan memverifikasi dalam{' '}
      {CIRCULATION_RULES.VERIFICATION_WORKING_DAYS} hari kerja.
    </p>
  );
}

export function NewRequestClient({
  existingHeldBooks = 0,
}: Readonly<NewRequestClientProps>) {
  const router = useRouter();
  const { items, removeItem, clearCart, syncBooks } = useCartStore();
  const mounted = useMounted();
  const [isLoading, setIsLoading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const itemsRef = useRef(items);
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  const syncCartStock = useCallback(async () => {
    const currentItems = itemsRef.current;
    if (currentItems.length === 0) return;
    setIsSyncing(true);
    try {
      const bookIds = currentItems.map((item) => item.book.id);
      const res = await getLatestBooksStock(bookIds);
      if (res.success && res.books) {
        syncBooks(res.books);
        setLastSyncedAt(new Date());
      }
    } catch (err) {
      console.error('Error auto-syncing cart books:', err);
    } finally {
      setIsSyncing(false);
    }
  }, [syncBooks]);

  const itemIdsKey = items.map((i) => i.book.id).join(',');

  useEffect(() => {
    if (!mounted || !itemIdsKey) return;
    const timer = setTimeout(() => {
      void syncCartStock();
    }, 0);
    return () => clearTimeout(timer);
  }, [mounted, itemIdsKey, syncCartStock]);

  if (!mounted) {
    return (
      <div className="h-64 flex flex-col items-center justify-center gap-2 text-xs text-muted">
        <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <span>Memuat keranjang pengajuan...</span>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="space-y-6">
        <Link
          href="/requests"
          className="inline-flex items-center gap-1.5 min-h-10 text-sm font-medium text-muted hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Kembali ke Pengajuan Saya</span>
        </Link>

        <PageHeader
          title="Keranjang Pengajuan"
          description="Daftar koleksi buku yang ingin Anda ajukan untuk dipinjam dari perpustakaan Lexora."
        />

        <EmptyState
          icon={BookOpen}
          title="Keranjang Anda Masih Kosong"
          description="Jelajahi koleksi buku fisik kami dan tambahkan buku favorit Anda ke dalam keranjang."
          action={
            <Link
              href="/catalog"
              className="inline-flex items-center justify-center gap-2 px-5 min-h-11 text-sm font-semibold rounded-xl bg-primary hover:bg-primary-hover text-white shadow-xs transition-colors"
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>Jelajahi Katalog Buku</span>
            </Link>
          }
        />
      </div>
    );
  }

  const maxQuota = CIRCULATION_RULES.MAX_ACTIVE_BOOKS;
  const totalSelected = items.length;
  const remainingQuotaBeforeThis = Math.max(0, maxQuota - existingHeldBooks);
  const totalCommittedQuota = existingHeldBooks + totalSelected;
  const remainingQuotaForMore = Math.max(
    0,
    remainingQuotaBeforeThis - totalSelected
  );
  const isOverQuota = totalCommittedQuota > maxQuota;
  const isFullQuota = existingHeldBooks >= maxQuota;
  const outOfStockItems = items.filter((i) => i.book.available_stock <= 0);
  const inactiveItems = items.filter((i) => i.book.status !== 'active');
  const hasOutOfStock = outOfStockItems.length > 0;
  const hasInactive = inactiveItems.length > 0;
  const hasInvalidItem = hasOutOfStock || hasInactive;
  const totalValue = items.reduce(
    (acc, curr) => acc + (Number(curr.book.price) || 0),
    0
  );

  const handleSubmitRequest = async () => {
    if (hasInvalidItem) {
      setErrorMsg(
        'Hapus buku yang stok fisiknya habis atau sudah dinonaktifkan sebelum mengirim pengajuan.'
      );
      return;
    }

    if (isOverQuota || isFullQuota) {
      setErrorMsg(
        `Pengajuan melebihi kuota peminjaman (${maxQuota} buku). Anda saat ini memiliki ${existingHeldBooks} buku yang sedang aktif/diajukan.`
      );
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const bookIds = items.map((item) => item.book.id);
      const res = await createLoanRequest(bookIds);

      if (!res.success) {
        setErrorMsg(res.error || 'Gagal membuat pengajuan peminjaman.');
        void syncCartStock();
        return;
      }

      clearCart();
      router.push(`/requests?openId=${res.requestId}`);
      router.refresh();
    } catch {
      setErrorMsg('Terjadi kesalahan sistem saat mengirim pengajuan. Silakan coba lagi.');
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
        <span>Kembali ke Pengajuan Saya</span>
      </Link>

      <PageHeader
        title="Konfirmasi Pengajuan Peminjaman"
        description="Periksa kembali buku pilihan Anda sebelum mengirimkan pengajuan reservasi fisik ke loket sirkulasi."
      />

      {errorMsg && <AlertBanner type="error" message={errorMsg} />}

      {isFullQuota && (
        <AlertBanner
          type="warning"
          message={`Kuota peminjaman Anda penuh (${maxQuota} / ${maxQuota} buku). Selesaikan pengembalian buku aktif sebelum mengajukan buku baru.`}
        />
      )}

      {!isFullQuota && isOverQuota && (
        <AlertBanner
          type="error"
          message={`Pengajuan melebihi batas kuota. Sisa kuota Anda ${remainingQuotaBeforeThis} buku — harap kurangi ${totalCommittedQuota - maxQuota} buku dari keranjang.`}
        />
      )}

      {hasInactive && (
        <AlertBanner
          type="error"
          message={`Terdapat buku yang sudah dinonaktifkan dari sirkulasi: ${inactiveItems.map((i) => i.book.title).join(', ')}. Harap hapus dari keranjang.`}
        />
      )}

      {hasOutOfStock && (
        <AlertBanner
          type="error"
          message={`Stok fisik habis di rak untuk: ${outOfStockItems.map((i) => i.book.title).join(', ')}. Harap hapus dari keranjang untuk melanjutkan.`}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 items-start">
        <section
          aria-labelledby="cart-items-heading"
          className="lg:col-span-2 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 id="cart-items-heading" className="text-sm font-bold text-foreground">
                Koleksi yang Diajukan
              </h2>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-accent-subtle text-primary dark:text-indigo-300 tabular-nums">
                {totalSelected} buku baru
              </span>
              <SyncStatusBadge
                isSyncing={isSyncing}
                lastSyncedAt={lastSyncedAt}
                onSync={() => {
                  void syncCartStock();
                }}
              />
            </div>
            <button
              type="button"
              onClick={clearCart}
              className="text-xs font-semibold text-muted hover:text-rose-600 dark:hover:text-rose-400 min-h-9 px-2 transition-colors cursor-pointer"
            >
              Kosongkan Keranjang
            </button>
          </div>

          <div className="space-y-3">
            {items.map(({ book }) => {
              const bookWithCategory = book as unknown as BookWithCategory;
              const categoryName =
                bookWithCategory.category?.name || 'Koleksi Perpustakaan';
              const isOutOfStock = book.available_stock <= 0;
              const isInactive = book.status !== 'active';
              const isBad = isOutOfStock || isInactive;

              return (
                <article
                  key={book.id}
                  className={`flex items-start sm:items-center gap-4 p-4 rounded-2xl border shadow-xs transition-colors ${
                    isBad
                      ? 'border-rose-300 dark:border-rose-900/60 bg-rose-50/20 dark:bg-rose-950/15'
                      : 'border-border bg-surface hover:border-primary/35 dark:hover:border-indigo-400/40'
                  }`}
                >
                  <Link
                    href={`/catalog/${book.id}`}
                    className="w-16 sm:w-20 aspect-2/3 rounded-xl overflow-hidden border border-border shrink-0 shadow-xs"
                  >
                    <BookCover
                      src={book.cover_url}
                      alt={book.title}
                      sizes="80px"
                      className="w-full h-full"
                      iconClassName="w-6 h-6"
                    />
                  </Link>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-surface-secondary text-muted">
                        {categoryName}
                      </span>
                      {isInactive ? (
                        <span className="text-xs font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 rounded-full">
                          Nonaktif
                        </span>
                      ) : isOutOfStock ? (
                        <span className="text-xs font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 rounded-full">
                          Stok Habis
                        </span>
                      ) : (
                        <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                          Tersedia {book.available_stock}
                        </span>
                      )}
                    </div>

                    <h3 className="font-bold text-sm sm:text-base text-foreground line-clamp-2 sm:truncate">
                      <Link
                        href={`/catalog/${book.id}`}
                        className="hover:text-primary dark:hover:text-indigo-300 transition-colors"
                      >
                        {book.title}
                      </Link>
                    </h3>

                    <p className="text-xs text-muted font-medium mt-0.5 truncate">
                      Karya <strong className="text-foreground">{book.author}</strong>
                      {book.published_year ? ` · ${book.published_year}` : ''}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs mt-2 text-muted">
                      <span className="font-mono">ISBN: {book.isbn}</span>
                      <span className="inline-flex items-center gap-1">
                        <ShieldAlert className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
                        <span>Nilai: {formatCurrency(book.price)}</span>
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem(book.id)}
                    className="min-w-11 min-h-11 sm:min-w-9 sm:min-h-9 inline-flex items-center justify-center text-muted hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl transition-colors cursor-pointer shrink-0"
                    title={`Hapus ${book.title} dari keranjang`}
                    aria-label={`Hapus ${book.title}`}
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </article>
              );
            })}
          </div>

          {remainingQuotaForMore > 0 && (
            <Link
              href="/catalog"
              className="group flex flex-col sm:flex-row items-center justify-between p-4 rounded-2xl border border-dashed border-border-strong hover:border-primary/50 bg-surface/60 hover:bg-surface-secondary/40 transition-colors gap-3"
            >
              <div className="flex items-center gap-3 text-left">
                <div className="w-10 h-10 rounded-xl bg-accent-subtle text-primary dark:text-indigo-300 flex items-center justify-center shrink-0">
                  <Plus className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-bold text-sm text-foreground">
                    Tambah Koleksi Lainnya
                  </p>
                  <p className="text-xs text-muted mt-0.5">
                    Tersisa kuota <strong>{remainingQuotaForMore} buku</strong> lagi dalam pengajuan ini.
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3.5 min-h-10 text-xs font-semibold text-primary dark:text-indigo-300 bg-accent-subtle rounded-xl shrink-0">
                <span>Buka Katalog</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </Link>
          )}
        </section>

        <aside aria-label="Ikhtisar peminjaman" className="lg:col-span-1">
          <div className="lg:sticky lg:top-20 rounded-2xl border border-border bg-surface shadow-xs p-5 space-y-5">
            <div className="flex items-center justify-between pb-4 border-b border-border">
              <h2 className="font-bold text-sm text-foreground flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-primary dark:text-indigo-300" aria-hidden="true" />
                <span>Ikhtisar Peminjaman</span>
              </h2>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-accent-subtle text-primary dark:text-indigo-300 tabular-nums">
                {totalSelected} Buku
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-muted">Akumulasi Kuota</span>
                <span
                  className={`tabular-nums ${
                    isOverQuota
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-foreground'
                  }`}
                >
                  {totalCommittedQuota} / {maxQuota} buku
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-surface-secondary overflow-hidden flex gap-0.5">
                {existingHeldBooks > 0 && (
                  <div
                    className="h-full bg-border-strong transition-all duration-300"
                    style={{
                      width: `${(Math.min(maxQuota, existingHeldBooks) / maxQuota) * 100}%`,
                    }}
                  />
                )}
                {totalSelected > 0 && (
                  <div
                    className={`h-full transition-all duration-300 ${
                      isOverQuota ? 'bg-rose-500' : 'bg-primary'
                    }`}
                    style={{
                      width: `${(Math.min(Math.max(0, maxQuota - existingHeldBooks), totalSelected) / maxQuota) * 100}%`,
                    }}
                  />
                )}
              </div>
            </div>

            <div className="space-y-3 pt-1 text-xs">
              <div className="flex items-center justify-between text-muted">
                <span>Durasi Peminjaman</span>
                <strong className="text-foreground font-semibold flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-primary dark:text-indigo-300" aria-hidden="true" />
                  {CIRCULATION_RULES.LOAN_DURATION_DAYS} Hari Kalender
                </strong>
              </div>
              <div className="flex items-center justify-between text-muted">
                <span>Batas Ambil Fisik</span>
                <strong className="text-foreground font-semibold flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
                  {CIRCULATION_RULES.PICKUP_WORKING_DAYS} Hari Kerja
                </strong>
              </div>
              <div className="flex items-start justify-between text-muted gap-2">
                <span>Lokasi Ambil</span>
                <strong className="text-foreground font-semibold text-right flex items-center gap-1 shrink-0">
                  <MapPin className="w-3.5 h-3.5 text-primary dark:text-indigo-300 shrink-0" aria-hidden="true" />
                  Loket Sirkulasi Lexora
                </strong>
              </div>
              <div className="pt-3 border-t border-border flex items-baseline justify-between">
                <div>
                  <span className="font-semibold text-foreground block">
                    Total Nilai Buku
                  </span>
                  <span className="text-muted">Acuan ganti rugi jika hilang/rusak</span>
                </div>
                <span className="font-bold text-sm text-foreground tabular-nums">
                  {formatCurrency(totalValue)}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-surface-secondary/70 border border-border text-xs text-muted space-y-2 leading-relaxed">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Tunjukkan <strong>QR Pickup Pass</strong> di loket fisik setelah disetujui pustakawan.
                </span>
              </div>
              <div className="flex items-start gap-2">
                <AlertCircle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Denda terlambat{' '}
                  <strong>{formatCurrency(CIRCULATION_RULES.DAILY_FINE_RATE)}/buku/hari</strong>.
                </span>
              </div>
            </div>

            <div>
              <button
                type="button"
                onClick={handleSubmitRequest}
                disabled={isLoading || hasInvalidItem || isOverQuota || isFullQuota}
                className="w-full min-h-11 py-2.5 px-4 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold shadow-xs transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Memproses...</span>
                  </>
                ) : (
                  <>
                    <span>Kirim Pengajuan</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </>
                )}
              </button>
              <SubmitHelperText
                hasInvalidItem={hasInvalidItem}
                isFullQuota={isFullQuota}
                isOverQuota={isOverQuota}
                maxQuota={maxQuota}
                remainingQuotaBeforeThis={remainingQuotaBeforeThis}
              />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
