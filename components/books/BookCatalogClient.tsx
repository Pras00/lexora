'use client';

import { useEffect, useMemo, useState } from 'react';
import { BookWithCategory, Category } from '@/types';
import { BookCard } from './BookCard';
import { SearchInput } from '@/components/shared/SearchInput';
import { CategoryFilterDropdown } from '@/components/shared/CategoryFilterDropdown';
import { Pagination } from '@/components/shared/Pagination';
import { EmptyState } from '@/components/shared/EmptyState';
import { BookOpen, X } from 'lucide-react';

interface BookCatalogClientProps {
  readonly initialBooks: BookWithCategory[];
  readonly categories: Category[];
  readonly initialQuery?: string;
  readonly initialCategory?: string;
  readonly initialOnlyAvailable?: boolean;
  readonly initialPage?: number;
}

const DEFAULT_PAGE_SIZE = 15;

export function BookCatalogClient({
  initialBooks,
  categories,
  initialQuery = '',
  initialCategory = 'all',
  initialOnlyAvailable = false,
  initialPage = 1,
}: Readonly<BookCatalogClientProps>) {
  // Resolve slug or UUID initialCategory safely
  const resolvedInitialCategory = useMemo(() => {
    if (!initialCategory || initialCategory === 'all') return 'all';
    const byId = categories.find((c) => c.id === initialCategory);
    if (byId) return byId.id;
    const bySlug = categories.find((c) => c.slug === initialCategory);
    if (bySlug) return bySlug.id;
    return 'all';
  }, [categories, initialCategory]);

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>(
    resolvedInitialCategory
  );
  const [onlyAvailable, setOnlyAvailable] = useState(initialOnlyAvailable);
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  // Sync filter state to URL without triggering full server re-fetch
  useEffect(() => {
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (selectedCategory !== 'all') {
      const cat = categories.find((c) => c.id === selectedCategory);
      params.set('cat', cat?.slug ?? selectedCategory);
    }
    if (onlyAvailable) params.set('avail', '1');
    if (currentPage > 1) params.set('page', String(currentPage));

    const queryStr = params.toString();
    const nextUrl = queryStr
      ? `${window.location.pathname}?${queryStr}`
      : window.location.pathname;
    window.history.replaceState(null, '', nextUrl);
  }, [searchQuery, selectedCategory, onlyAvailable, currentPage, categories]);

  // Precompute category counts once with Map
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: initialBooks.length };
    for (const cat of categories) {
      counts[cat.id] = 0;
    }
    for (const book of initialBooks) {
      if (book.category_id) {
        counts[book.category_id] = (counts[book.category_id] ?? 0) + 1;
      }
    }
    return counts;
  }, [initialBooks, categories]);

  const filteredBooks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return initialBooks.filter((book) => {
      if (selectedCategory !== 'all' && book.category_id !== selectedCategory) {
        return false;
      }
      if (onlyAvailable && book.available_stock <= 0) {
        return false;
      }
      if (query) {
        return (
          book.title.toLowerCase().includes(query) ||
          book.author.toLowerCase().includes(query) ||
          book.isbn.toLowerCase().includes(query) ||
          (book.category?.name?.toLowerCase().includes(query) ?? false) ||
          (book.description?.toLowerCase().includes(query) ?? false)
        );
      }
      return true;
    });
  }, [initialBooks, searchQuery, selectedCategory, onlyAvailable]);

  const totalPages = Math.max(1, Math.ceil(filteredBooks.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedBooks = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredBooks.slice(start, start + pageSize);
  }, [filteredBooks, safePage, pageSize]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'all' ||
    onlyAvailable;

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setOnlyAvailable(false);
    setCurrentPage(1);
  };

  return (
    <div className="space-y-5">
      {/* Search & Filter Bar */}
      <div className="p-4 rounded-2xl border border-border bg-surface shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center gap-3">
          <div className="flex-1 min-w-0">
            <SearchInput
              value={searchQuery}
              onChange={(val) => {
                setSearchQuery(val);
                setCurrentPage(1);
              }}
              placeholder="Cari judul, pengarang, atau ISBN..."
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <CategoryFilterDropdown
              categories={categories}
              selectedCategory={selectedCategory}
              onSelectCategory={(catId) => {
                setSelectedCategory(catId);
                setCurrentPage(1);
              }}
              categoryCounts={categoryCounts}
            />

            <button
              type="button"
              onClick={() => {
                setOnlyAvailable((prev) => !prev);
                setCurrentPage(1);
              }}
              aria-pressed={onlyAvailable}
              className={`inline-flex items-center gap-2 px-3.5 min-h-11 sm:min-h-10 text-xs font-semibold rounded-xl border transition-colors cursor-pointer whitespace-nowrap ${
                onlyAvailable
                  ? 'bg-accent-subtle border-primary/40 text-primary dark:text-indigo-300'
                  : 'bg-surface border-border text-muted hover:text-foreground hover:bg-surface-secondary/70'
              }`}
            >
              <span
                aria-hidden="true"
                className={`w-2 h-2 rounded-full ${
                  onlyAvailable ? 'bg-primary dark:bg-indigo-300' : 'bg-border-strong'
                }`}
              />
              <span>Stok Tersedia</span>
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1 px-3 min-h-11 sm:min-h-10 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl transition-colors cursor-pointer"
                title="Hapus semua filter"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Info Jumlah Hasil */}
      <div className="flex items-center justify-between text-xs text-muted px-1">
        <h2 className="sr-only">Daftar Koleksi Buku</h2>
        <p>
          Ditemukan{' '}
          <strong className="text-foreground font-semibold tabular-nums">
            {filteredBooks.length}
          </strong>{' '}
          buku{hasActiveFilters ? ` dari total ${initialBooks.length} koleksi` : ' dalam katalog'}
        </p>
      </div>

      {/* Grid Koleksi Buku */}
      {paginatedBooks.length > 0 ? (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {paginatedBooks.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>

          <div className="rounded-2xl border border-border overflow-hidden bg-surface">
            <Pagination
              currentPage={safePage}
              totalPages={totalPages}
              totalItems={filteredBooks.length}
              pageSize={pageSize}
              onPageChange={(page) => {
                setCurrentPage(page);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onPageSizeChange={setPageSize}
              pageSizeOptions={[15, 30, 60]}
              className="border-t-0"
            />
          </div>
        </div>
      ) : (
        <EmptyState
          icon={BookOpen}
          title="Tidak Ada Buku Ditemukan"
          description="Coba ubah kata kunci pencarian Anda atau pilih kategori lain."
          action={
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-4 min-h-11 sm:min-h-10 text-xs font-semibold rounded-xl bg-primary text-white hover:bg-primary-hover shadow-xs transition-colors cursor-pointer"
            >
              Reset Filter
            </button>
          }
        />
      )}
    </div>
  );
}
