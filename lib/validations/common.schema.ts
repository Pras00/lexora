import { z } from 'zod';

export const uuidSchema = z.string().uuid('Format ID tidak valid');

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Nama kategori minimal 2 karakter')
    .max(80, 'Nama kategori maksimal 80 karakter'),
  description: z.string().trim().max(500).optional().or(z.literal('')),
});

export const memberStatusSchema = z.enum(['active', 'suspended', 'blocked']);

export const updateProfileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Nama lengkap minimal 2 karakter')
    .max(120, 'Nama lengkap maksimal 120 karakter'),
  phone: z
    .string()
    .trim()
    .max(25, 'Nomor telepon terlalu panjang')
    .refine(
      (val) => !val || /^[+\d][\d\s\-()]{6,24}$/.test(val),
      'Format nomor telepon tidak valid'
    )
    .optional()
    .or(z.literal('')),
});

export const updatePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Kata sandi saat ini wajib diisi').max(72),
  newPassword: z
    .string()
    .min(6, 'Kata sandi baru minimal 6 karakter')
    .max(72, 'Kata sandi maksimal 72 karakter'),
});

export const bookIdsBatchSchema = z
  .array(z.string().uuid('Format ID buku tidak valid'))
  .min(1)
  .max(20);
