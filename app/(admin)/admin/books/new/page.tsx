import type { Metadata } from 'next';
import { queryRows } from '@/lib/db/neon';
import { BookForm } from '@/components/books/BookForm';
import { PageHeader } from '@/components/shared/PageHeader';
import type { Category } from '@/types';

export const metadata: Metadata = {
  title: 'Tambah Buku Baru — Admin Lexora',
};

export default async function NewBookPage() {
  let categories: Category[] = [];

  try {
    categories = await queryRows<Category>`SELECT * FROM public.categories ORDER BY name ASC`;
  } catch (err) {
    console.warn('[Lexora] Error fetching categories from NeonDB:', err);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tambah Koleksi Buku Baru"
        description="Masukkan data detail buku ke inventori perpustakaan Lexora."
      />
      <BookForm categories={categories} />
    </div>
  );
}
