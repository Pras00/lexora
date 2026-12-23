import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { queryRows } from '@/lib/db/neon';
import { uuidSchema } from '@/lib/validations/common.schema';
import { BookDetailClient } from '@/components/books/BookDetailClient';
import type { BookWithCategory } from '@/types';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface BookDetailPageProps {
  readonly params: Promise<{ id: string }>;
}

async function fetchActiveBookById(id: string): Promise<BookWithCategory | null> {
  const rows = await queryRows<BookWithCategory>`
    SELECT
      b.id,
      b.title,
      b.author,
      b.isbn,
      b.category_id,
      b.publisher,
      b.published_year,
      b.description,
      b.cover_url,
      b.price::float AS price,
      b.total_stock,
      b.available_stock,
      b.status,
      CASE
        WHEN c.id IS NOT NULL THEN json_build_object(
          'id', c.id,
          'name', c.name,
          'slug', c.slug
        )
        ELSE NULL
      END AS category
    FROM public.books b
    LEFT JOIN public.categories c ON b.category_id = c.id
    WHERE b.id = ${id}::uuid
      AND b.status = 'active'
    LIMIT 1
  `;
  return rows[0] ?? null;
}

export async function generateMetadata({
  params,
}: Readonly<BookDetailPageProps>): Promise<Metadata> {
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success || !process.env.DATABASE_URL) {
    return { title: 'Detail Buku — Lexora' };
  }
  try {
    const book = await fetchActiveBookById(id);
    if (!book) return { title: 'Buku Tidak Ditemukan — Lexora' };
    return {
      title: `${book.title} — ${book.author} | Lexora`,
      description:
        book.description?.slice(0, 155) ||
        `Pinjam buku fisik "${book.title}" karya ${book.author} di Perpustakaan Lexora.`,
    };
  } catch {
    return { title: 'Detail Buku — Lexora' };
  }
}

export default async function BookDetailPage({
  params,
}: Readonly<BookDetailPageProps>) {
  const { id } = await params;

  if (!uuidSchema.safeParse(id).success) {
    notFound();
  }

  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL belum dikonfigurasi.');
  }

  // Biarkan error DB jatuh ke app/(user)/error.tsx agar tidak menyamar jadi 404
  const book = await fetchActiveBookById(id);

  if (!book) {
    notFound();
  }

  return <BookDetailClient book={book} />;
}
