'use server';

import { revalidatePath } from 'next/cache';
import { sql } from '@/lib/db/neon';
import { toSafeActionError } from '@/lib/db/errors';
import { requireAdmin } from '@/lib/auth';
import { categorySchema, uuidSchema } from '@/lib/validations/common.schema';

/**
 * Konversi nama kategori ke slug URL dalam waktu linear (bebas backtracking / ReDoS).
 */
function toSafeSlug(input: string): string {
  const lower = input.toLowerCase();
  let slug = '';
  let lastWasDash = true;

  for (const ch of lower) {
    const isAlphaNum = (ch >= 'a' && ch <= 'z') || (ch >= '0' && ch <= '9');
    if (isAlphaNum) {
      slug += ch;
      lastWasDash = false;
    } else if ((ch === ' ' || ch === '-' || ch === '_') && !lastWasDash) {
      slug += '-';
      lastWasDash = true;
    }
  }

  return slug.endsWith('-') ? slug.slice(0, -1) : slug;
}

export async function createCategory(name: string, description?: string) {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, error: auth.error };

  const validated = categorySchema.safeParse({ name, description });
  if (!validated.success) {
    return {
      success: false,
      error: validated.error.issues[0]?.message || 'Nama kategori tidak valid.',
    };
  }

  const slug = toSafeSlug(validated.data.name);
  if (!slug) {
    return {
      success: false,
      error: 'Nama kategori harus mengandung huruf atau angka.',
    };
  }

  try {
    await sql`
      INSERT INTO public.categories (name, slug, description, created_at)
      VALUES (${validated.data.name}, ${slug}, ${validated.data.description || null}, now())
    `;

    revalidatePath('/admin/categories');
    revalidatePath('/admin/books');
    revalidatePath('/catalog');
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: toSafeActionError(err, 'Gagal menambahkan kategori.', 'createCategory'),
    };
  }
}

export async function updateCategory(id: string, name: string, description?: string) {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, error: auth.error };

  const idCheck = uuidSchema.safeParse(id);
  if (!idCheck.success) {
    return { success: false, error: 'ID kategori tidak valid.' };
  }

  const validated = categorySchema.safeParse({ name, description });
  if (!validated.success) {
    return {
      success: false,
      error: validated.error.issues[0]?.message || 'Nama kategori tidak valid.',
    };
  }

  const slug = toSafeSlug(validated.data.name);
  if (!slug) {
    return {
      success: false,
      error: 'Nama kategori harus mengandung huruf atau angka.',
    };
  }

  try {
    await sql`
      UPDATE public.categories
      SET name = ${validated.data.name},
          slug = ${slug},
          description = ${validated.data.description || null}
      WHERE id = ${idCheck.data}
    `;

    revalidatePath('/admin/categories');
    revalidatePath('/admin/books');
    revalidatePath('/catalog');
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: toSafeActionError(err, 'Gagal memperbarui kategori.', 'updateCategory'),
    };
  }
}

export async function deleteCategory(id: string) {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, error: auth.error };

  const idCheck = uuidSchema.safeParse(id);
  if (!idCheck.success) {
    return { success: false, error: 'ID kategori tidak valid.' };
  }

  try {
    await sql`
      DELETE FROM public.categories
      WHERE id = ${idCheck.data}
    `;

    revalidatePath('/admin/categories');
    revalidatePath('/admin/books');
    revalidatePath('/catalog');
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: toSafeActionError(
        err,
        'Kategori ini sedang memiliki buku terkait dan tidak dapat dihapus.',
        'deleteCategory'
      ),
    };
  }
}
