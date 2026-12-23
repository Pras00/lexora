import type { Metadata } from 'next';
import { queryRows } from '@/lib/db/neon';
import { BookCatalogClient } from '@/components/books/BookCatalogClient';
import { PageHeader } from '@/components/shared/PageHeader';
import { AlertBanner } from '@/components/shared/AlertBanner';
import type { BookWithCategory, Category } from '@/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Katalog Koleksi Buku — Lexora',
};

interface CatalogPageProps {
  readonly searchParams?: Promise<{
    q?: string | string[];
    cat?: string | string[];
    category?: string | string[];
    avail?: string | string[];
    page?: string | string[];
  }>;
}

function normalizeQueryParam(
  value: string | string[] | undefined,
  fallback: string
): string {
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value[0] || fallback;
  return fallback;
}

export default async function CatalogPage({
  searchParams,
}: Readonly<CatalogPageProps>) {
  let books: BookWithCategory[] = [];
  let categories: Category[] = [];
  let dbError = false;

  const resolvedParams = searchParams ? await searchParams : {};
  const initialQuery = normalizeQueryParam(resolvedParams.q, '');
  const initialCategory = normalizeQueryParam(
    resolvedParams.cat ?? resolvedParams.category,
    'all'
  );
  const initialOnlyAvailable =
    normalizeQueryParam(resolvedParams.avail, '') === '1';
  const parsedPage = Number.parseInt(
    normalizeQueryParam(resolvedParams.page, '1'),
    10
  );
  const initialPage =
    Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  try {
    if (process.env.DATABASE_URL) {
      const [dbBooks, dbCats] = await Promise.all([
        queryRows<BookWithCategory>`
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
          WHERE b.status = 'active'
          ORDER BY b.created_at DESC
        `,
        queryRows<Category>`
          SELECT id, name, slug
          FROM public.categories
          ORDER BY name ASC
        `,
      ]);

      books = dbBooks;
      categories = dbCats;
    } else {
      dbError = true;
    }
  } catch (error) {
    console.warn('[Lexora] Gagal memuat katalog dari NeonDB:', error);
    dbError = true;
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Katalog Koleksi Buku"
        description="Jelajahi dan pilih buku fisik yang tersedia di rak perpustakaan Lexora."
      />

      {dbError && (
        <AlertBanner
          type="error"
          message="Katalog koleksi sedang tidak dapat dimuat dari server database. Silakan muat ulang halaman beberapa saat lagi."
        />
      )}

      <BookCatalogClient
        initialBooks={books}
        categories={categories}
        initialQuery={initialQuery}
        initialCategory={initialCategory}
        initialOnlyAvailable={initialOnlyAvailable}
        initialPage={initialPage}
      />
    </div>
  );
}
