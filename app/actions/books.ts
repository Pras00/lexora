'use server';

import { revalidatePath } from 'next/cache';
import { queryRows, sql } from '@/lib/db/neon';
import { toSafeActionError } from '@/lib/db/errors';
import { requireAdmin, requireAuth } from '@/lib/auth';
import { bookSchema, type BookInput } from '@/lib/validations/book.schema';
import { bookIdsBatchSchema, uuidSchema } from '@/lib/validations/common.schema';

export async function createBook(input: BookInput) {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, error: auth.error };

  const validated = bookSchema.safeParse(input);
  if (!validated.success) {
    return {
      success: false,
      error: validated.error.issues[0]?.message || 'Data buku tidak valid.',
    };
  }

  const values = validated.data;

  try {
    const rows = await queryRows<{ id: string }>`
      INSERT INTO public.books (
        title,
        author,
        isbn,
        category_id,
        publisher,
        published_year,
        description,
        cover_url,
        price,
        total_stock,
        available_stock,
        status,
        created_at,
        updated_at
      ) VALUES (
        ${values.title},
        ${values.author},
        ${values.isbn},
        ${values.categoryId},
        ${values.publisher || null},
        ${values.publishedYear || null},
        ${values.description || null},
        ${values.coverUrl || null},
        ${values.price},
        ${values.totalStock},
        ${values.totalStock},
        ${values.status},
        now(),
        now()
      )
      RETURNING id
    `;

    revalidatePath('/admin/books');
    revalidatePath('/catalog');
    revalidatePath('/');
    return { success: true, id: rows[0]?.id };
  } catch (err: unknown) {
    return {
      success: false,
      error: toSafeActionError(err, 'Gagal menambahkan buku.', 'createBook'),
    };
  }
}

export async function updateBook(id: string, input: BookInput) {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, error: auth.error };

  const idCheck = uuidSchema.safeParse(id);
  if (!idCheck.success) {
    return { success: false, error: 'ID buku tidak valid.' };
  }

  const validated = bookSchema.safeParse(input);
  if (!validated.success) {
    return {
      success: false,
      error: validated.error.issues[0]?.message || 'Data buku tidak valid.',
    };
  }

  const values = validated.data;

  try {
    const current = await queryRows<{ total_stock: number; available_stock: number }>`
      SELECT total_stock, available_stock FROM public.books WHERE id = ${idCheck.data} LIMIT 1
    `;

    const existing = current[0];
    if (!existing) {
      return { success: false, error: 'Buku tidak ditemukan.' };
    }

    const stockDiff = values.totalStock - existing.total_stock;
    const newAvailableStock = Math.min(
      values.totalStock,
      Math.max(0, existing.available_stock + stockDiff)
    );

    await sql`
      UPDATE public.books
      SET title = ${values.title},
          author = ${values.author},
          isbn = ${values.isbn},
          category_id = ${values.categoryId},
          publisher = ${values.publisher || null},
          published_year = ${values.publishedYear || null},
          description = ${values.description || null},
          cover_url = ${values.coverUrl || null},
          price = ${values.price},
          total_stock = ${values.totalStock},
          available_stock = ${newAvailableStock},
          status = ${values.status},
          updated_at = now()
      WHERE id = ${idCheck.data}
    `;

    revalidatePath('/admin/books');
    revalidatePath(`/admin/books/${idCheck.data}/edit`);
    revalidatePath('/catalog');
    revalidatePath(`/catalog/${idCheck.data}`);
    revalidatePath('/');
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: toSafeActionError(err, 'Gagal memperbarui data buku.', 'updateBook'),
    };
  }
}

export async function deleteBook(id: string) {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, error: auth.error };

  const idCheck = uuidSchema.safeParse(id);
  if (!idCheck.success) {
    return { success: false, error: 'ID buku tidak valid.' };
  }

  try {
    await sql`
      DELETE FROM public.books
      WHERE id = ${idCheck.data}
    `;

    revalidatePath('/admin/books');
    revalidatePath('/catalog');
    revalidatePath('/');
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: toSafeActionError(
        err,
        'Buku sedang dipinjam atau terkait riwayat sirkulasi.',
        'deleteBook'
      ),
    };
  }
}

export async function getLatestBooksStock(bookIds: string[]) {
  const auth = await requireAuth();
  if (!auth.ok) return { success: false, error: auth.error, books: [] };

  if (!bookIds || bookIds.length === 0) {
    return { success: true, books: [] };
  }

  const parsedIds = bookIdsBatchSchema.safeParse(Array.from(new Set(bookIds)));
  if (!parsedIds.success) {
    return { success: false, error: 'Daftar ID buku tidak valid.', books: [] };
  }

  try {
    const rows = await queryRows<{
      id: string;
      title: string;
      available_stock: number;
      total_stock: number;
      price: number;
      status: string;
      category: { id: string; name: string; slug: string } | null;
    }>`
      SELECT
        b.id,
        b.title,
        b.available_stock,
        b.total_stock,
        b.price,
        b.status,
        json_build_object(
          'id', c.id,
          'name', c.name,
          'slug', c.slug
        ) AS category
      FROM public.books b
      LEFT JOIN public.categories c ON c.id = b.category_id
      WHERE b.id = ANY(${parsedIds.data}::uuid[])
    `;

    return { success: true, books: rows };
  } catch (err: unknown) {
    return {
      success: false,
      error: toSafeActionError(
        err,
        'Gagal memverifikasi stok buku terbaru.',
        'getLatestBooksStock'
      ),
      books: [],
    };
  }
}
