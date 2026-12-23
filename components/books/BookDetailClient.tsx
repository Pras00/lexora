'use client';

import { useState } from 'react';
import Link from 'next/link';
import { BookWithCategory } from '@/types';
import { useCartStore } from '@/stores/cart.store';
import { useMounted } from '@/lib/hooks/use-mounted';
import { formatCurrency } from '@/lib/utils';
import { CIRCULATION_RULES } from '@/lib/constants/circulation';
import { BookCover } from '@/components/shared/BookCover';
import {
  Check,
  Plus,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Building,
  Barcode,
  ShieldAlert,
  Clock,
} from 'lucide-react';

interface BookDetailClientProps {
  readonly book: BookWithCategory;
}

export function BookDetailClient({ book }: Readonly<BookDetailClientProps>) {
  const addItem = useCartStore((state) => state.addItem);
  const inCart = useCartStore((state) =>
    state.items.some((item) => item.book.id === book.id)
  );
  const mounted = useMounted();
  const [cartError, setCartError] = useState<string | null>(null);
  const isAdded = mounted && inCart;
  const isOutOfStock = book.available_stock <= 0;

  const handleAdd = () => {
    setCartError(null);
    const res = addItem(book);
    if (!res.success && res.message) {
      setCartError(res.message);
    }
  };

  return (
    <div className="space-y-6">
      <Link
        href="/catalog"
        className="inline-flex items-center gap-1.5 min-h-10 text-sm font-medium text-muted hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Kembali ke Katalog</span>
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-10 p-5 sm:p-6 lg:p-8 rounded-2xl border border-border bg-surface shadow-xs">
        {/* Cover Image Portrait 2:3 */}
        <div className="md:col-span-5 lg:col-span-4 flex justify-center md:justify-start">
          <div className="w-full max-w-68 md:max-w-none aspect-2/3 rounded-2xl overflow-hidden border border-border shadow-sm bg-surface-secondary">
            <BookCover
              src={book.cover_url}
              alt={book.title}
              sizes="(max-width: 768px) 272px, 340px"
              priority
              className="w-full h-full"
              iconClassName="w-16 h-16"
            />
          </div>
        </div>

        {/* Info Detail */}
        <div className="md:col-span-7 lg:col-span-8 flex flex-col justify-between gap-6">
          <div>
            {book.category?.name && (
              <Link
                href={`/catalog?cat=${encodeURIComponent(book.category.slug || book.category_id)}`}
                className="inline-flex items-center px-3 py-1 rounded-full bg-accent-subtle text-primary dark:text-indigo-300 text-xs font-semibold mb-3 hover:opacity-85 transition-opacity"
              >
                {book.category.name}
              </Link>
            )}

            <h1 className="text-2xl lg:text-3xl font-bold text-foreground tracking-tight leading-tight">
              {book.title}
            </h1>

            <p className="text-sm font-medium text-muted mt-2">
              Karya <strong className="text-foreground">{book.author}</strong>
            </p>

            {/* Metadata Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-6 p-4 rounded-xl bg-surface-secondary/70 border border-border text-xs">
              <div className="flex items-start gap-2.5 min-w-0">
                <Barcode className="w-4 h-4 text-primary dark:text-indigo-300 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-muted">ISBN</p>
                  <p className="font-semibold text-foreground whitespace-nowrap tabular-nums">
                    {book.isbn}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 min-w-0">
                <Building className="w-4 h-4 text-primary dark:text-indigo-300 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-muted">Penerbit</p>
                  <p className="font-semibold text-foreground truncate">
                    {book.publisher || '-'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 min-w-0">
                <Calendar className="w-4 h-4 text-primary dark:text-indigo-300 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-muted">Tahun Terbit</p>
                  <p className="font-semibold text-foreground tabular-nums">
                    {book.published_year || '-'}
                  </p>
                </div>
              </div>
            </div>

            {/* Sinopsis */}
            <section aria-labelledby="book-description-heading">
              <h2
                id="book-description-heading"
                className="text-sm font-bold text-foreground mb-2"
              >
                Deskripsi Buku
              </h2>
              <p className="text-sm text-muted leading-relaxed">
                {book.description || 'Tidak ada deskripsi detail untuk buku ini.'}
              </p>
            </section>
          </div>

          {/* Action Bar Bawah */}
          <div className="pt-6 border-t border-border space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <span
                  className={`inline-flex items-center whitespace-nowrap text-xs font-semibold px-3 py-1 rounded-full ${
                    isOutOfStock
                      ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                      : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                  }`}
                >
                  {isOutOfStock
                    ? 'Stok Fisik Habis'
                    : `Tersedia: ${book.available_stock} dari ${book.total_stock} buku`}
                </span>
                <p className="text-xs text-muted flex items-start gap-1.5">
                  <Clock className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Durasi pinjam {CIRCULATION_RULES.LOAN_DURATION_DAYS} hari · Maks.{' '}
                    {CIRCULATION_RULES.MAX_ACTIVE_BOOKS} buku · Denda terlambat{' '}
                    {formatCurrency(CIRCULATION_RULES.DAILY_FINE_RATE)}/hari.
                  </span>
                </p>
                <p className="text-xs text-muted flex items-start gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Estimasi nilai buku: {formatCurrency(book.price)} (acuan ganti rugi jika rusak/hilang).
                  </span>
                </p>
              </div>

              <div className="flex flex-col sm:items-end gap-2 shrink-0">
                {isAdded ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center justify-center gap-1.5 px-4 min-h-11 rounded-xl text-sm font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/50">
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>Di Keranjang</span>
                    </span>
                    <Link
                      href="/requests/new"
                      className="inline-flex items-center justify-center gap-1.5 px-4 min-h-11 rounded-xl text-sm font-semibold bg-primary text-white hover:bg-primary-hover shadow-xs transition-colors"
                    >
                      <span>Lihat Keranjang</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleAdd}
                    disabled={isOutOfStock}
                    className={`inline-flex items-center justify-center gap-2 px-6 min-h-11 rounded-xl text-sm font-semibold transition-colors ${
                      isOutOfStock
                        ? 'bg-surface-secondary text-muted opacity-60 cursor-not-allowed'
                        : 'bg-primary hover:bg-primary-hover text-white shadow-xs cursor-pointer'
                    }`}
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>Tambah ke Keranjang</span>
                  </button>
                )}

                {cartError && (
                  <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                    {cartError}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
