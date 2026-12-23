'use client';

import { useState, useMemo, type SyntheticEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, Trash2, Tag, BookOpen, Edit3, FolderOpen } from 'lucide-react';
import type { Category } from '@/types';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { SearchInput } from '@/components/shared/SearchInput';
import { Pagination } from '@/components/shared/Pagination';
import { DataTableCard, DataTableHeader } from '@/components/shared/DataTable';
import { AlertBanner } from '@/components/shared/AlertBanner';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import {
  createCategory,
  updateCategory,
  deleteCategory,
} from '@/app/actions/categories';

type CategoryWithCount = Category & { booksCount: number };

interface AdminCategoriesClientProps {
  readonly categories: CategoryWithCount[];
}

function getCategorySubmitLabel(
  isEditing: boolean,
  isLoading: boolean
): string {
  if (isEditing) {
    return isLoading ? 'Menyimpan Perubahan...' : 'Perbarui Kategori';
  }
  return isLoading ? 'Menambahkan...' : 'Simpan Kategori';
}

export function AdminCategoriesClient({
  categories,
}: Readonly<AdminCategoriesClientProps>) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [editingCategory, setEditingCategory] =
    useState<CategoryWithCount | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CategoryWithCount | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [msg, setMsg] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const filteredCategories = useMemo(() => {
    if (!searchQuery.trim()) return categories;
    const q = searchQuery.toLowerCase().trim();
    return categories.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.slug.toLowerCase().includes(q) ||
        Boolean(c.description?.toLowerCase().includes(q))
    );
  }, [categories, searchQuery]);

  const totalPages = Math.ceil(filteredCategories.length / pageSize) || 1;
  const activePage = Math.min(currentPage, totalPages);
  const paginatedCategories = useMemo(() => {
    const start = (activePage - 1) * pageSize;
    return filteredCategories.slice(start, start + pageSize);
  }, [filteredCategories, activePage, pageSize]);

  const handleStartEdit = (cat: CategoryWithCount) => {
    setEditingCategory(cat);
    setName(cat.name);
    setDescription(cat.description || '');
    setMsg(null);
  };

  const handleCancelEdit = () => {
    setEditingCategory(null);
    setName('');
    setDescription('');
    setMsg(null);
  };

  const handleSubmit = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsLoading(true);
    setMsg(null);

    try {
      if (editingCategory) {
        const res = await updateCategory(editingCategory.id, name, description);
        if (!res.success) {
          setMsg({
            type: 'error',
            text: res.error || 'Gagal memperbarui kategori.',
          });
          return;
        }
        setMsg({
          type: 'success',
          text: `Kategori "${name}" berhasil diperbarui.`,
        });
        handleCancelEdit();
      } else {
        const res = await createCategory(name, description);
        if (!res.success) {
          setMsg({
            type: 'error',
            text: res.error || 'Gagal menambahkan kategori.',
          });
          return;
        }
        setMsg({
          type: 'success',
          text: `Kategori "${name}" berhasil ditambahkan.`,
        });
        setName('');
        setDescription('');
      }

      router.refresh();
    } catch {
      setMsg({ type: 'error', text: 'Terjadi kesalahan sistem.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setMsg(null);

    try {
      const res = await deleteCategory(deleteTarget.id);
      if (!res.success) {
        setMsg({
          type: 'error',
          text: res.error || 'Gagal menghapus kategori.',
        });
        return;
      }

      if (editingCategory?.id === deleteTarget.id) {
        handleCancelEdit();
      }
      setMsg({
        type: 'success',
        text: `Kategori "${deleteTarget.name}" berhasil dihapus.`,
      });
      setDeleteTarget(null);
      router.refresh();
    } catch {
      setMsg({
        type: 'error',
        text: 'Kategori ini sedang memiliki buku terkait.',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const submitLabel = getCategorySubmitLabel(Boolean(editingCategory), isLoading);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manajemen Kategori Buku"
        description="Kelola kelompok klasifikasi koleksi literatur fisik perpustakaan."
      />

      {msg && <AlertBanner type={msg.type} message={msg.text} />}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="p-5 sm:p-6 rounded-2xl border border-border bg-surface shadow-xs space-y-4 lg:sticky lg:top-20"
        >
          <div className="flex items-center justify-between pb-3 border-b border-border">
            <div className="flex items-center gap-2">
              {editingCategory ? (
                <Edit3 className="w-4 h-4 text-primary" aria-hidden="true" />
              ) : (
                <Plus className="w-4 h-4 text-primary" aria-hidden="true" />
              )}
              <h3 className="text-sm font-semibold text-foreground">
                {editingCategory ? 'Ubah Kategori' : 'Tambah Kategori Baru'}
              </h3>
            </div>
            {editingCategory && (
              <button
                type="button"
                onClick={handleCancelEdit}
                className="text-xs text-muted hover:text-foreground font-medium transition-colors cursor-pointer"
              >
                Batal
              </button>
            )}
          </div>

          <div>
            <label
              htmlFor="category-name"
              className="block text-xs font-medium text-foreground mb-1.5"
            >
              Nama Kategori <span className="text-rose-500">*</span>
            </label>
            <input
              id="category-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Sejarah & Biografi"
              className="w-full h-11 px-3.5 text-base sm:text-sm rounded-xl border border-border bg-surface text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary shadow-2xs transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="category-description"
              className="block text-xs font-medium text-foreground mb-1.5"
            >
              Deskripsi Singkat (Opsional)
            </label>
            <textarea
              id="category-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan cakupan topik buku dalam kategori ini..."
              className="w-full px-3.5 py-2.5 text-base sm:text-sm rounded-xl border border-border bg-surface text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary shadow-2xs transition-colors resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading || !name.trim()}
            className="w-full h-11 px-4 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold transition-all shadow-xs active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            {submitLabel}
          </button>
        </form>

        <div className="lg:col-span-2 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-xs text-muted tabular-nums">
              <strong className="font-semibold text-foreground">
                {filteredCategories.length}
              </strong>{' '}
              dari {categories.length} kategori
            </span>

            <div className="w-full sm:w-64">
              <SearchInput
                value={searchQuery}
                onChange={(val) => {
                  setSearchQuery(val);
                  setCurrentPage(1);
                }}
                placeholder="Cari nama atau slug..."
              />
            </div>
          </div>

          {filteredCategories.length > 0 ? (
            <DataTableCard
              footer={
                <Pagination
                  currentPage={activePage}
                  totalPages={totalPages}
                  totalItems={filteredCategories.length}
                  pageSize={pageSize}
                  onPageChange={setCurrentPage}
                  onPageSizeChange={setPageSize}
                />
              }
            >
              <table className="w-full text-sm">
                <DataTableHeader>
                  <tr>
                    <th className="px-5 py-3 text-left">Kategori</th>
                    <th className="px-5 py-3 text-left">Deskripsi</th>
                    <th className="px-5 py-3 text-right whitespace-nowrap">Koleksi</th>
                    <th className="px-5 py-3 text-right">Aksi</th>
                  </tr>
                </DataTableHeader>
                <tbody className="divide-y divide-border/70 text-foreground">
                  {paginatedCategories.map((c) => {
                    const isEditing = editingCategory?.id === c.id;

                    return (
                      <tr
                        key={c.id}
                        className={`hover:bg-surface-secondary/45 transition-colors ${
                          isEditing ? 'bg-accent-subtle/40' : ''
                        }`}
                      >
                        <td className="px-5 py-3.5 min-w-48">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-accent-subtle text-primary dark:text-accent flex items-center justify-center shrink-0">
                              <Tag className="w-4 h-4" aria-hidden="true" />
                            </div>
                            <div className="min-w-0">
                              <span className="font-semibold text-foreground text-xs block truncate">
                                {c.name}
                              </span>
                              <span className="text-xs text-muted block mt-0.5 truncate">
                                /{c.slug}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-3.5 text-xs text-muted max-w-xs leading-relaxed">
                          <span className="line-clamp-2">
                            {c.description || '-'}
                          </span>
                        </td>

                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          <Link
                            href={`/admin/books?category=${c.id}`}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-surface-secondary text-foreground hover:bg-accent-subtle hover:text-primary dark:hover:text-accent transition-colors tabular-nums"
                            title={`Lihat buku dalam kategori ${c.name}`}
                          >
                            <BookOpen className="w-3 h-3 shrink-0" aria-hidden="true" />
                            <span>{c.booksCount} buku</span>
                          </Link>
                        </td>

                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleStartEdit(c)}
                              className={`w-9 h-9 inline-flex items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                                isEditing
                                  ? 'border-primary bg-accent-subtle text-primary dark:text-accent'
                                  : 'border-border bg-surface hover:bg-surface-secondary text-muted hover:text-foreground'
                              }`}
                              aria-label={`Ubah kategori ${c.name}`}
                              title="Ubah Data Kategori"
                            >
                              <Edit3 className="w-4 h-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(c)}
                              className="w-9 h-9 inline-flex items-center justify-center rounded-xl border border-transparent hover:border-rose-200 dark:hover:border-rose-900/50 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-muted hover:text-rose-600 transition-colors cursor-pointer"
                              aria-label={`Hapus kategori ${c.name}`}
                              title="Hapus Kategori"
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </DataTableCard>
          ) : (
            <EmptyState
              icon={FolderOpen}
              title="Tidak Ada Kategori Ditemukan"
              description={
                searchQuery
                  ? `Tidak ada kategori yang cocok dengan pencarian "${searchQuery}".`
                  : 'Belum ada data kelompok kategori literatur yang terdaftar.'
              }
              action={
                searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-surface-secondary hover:bg-surface-secondary/80 text-foreground border border-border transition-all cursor-pointer"
                  >
                    <span>Hapus Kata Kunci Pencarian</span>
                  </button>
                ) : undefined
              }
            />
          )}
        </div>
      </div>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Hapus Kategori"
        message={
          deleteTarget
            ? `Apakah Anda yakin ingin menghapus kategori "${deleteTarget.name}"?`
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
