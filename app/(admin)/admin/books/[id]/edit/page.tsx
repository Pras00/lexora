import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { queryRows } from '@/lib/db/neon';
import { uuidSchema } from '@/lib/validations/common.schema';
import { BookForm } from '@/components/books/BookForm';
import { PageHeader } from '@/components/shared/PageHeader';
import type { Book, Category } from '@/types';

export const metadata: Metadata = {
  title: 'Edit Buku — Admin Lexora',
};

interface EditBookPageProps {
  readonly params: Promise<{ id: string }>;
}

export default async function EditBookPage({
  params,
}: Readonly<EditBookPageProps>) {
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) {
    notFound();
  }

  let book: Book | null = null;
  let categories: Category[] = [];

  try {
    const [bookRows, catRows] = await Promise.all([
      queryRows<Book>`SELECT * FROM public.books WHERE id = ${id}::uuid LIMIT 1`,
      queryRows<Category>`SELECT * FROM public.categories ORDER BY name ASC`,
    ]);

    book = bookRows[0] ?? null;
    categories = catRows;
  } catch (err) {
    console.warn('[Lexora] Error fetching book for edit from NeonDB:', err);
  }

  if (!book) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Edit Buku: ${book.title}`}
        description="Perbarui informasi koleksi dan jumlah stok fisik buku."
      />
      <BookForm categories={categories} initialData={book} isEditing />
    </div>
  );
}
