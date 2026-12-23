'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { bookSchema, type BookInput } from '@/lib/validations/book.schema';
import type { Category, Book } from '@/types';
import { createBook, updateBook } from '@/app/actions/books';
import { AlertBanner } from '@/components/shared/AlertBanner';

interface BookFormProps {
  readonly categories: Category[];
  readonly initialData?: Book | null;
  readonly isEditing?: boolean;
}

function getBookSubmitLabel(isLoading: boolean, isEditing: boolean): string {
  if (isLoading) return 'Menyimpan...';
  return isEditing ? 'Simpan Perubahan' : 'Tambahkan Buku';
}

export function BookForm({
  categories,
  initialData,
  isEditing = false,
}: Readonly<BookFormProps>) {
  const router = useRouter();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<BookInput>({
    resolver: zodResolver(bookSchema),
    defaultValues: initialData
      ? {
          title: initialData.title,
          author: initialData.author,
          isbn: initialData.isbn,
          categoryId: initialData.category_id,
          publisher: initialData.publisher || '',
          publishedYear: initialData.published_year || undefined,
          description: initialData.description || '',
          coverUrl: initialData.cover_url || '',
          price: initialData.price,
          totalStock: initialData.total_stock,
          status: initialData.status,
        }
      : {
          price: 150000,
          totalStock: 3,
          status: 'active',
        },
  });

  const watchedCoverUrl = useWatch({ control, name: 'coverUrl' }) || '';
  const watchedTitle = useWatch({ control, name: 'title' }) || '';
  const trimmedCover = watchedCoverUrl.trim();
  const canPreviewCover =
    trimmedCover.startsWith('/covers/') ||
    trimmedCover.startsWith('/landing/') ||
    trimmedCover.startsWith('https://images.unsplash.com/') ||
    trimmedCover.startsWith('https://covers.openlibrary.org/');

  const onSubmit = async (values: BookInput) => {
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const res =
        isEditing && initialData
          ? await updateBook(initialData.id, values)
          : await createBook(values);

      if (!res.success) {
        setErrorMsg(res.error || 'Gagal menyimpan data buku.');
        return;
      }

      router.push('/admin/books');
      router.refresh();
    } catch {
      setErrorMsg('Gagal menyimpan data buku.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <Link
        href="/admin/books"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Kembali ke Daftar Buku</span>
      </Link>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="p-6 sm:p-8 rounded-2xl border border-border bg-surface shadow-xs space-y-5"
      >
        {errorMsg && <AlertBanner type="error" message={errorMsg} />}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label
              htmlFor="book-title"
              className="block text-xs font-medium text-foreground mb-1.5"
            >
              Judul Buku *
            </label>
            <input
              id="book-title"
              type="text"
              aria-invalid={Boolean(errors.title)}
              {...register('title')}
              placeholder="Contoh: Clean Architecture"
              className="w-full h-11 px-3.5 text-base sm:text-sm rounded-xl border border-border bg-surface text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
            {errors.title && (
              <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">
                {errors.title.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="book-author"
              className="block text-xs font-medium text-foreground mb-1.5"
            >
              Pengarang / Penulis *
            </label>
            <input
              id="book-author"
              type="text"
              aria-invalid={Boolean(errors.author)}
              {...register('author')}
              placeholder="Contoh: Robert C. Martin"
              className="w-full h-11 px-3.5 text-base sm:text-sm rounded-xl border border-border bg-surface text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
            {errors.author && (
              <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">
                {errors.author.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="book-isbn"
              className="block text-xs font-medium text-foreground mb-1.5"
            >
              Nomor ISBN *
            </label>
            <input
              id="book-isbn"
              type="text"
              aria-invalid={Boolean(errors.isbn)}
              aria-describedby={errors.isbn ? 'book-isbn-error' : undefined}
              {...register('isbn')}
              placeholder="Contoh: 978-0134494166"
              className="w-full h-11 px-3.5 text-base sm:text-sm rounded-xl border border-border bg-surface text-foreground tabular-nums focus:outline-none focus:ring-2 focus:ring-primary"
            />
            {errors.isbn && (
              <p id="book-isbn-error" role="alert" className="text-xs text-rose-600 dark:text-rose-400 mt-1">
                {errors.isbn.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="book-category"
              className="block text-xs font-medium text-foreground mb-1.5"
            >
              Kategori Koleksi *
            </label>
            <select
              id="book-category"
              aria-invalid={Boolean(errors.categoryId)}
              {...register('categoryId')}
              className="w-full h-11 px-3.5 text-base sm:text-sm rounded-xl border border-border bg-surface text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Pilih Kategori</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {errors.categoryId && (
              <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">
                {errors.categoryId.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="book-publisher"
              className="block text-xs font-medium text-foreground mb-1.5"
            >
              Penerbit
            </label>
            <input
              id="book-publisher"
              type="text"
              {...register('publisher')}
              placeholder="Contoh: Prentice Hall"
              className="w-full h-11 px-3.5 text-base sm:text-sm rounded-xl border border-border bg-surface text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label
              htmlFor="book-year"
              className="block text-xs font-medium text-foreground mb-1.5"
            >
              Tahun Terbit
            </label>
            <input
              id="book-year"
              type="number"
              inputMode="numeric"
              {...register('publishedYear')}
              placeholder="Contoh: 2018"
              className="w-full h-11 px-3.5 text-base sm:text-sm rounded-xl border border-border bg-surface text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label
              htmlFor="book-price"
              className="block text-xs font-medium text-foreground mb-1.5"
            >
              Harga Buku (Nilai Ganti Rugi) *
            </label>
            <input
              id="book-price"
              type="number"
              inputMode="numeric"
              aria-invalid={Boolean(errors.price)}
              {...register('price')}
              placeholder="150000"
              className="w-full h-11 px-3.5 text-base sm:text-sm rounded-xl border border-border bg-surface text-foreground tabular-nums focus:outline-none focus:ring-2 focus:ring-primary"
            />
            {errors.price && (
              <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">
                {errors.price.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="book-stock"
              className="block text-xs font-medium text-foreground mb-1.5"
            >
              Total Stok Buku Fisik *
            </label>
            <input
              id="book-stock"
              type="number"
              inputMode="numeric"
              aria-invalid={Boolean(errors.totalStock)}
              aria-describedby={errors.totalStock ? 'book-stock-error' : isEditing && initialData ? 'book-stock-hint' : undefined}
              {...register('totalStock')}
              placeholder="5"
              className="w-full h-11 px-3.5 text-base sm:text-sm rounded-xl border border-border bg-surface text-foreground tabular-nums focus:outline-none focus:ring-2 focus:ring-primary"
            />
            {errors.totalStock ? (
              <p id="book-stock-error" role="alert" className="text-xs text-rose-600 dark:text-rose-400 mt-1">
                {errors.totalStock.message}
              </p>
            ) : (
              isEditing && initialData && (
                <p id="book-stock-hint" className="text-xs text-muted mt-1 tabular-nums">
                  Tersedia di rak saat ini: <strong className="text-foreground">{initialData.available_stock}</strong> dari {initialData.total_stock} eks.
                </p>
              )
            )}
          </div>

          <div>
            <label
              htmlFor="book-status"
              className="block text-xs font-medium text-foreground mb-1.5"
            >
              Status Katalog
            </label>
            <select
              id="book-status"
              {...register('status')}
              className="w-full h-11 px-3.5 text-base sm:text-sm rounded-xl border border-border bg-surface text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="active">Aktif (Tampil di Katalog)</option>
              <option value="inactive">Nonaktif</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="book-cover-url"
              className="block text-xs font-medium text-foreground mb-1.5"
            >
              URL / Path Gambar Sampul (Cover)
            </label>
            <div className="flex items-start gap-4">
              <div className="relative w-14 h-20 rounded-lg overflow-hidden bg-surface-secondary border border-border shrink-0">
                {canPreviewCover ? (
                  <Image
                    src={trimmedCover}
                    alt={watchedTitle || 'Pratinjau sampul buku'}
                    fill
                    sizes="56px"
                    className="object-cover"
                    unoptimized
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-muted">
                    <BookOpen className="w-5 h-5 opacity-45" aria-hidden="true" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0 space-y-1.5">
                <input
                  id="book-cover-url"
                  type="text"
                  aria-invalid={Boolean(errors.coverUrl)}
                  aria-describedby={errors.coverUrl ? 'book-cover-error' : 'book-cover-hint'}
                  {...register('coverUrl')}
                  placeholder="/covers/clean-code.jpg atau https://images.unsplash.com/..."
                  className="w-full h-11 px-3.5 text-base sm:text-sm rounded-xl border border-border bg-surface text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
                {errors.coverUrl ? (
                  <p id="book-cover-error" role="alert" className="text-xs text-rose-600 dark:text-rose-400">
                    {errors.coverUrl.message}
                  </p>
                ) : (
                  <p id="book-cover-hint" className="text-xs text-muted">
                    Gunakan path lokal <code>/covers/...</code> atau HTTPS dari Unsplash / OpenLibrary.
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="book-description"
              className="block text-xs font-medium text-foreground mb-1.5"
            >
              Sinopsis / Deskripsi Buku
            </label>
            <textarea
              id="book-description"
              rows={4}
              {...register('description')}
              placeholder="Tuliskan ringkasan isi buku..."
              className="w-full px-3.5 py-2.5 text-base sm:text-sm rounded-xl border border-border bg-surface text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-border flex items-center justify-end gap-3">
          <Link
            href="/admin/books"
            className="h-10 px-4 inline-flex items-center text-xs font-semibold rounded-xl border border-border hover:bg-surface-secondary transition-colors"
          >
            Batal
          </Link>
          <button
            type="submit"
            disabled={isLoading}
            className="h-10 px-5 text-xs font-semibold rounded-xl bg-primary hover:bg-primary-hover text-white transition-colors disabled:opacity-50 cursor-pointer"
          >
            {getBookSubmitLabel(isLoading, isEditing)}
          </button>
        </div>
      </form>
    </div>
  );
}
