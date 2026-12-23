import { z } from 'zod';

const ALLOWED_COVER_HOSTS = new Set([
  'images.unsplash.com',
  'covers.openlibrary.org',
]);

export function isSafeCoverUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/covers/') || trimmed.startsWith('/landing/')) {
    return !trimmed.includes('..');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' && ALLOWED_COVER_HOSTS.has(parsed.hostname);
  } catch {
    return false;
  }
}

export const bookSchema = z.object({
  title: z.string().trim().min(2, 'Judul buku wajib diisi minimal 2 karakter').max(200),
  author: z.string().trim().min(2, 'Nama penulis wajib diisi').max(150),
  isbn: z.string().trim().min(10, 'ISBN minimal 10 karakter').max(32),
  categoryId: z.string().uuid('Kategori buku wajib dipilih'),
  publisher: z.string().trim().max(150).optional().or(z.literal('')),
  publishedYear: z.coerce
    .number()
    .int()
    .min(1800)
    .max(new Date().getFullYear() + 1)
    .optional(),
  description: z.string().trim().max(3000).optional().or(z.literal('')),
  coverUrl: z
    .string()
    .trim()
    .refine(
      isSafeCoverUrl,
      'URL cover harus berupa path /covers/... atau URL HTTPS Unsplash / OpenLibrary'
    )
    .optional()
    .or(z.literal('')),
  price: z.coerce.number().min(0, 'Harga buku tidak boleh negatif').max(100_000_000),
  totalStock: z.coerce.number().int().min(0, 'Total stok tidak boleh negatif').max(10_000),
  status: z.enum(['active', 'inactive']),
});

export type BookInput = z.infer<typeof bookSchema>;
