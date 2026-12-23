'use client';

import { useState, useMemo, type SyntheticEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Trash2, Tag, BookOpen, Edit3, FolderOpen } from 'lucide-react';
import type { Category } from '@/types';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { SearchInput } from '@/components/shared/SearchInput';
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
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl border border-border bg-surface shadow-xs">
            <span className="text-xs text-muted">
              Menampilkan{' '}
              <strong className="font-semibold text-foreground">
                {filteredCategories.length}
              </strong>{' '}
              dari {categories.length} kategori
            </span>

            <div className="w-full sm:w-64">
              <SearchInput
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Cari nama atau slug..."
              />
            </div>
          </div>

          {filteredCategories.length > 0 ? (
            <div className="rounded-2xl border border-border bg-surface overflow-hidden shadow-xs">
              <div className="overflow-x-auto overflow-y-auto max-h-128">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 z-10 bg-surface-secondary border-b border-border text-muted font-semibold text-xs shadow-2xs">
                    <tr>
                      <th className="px-5 py-3.5 bg-surface-secondary">
                        Kategori & Slug
                      </th>
                      <th className="px-5 py-3.5 bg-surface-secondary">
                        Deskripsi
                      </th>
                      <th className="px-5 py-3.5 text-center bg-surface-secondary">
                        Jumlah Koleksi
                      </th>
                      <th className="px-5 py-3.5 text-right bg-surface-secondary">
                        Aksi
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60 text-foreground">
                    {filteredCategories.map((c) => {
                      const isEditing = editingCategory?.id === c.id;

                      return (
                        <tr
                          key={c.id}
                          className={`hover:bg-surface-secondary/40 transition-colors ${
                            isEditing ? 'bg-primary/5' : ''
                          }`}
                        >
                          <td className="px-5 py-3.5 min-w-48">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                                <Tag className="w-4 h-4" aria-hidden="true" />
                              </div>
                              <div className="min-w-0">
                                <span className="font-semibold text-foreground text-xs block truncate">
                                  {c.name}
                                </span>
                                <span className="lib-index-label text-xs text-muted block mt-0.5">
                                  /{c.slug}
                                </span>
                              </div>
                            </div>
                          </td>

                          <td className="px-5 py-3.5 text-muted max-w-xs leading-relaxed">
                            <span className="line-clamp-2">
                              {c.description || '-'}
                            </span>
                          </td>

                          <td className="px-5 py-3.5 text-center whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-surface-secondary text-muted border border-border">
                              <BookOpen
                                className="w-3 h-3 text-muted shrink-0"
                                aria-hidden="true"
                              />
                              <span>
                                <strong className="font-semibold text-foreground">
                                  {c.booksCount}
                                </strong>{' '}
                                koleksi
                              </span>
                            </div>
                          </td>

                          <td className="px-5 py-3.5 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleStartEdit(c)}
                                className={`p-2 rounded-lg border transition-colors cursor-pointer shadow-2xs ${
                                  isEditing
                                    ? 'border-primary bg-primary/15 text-primary'
                                    : 'border-border bg-surface hover:bg-surface-secondary text-muted hover:text-foreground'
                                }`}
                                aria-label={`Ubah kategori ${c.name}`}
                                title="Ubah Data Kategori"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(c)}
                                className="p-2 rounded-lg border border-transparent hover:border-rose-200 dark:hover:border-rose-900/50 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-muted hover:text-rose-600 transition-colors cursor-pointer"
                                aria-label={`Hapus kategori ${c.name}`}
                                title="Hapus Kategori"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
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
