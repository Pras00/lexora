import type { Metadata } from 'next';
import { queryRows } from '@/lib/db/neon';
import type { Category } from '@/types';
import { AdminCategoriesClient } from './AdminCategoriesClient';

export const metadata: Metadata = {
  title: 'Kelola Kategori — Admin Lexora',
};

type CategoryWithCount = Category & { booksCount: number };

export default async function AdminCategoriesPage() {
  let categoriesWithCount: CategoryWithCount[] = [];

  try {
    categoriesWithCount = await queryRows<CategoryWithCount>`
      SELECT c.*, COUNT(b.id)::int AS "booksCount"
      FROM public.categories c
      LEFT JOIN public.books b ON b.category_id = c.id
      GROUP BY c.id
      ORDER BY c.name ASC
    `;
  } catch (err) {
    console.warn('[Lexora] Error fetching categories from NeonDB:', err);
  }

  return <AdminCategoriesClient categories={categoriesWithCount} />;
}
