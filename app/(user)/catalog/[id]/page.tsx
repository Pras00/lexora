import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { queryRows } from '@/lib/db/neon';
import { uuidSchema } from '@/lib/validations/common.schema';
import { BookDetailClient } from '@/components/books/BookDetailClient';
import type { BookWithCategory } from '@/types';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = {
  title: 'Detail Buku — Lexora',
};

interface BookDetailPageProps {
  readonly params: Promise<{ id: string }>;
}

export default async function BookDetailPage({
  params,
}: Readonly<BookDetailPageProps>) {
  const { id } = await params;

  if (!uuidSchema.safeParse(id).success) {
    notFound();
  }

  let book: BookWithCategory | null = null;

  try {
    if (process.env.DATABASE_URL) {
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
          b.created_at,
          b.updated_at,
          json_build_object(
            'id', c.id,
            'name', c.name,
            'slug', c.slug
          ) AS category
        FROM public.books b
        LEFT JOIN public.categories c ON b.category_id = c.id
        WHERE b.id = ${id}::uuid
          AND b.status = 'active'
        LIMIT 1
      `;
      book = rows[0] ?? null;
    }
  } catch (err) {
    console.warn('[Lexora] Error fetching book detail from NeonDB:', err);
  }

  if (!book) {
    notFound();
  }

  return <BookDetailClient book={book} />;
}
