'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Plus, Check } from 'lucide-react';
import { BookWithCategory } from '@/types';
import { useCartStore } from '@/stores/cart.store';
import { useMounted } from '@/lib/hooks/use-mounted';
import { BookCover } from '@/components/shared/BookCover';

interface BookCardProps {
  readonly book: BookWithCategory;
}

function getBookCardActionClass(isAdded: boolean, isOutOfStock: boolean): string {
  if (isAdded) return 'bg-emerald-600 text-white cursor-default';
  if (isOutOfStock) {
    return 'bg-surface-secondary text-muted opacity-60 cursor-not-allowed';
  }
  return 'bg-primary hover:bg-primary-hover text-white shadow-xs active:scale-95';
}

export function BookCard({ book }: Readonly<BookCardProps>) {
  const addItem = useCartStore((state) => state.addItem);
  const inCart = useCartStore((state) =>
    state.items.some((item) => item.book.id === book.id)
  );
  const mounted = useMounted();
  const isAdded = mounted && inCart;
  const isOutOfStock = book.available_stock <= 0;
  const [cartFeedback, setCartFeedback] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleAddToCart = () => {
    if (isOutOfStock || isAdded) return;
    const res = addItem(book);
    if (!res.success && res.message) {
      setCartFeedback(res.message);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCartFeedback(null), 3500);
    }
  };

  return (
    <article className="group flex flex-col rounded-2xl border border-border bg-surface overflow-hidden transition-all duration-200 hover:shadow-md hover:border-primary/40 dark:hover:border-indigo-400/50">
      {/* Cover Buku Portrait 2:3 */}
      <Link
        href={`/catalog/${book.id}`}
        className="relative block aspect-2/3 w-full bg-surface-secondary overflow-hidden"
      >
        <BookCover
          src={book.cover_url}
          alt={book.title}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
          className="w-full h-full"
          imageClassName="group-hover:scale-[1.03] transition-transform duration-300"
          iconClassName="w-10 h-10"
        />

        {book.category?.name && (
          <span className="absolute top-2.5 left-2.5 max-w-[calc(100%-1.25rem)] truncate px-2.5 py-0.5 text-xs font-semibold rounded-full bg-black/70 text-white backdrop-blur-sm">
            {book.category.name}
          </span>
        )}
      </Link>

      {/* Konten Buku */}
      <div className="flex-1 flex flex-col p-3.5 justify-between">
        <div>
          <h3 className="font-bold text-sm text-foreground line-clamp-2 leading-snug group-hover:text-primary dark:group-hover:text-indigo-300 transition-colors">
            <Link href={`/catalog/${book.id}`} title={book.title}>
              {book.title}
            </Link>
          </h3>
          <p className="text-xs font-medium text-muted mt-1 truncate">
            {book.author}
            {book.published_year ? ` · ${book.published_year}` : ''}
          </p>
        </div>

        {/* Info Stok & Action */}
        <div className="mt-3 pt-3 border-t border-border flex flex-wrap items-center justify-between gap-2">
          <span
            className={`text-xs font-semibold px-2 py-0.5 rounded-full whitespace-nowrap ${
              isOutOfStock
                ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
            }`}
          >
            {isOutOfStock ? 'Habis' : `Stok: ${book.available_stock}`}
          </span>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isOutOfStock || isAdded}
            className={`inline-flex items-center justify-center gap-1 px-3 min-h-10 sm:min-h-8 text-xs font-semibold rounded-xl transition-colors cursor-pointer shrink-0 ${getBookCardActionClass(isAdded, isOutOfStock)}`}
          >
            {isAdded ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Dipilih</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Pinjam</span>
              </>
            )}
          </button>
        </div>

        {cartFeedback && (
          <p
            role="alert"
            className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400 leading-snug"
          >
            {cartFeedback}
          </p>
        )}
      </div>
    </article>
  );
}
