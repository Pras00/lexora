'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { BookOpen, Edit3, Plus, Trash2 } from 'lucide-react';
import type { BookWithCategory, Category } from '@/types';
import { PageHeader } from '@/components/shared/PageHeader';
import { SearchInput } from '@/components/shared/SearchInput';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { EmptyState } from '@/components/shared/EmptyState';
import { Pagination } from '@/components/shared/Pagination';
import { CategoryFilterDropdown } from '@/components/shared/CategoryFilterDropdown';
import { DataTableCard, DataTableHeader } from '@/components/shared/DataTable';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { AlertBanner } from '@/components/shared/AlertBanner';
import { formatCurrency } from '@/lib/utils';
import { deleteBook } from '@/app/actions/books';

interface AdminBooksClientProps {
  readonly initialBooks: BookWithCategory[];
  readonly categories: Category[];
}

export function AdminBooksClient({
  initialBooks,
  categories,
}: Readonly<AdminBooksClientProps>) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') || 'all';
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState(
    categories.some((c) => c.id === initialCategory) ? initialCategory : 'all'
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    title: string;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const handleSearchChange = (val: string) => {
    setSearch(val);
    setCurrentPage(1);
  };

  const handleCategoryChange = (cat: string) => {
    setSelectedCat(cat);
    setCurrentPage(1);
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: initialBooks.length };
    for (const book of initialBooks) {
      if (book.category_id) {
        counts[book.category_id] = (counts[book.category_id] || 0) + 1;
      }
    }
    return counts;
  }, [initialBooks]);

  const filteredBooks = useMemo(() => {
    const q = search.toLowerCase().trim();
    return initialBooks.filter((b) => {
      if (selectedCat !== 'all' && b.category_id !== selectedCat) return false;
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        Boolean(b.isbn?.toLowerCase().includes(q))
      );
    });
  }, [initialBooks, search, selectedCat]);

  const totalPages = Math.ceil(filteredBooks.length / pageSize) || 1;
  const activePage = Math.min(currentPage, totalPages);

  const paginatedBooks = useMemo(() => {
    const start = (activePage - 1) * pageSize;
    return filteredBooks.slice(start, start + pageSize);
  }, [filteredBooks, activePage, pageSize]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setFeedback(null);

    try {
      const res = await deleteBook(deleteTarget.id);
      if (!res.success) {
        setFeedback({
          type: 'error',
          text: res.error || 'Gagal menghapus buku.',
        });
        return;
      }
      setFeedback({
        type: 'success',
        text: `Buku "${deleteTarget.title}" berhasil dihapus.`,
      });
      setDeleteTarget(null);
      router.refresh();
    } catch {
      setFeedback({
        type: 'error',
        text: 'Buku mungkin sedang terkait riwayat peminjaman.',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Katalog Buku"
        description="Kelola inventori, stok fisik, harga ganti rugi, dan status buku di katalog."
        action={
          <Link
            href="/admin/books/new"
            className="inline-flex items-center gap-1.5 min-h-10 px-4 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-semibold transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Tambah Buku</span>
          </Link>
        }
      />

      {feedback && <AlertBanner type={feedback.type} message={feedback.text} />}

      {/* Toolbar tanpa nested border box */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="w-full sm:w-80">
          <SearchInput
            value={search}
            onChange={handleSearchChange}
            placeholder="Cari judul, ISBN, atau penulis..."
          />
        </div>

        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 w-full sm:w-auto">
          <span className="text-xs text-muted tabular-nums">
            <strong className="text-foreground font-semibold">
              {filteredBooks.length}
            </strong>{' '}
            dari {initialBooks.length} buku
          </span>

          {(search || selectedCat !== 'all') && (
            <button
              type="button"
              onClick={() => {
                handleSearchChange('');
                handleCategoryChange('all');
              }}
              className="text-xs text-primary dark:text-accent hover:underline font-medium cursor-pointer"
            >
              Reset
            </button>
          )}

          <CategoryFilterDropdown
            categories={categories}
            selectedCategory={selectedCat}
            onSelectCategory={handleCategoryChange}
            categoryCounts={categoryCounts}
          />
        </div>
      </div>

      {filteredBooks.length > 0 ? (
        <DataTableCard
          footer={
            <Pagination
              currentPage={activePage}
              totalPages={totalPages}
              totalItems={filteredBooks.length}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
              onPageSizeChange={setPageSize}
            />
          }
        >
          <table className="w-full text-sm">
            <DataTableHeader>
              <tr>
                <th className="px-3.5 xl:px-4 py-3 text-left">Koleksi Buku</th>
                <th className="px-3.5 xl:px-4 py-3 text-left">Kategori</th>
                <th className="px-3.5 xl:px-4 py-3 text-left">ISBN</th>
                <th className="px-3.5 xl:px-4 py-3 text-right whitespace-nowrap">Nilai</th>
                <th className="px-3.5 xl:px-4 py-3 text-right whitespace-nowrap">Stok</th>
                <th className="px-3.5 xl:px-4 py-3 text-left">Status</th>
                <th className="px-3.5 xl:px-4 py-3 text-right">Aksi</th>
              </tr>
            </DataTableHeader>
            <tbody className="divide-y divide-border/70 text-foreground">
              {paginatedBooks.map((book) => (
                <tr
                  key={book.id}
                  className="hover:bg-surface-secondary/45 transition-colors"
                >
                  <td className="px-3.5 xl:px-4 py-3.5 min-w-52 max-w-64 xl:max-w-72">
                    <div className="flex items-center gap-3">
                      <div className="relative w-9 h-13 rounded-lg overflow-hidden bg-surface-secondary border border-border/80 shrink-0 shadow-2xs">
                        {book.cover_url ? (
                          <Image
                            src={book.cover_url}
                            alt={book.title}
                            fill
                            sizes="36px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex items-center justify-center h-full text-muted">
                            <BookOpen className="w-4 h-4 opacity-50" aria-hidden="true" />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0">
                        <h3 className="font-semibold text-xs xl:text-sm text-foreground line-clamp-1 leading-snug">
                          {book.title}
                        </h3>
                        <p className="text-xs text-muted mt-0.5 truncate">
                          {book.author}
                          {book.published_year ? ` · ${book.published_year}` : ''}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-3.5 xl:px-4 py-3.5 whitespace-nowrap">
                    <span className="inline-block px-2 py-0.5 rounded-full text-xs font-medium bg-surface-secondary text-foreground/80">
                      {book.category?.name || 'Umum'}
                    </span>
                  </td>

                  <td className="px-3.5 xl:px-4 py-3.5 whitespace-nowrap text-xs text-muted tabular-nums">
                    {book.isbn || '-'}
                  </td>

                  <td className="px-3.5 xl:px-4 py-3.5 whitespace-nowrap text-right text-xs font-medium text-foreground tabular-nums">
                    {formatCurrency(book.price)}
                  </td>

                  <td className="px-3.5 xl:px-4 py-3.5 whitespace-nowrap text-right">
                    {book.available_stock > 0 ? (
                      <span className="inline-flex items-center gap-1 text-xs tabular-nums">
                        <strong className="font-semibold text-emerald-700 dark:text-emerald-300">
                          {book.available_stock}
                        </strong>
                        <span className="text-muted">/ {book.total_stock}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 tabular-nums">
                        0 / {book.total_stock}
                      </span>
                    )}
                  </td>

                  <td className="px-3.5 xl:px-4 py-3.5 whitespace-nowrap">
                    <StatusBadge status={book.status} />
                  </td>

                  <td className="px-3.5 xl:px-4 py-3.5 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/admin/books/${book.id}/edit`}
                        aria-label={`Ubah buku ${book.title}`}
                        title="Ubah Data Buku"
                        className="w-8 h-8 xl:w-9 xl:h-9 inline-flex items-center justify-center rounded-xl border border-border bg-surface hover:bg-surface-secondary text-muted hover:text-foreground transition-colors"
                      >
                        <Edit3 className="w-3.5 h-3.5 xl:w-4 xl:h-4" aria-hidden="true" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget({ id: book.id, title: book.title })}
                        aria-label={`Hapus buku ${book.title}`}
                        title="Hapus Buku"
                        className="w-8 h-8 xl:w-9 xl:h-9 inline-flex items-center justify-center rounded-xl border border-transparent hover:border-rose-200 dark:hover:border-rose-900/50 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-muted hover:text-rose-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5 xl:w-4 xl:h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </DataTableCard>
      ) : (
        <EmptyState
          icon={BookOpen}
          title="Tidak ada buku ditemukan"
          description={
            search || selectedCat !== 'all'
              ? 'Tidak ada koleksi yang cocok dengan filter atau kata kunci pencarian.'
              : 'Belum ada koleksi buku yang terdaftar.'
          }
        />
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Hapus Koleksi Buku"
        message={
          deleteTarget
            ? `Apakah Anda yakin ingin menghapus buku "${deleteTarget.title}" dari katalog?`
            : ''
        }
        confirmText="Ya, Hapus"
        cancelText="Batal"
        isDestructive
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
