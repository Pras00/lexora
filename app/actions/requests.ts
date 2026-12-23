'use server';

import { revalidatePath } from 'next/cache';
import { queryRows, sql } from '@/lib/db/neon';
import { toSafeActionError } from '@/lib/db/errors';
import { requireAdmin, requireAuth } from '@/lib/auth';
import { CIRCULATION_RULES } from '@/lib/constants/circulation';
import { getUserActiveHeldBooksCount } from '@/lib/services/circulation';
import { calculatePickupDeadline } from '@/lib/working-days';
import { generatePickupCode } from '@/lib/pickup-code';
import { createRequestSchema } from '@/lib/validations/request.schema';
import { uuidSchema } from '@/lib/validations/common.schema';
import { diffWibCalendarDays, formatDate } from '@/lib/utils';

function revalidateRequestPaths(requestId?: string) {
  if (requestId) {
    revalidatePath(`/requests/${requestId}`);
    revalidatePath(`/admin/requests/${requestId}`);
  }
  revalidatePath('/requests');
  revalidatePath('/requests/new');
  revalidatePath('/dashboard');
  revalidatePath('/catalog');
  revalidatePath('/admin/requests');
  revalidatePath('/admin/dashboard');
  revalidatePath('/admin/books');
}

async function ensureMemberCanBorrow(
  userId: string,
  profile: { status: string; suspended_until: string | null }
): Promise<string | null> {
  if (profile.status === 'blocked') {
    return 'Akun Anda sedang diblokir. Hubungi pustakawan untuk informasi lebih lanjut.';
  }

  const [unpaidFines, activeLoanItems] = await Promise.all([
    queryRows<{ id: string }>`
      SELECT id FROM public.fines WHERE user_id = ${userId} AND status = 'unpaid' LIMIT 1
    `,
    queryRows<{ id: string; due_date: string }>`
      SELECT li.id, li.due_date
      FROM public.loan_items li
      JOIN public.loans l ON l.id = li.loan_id
      WHERE l.user_id = ${userId}
        AND li.status IN ('borrowed', 'overdue')
    `,
  ]);

  if (unpaidFines.length > 0) {
    return 'Anda memiliki denda yang belum diselesaikan. Harap lunasi denda sebelum mengajukan peminjaman baru.';
  }

  const now = new Date();
  if (activeLoanItems.some((item) => diffWibCalendarDays(item.due_date, now) < 0)) {
    return 'Anda memiliki buku pinjaman yang sudah melewati jatuh tempo. Harap kembalikan ke loket terlebih dahulu.';
  }

  if (profile.status !== 'suspended') {
    return null;
  }

  const suspendedUntil = profile.suspended_until
    ? new Date(profile.suspended_until)
    : null;
  if (suspendedUntil && suspendedUntil <= now) {
    await sql`
      UPDATE public.profiles
      SET status = 'active',
          suspended_until = NULL,
          no_show_count = 0,
          updated_at = now()
      WHERE id = ${userId}
    `;
    return null;
  }

  const untilLabel = suspendedUntil
    ? formatDate(suspendedUntil)
    : 'beberapa hari ke depan';
  return `Akun Anda sedang ditangguhkan hingga ${untilLabel} karena riwayat no-show.`;
}

async function checkDuplicateHeldBooks(
  userId: string,
  validBookIds: string[]
): Promise<string | null> {
  const duplicates = await queryRows<{ title: string }>`
    SELECT DISTINCT b.title
    FROM public.books b
    WHERE b.id = ANY(${validBookIds}::uuid[])
      AND (
        EXISTS (
          SELECT 1
          FROM public.loan_requests lr
          JOIN public.loan_request_items lri ON lri.request_id = lr.id
          WHERE lr.user_id = ${userId}
            AND lr.status IN ('pending', 'approved')
            AND lri.status IN ('pending', 'approved')
            AND lri.book_id = b.id
        )
        OR EXISTS (
          SELECT 1
          FROM public.loans l
          JOIN public.loan_items li ON li.loan_id = l.id
          WHERE l.user_id = ${userId}
            AND l.status IN ('active', 'overdue')
            AND li.status IN ('borrowed', 'overdue')
            AND li.book_id = b.id
        )
      )
    LIMIT 1
  `;

  if (duplicates[0]) {
    return `Buku "${duplicates[0].title}" sedang Anda ajukan atau pinjam. Tidak dapat mengajukan judul yang sama secara ganda.`;
  }
  return null;
}

async function validateBooksForRequest(
  validBookIds: string[]
): Promise<string | null> {
  const booksInDb = await queryRows<{
    id: string;
    title: string;
    available_stock: number;
    status: string;
  }>`
    SELECT id, title, available_stock, status
    FROM public.books
    WHERE id = ANY(${validBookIds}::uuid[])
  `;

  if (booksInDb.length !== validBookIds.length) {
    return 'Sebagian buku dalam keranjang tidak ditemukan di katalog.';
  }

  const inactiveBook = booksInDb.find((b) => b.status !== 'active');
  if (inactiveBook) {
    return `Buku "${inactiveBook.title}" saat ini sedang dinonaktifkan dari sirkulasi.`;
  }

  const outOfStock = booksInDb.find((b) => b.available_stock <= 0);
  if (outOfStock) {
    return `Buku "${outOfStock.title}" saat ini telah kehabisan stok fisik di rak. Harap hapus dari keranjang.`;
  }

  return null;
}

export async function createLoanRequest(bookIds: string[]) {
  const auth = await requireAuth();
  if (!auth.ok) return { success: false, error: auth.error };

  const uniqueBookIds = Array.from(new Set(bookIds ?? []));
  const parsed = createRequestSchema.safeParse({ bookIds: uniqueBookIds });
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || 'Daftar buku pengajuan tidak valid.',
    };
  }

  const validBookIds = parsed.data.bookIds;
  const { user, profile } = auth;

  try {
    // 1. Cek denda belum lunas & status penangguhan
    const eligibilityError = await ensureMemberCanBorrow(user.id, profile);
    if (eligibilityError) {
      return { success: false, error: eligibilityError };
    }

    // 2. Validasi keberadaan, status aktif, stok buku, dan duplikasi judul aktif
    const booksError = await validateBooksForRequest(validBookIds);
    if (booksError) {
      return { success: false, error: booksError };
    }

    const duplicateError = await checkDuplicateHeldBooks(user.id, validBookIds);
    if (duplicateError) {
      return { success: false, error: duplicateError };
    }

    // 3. Cek kuota maksimal peminjaman
    const existingHeld = await getUserActiveHeldBooksCount(user.id);
    const maxQuota = CIRCULATION_RULES.MAX_ACTIVE_BOOKS;
    if (existingHeld + validBookIds.length > maxQuota) {
      const remainingQuota = Math.max(0, maxQuota - existingHeld);
      return {
        success: false,
        error: `Pengajuan melebihi kuota peminjaman (${maxQuota} buku). Sisa kuota Anda saat ini adalah ${remainingQuota} buku fisik.`,
      };
    }

    // 5. Kunci stok secara atomik sebelum membuat pengajuan (mencegah overselling saat paralel)
    const reservedBooks = await queryRows<{ id: string }>`
      UPDATE public.books
      SET available_stock = available_stock - 1,
          updated_at = NOW()
      WHERE id = ANY(${validBookIds}::uuid[])
        AND status = 'active'
        AND available_stock >= 1
      RETURNING id
    `;

    if (reservedBooks.length !== validBookIds.length) {
      // Rollback buku yang terlanjur ter-reserve
      if (reservedBooks.length > 0) {
        const reservedIds = reservedBooks.map((b) => b.id);
        await sql`
          UPDATE public.books
          SET available_stock = LEAST(total_stock, available_stock + 1),
              updated_at = NOW()
          WHERE id = ANY(${reservedIds}::uuid[])
        `;
      }
      return {
        success: false,
        error: 'Stok salah satu buku baru saja diambil pemustaka lain. Silakan muat ulang keranjang Anda.',
      };
    }

    // 6. Simpan pengajuan + seluruh item secara batch (dengan kompensasi rollback bila insert gagal)
    const expiresAt = calculatePickupDeadline(
      new Date(),
      CIRCULATION_RULES.VERIFICATION_WORKING_DAYS
    );

    const reservedIds = reservedBooks.map((b) => b.id);
    let createdRequestId: string | null = null;

    try {
      const reqRows = await queryRows<{ id: string; request_number: string }>`
        INSERT INTO public.loan_requests (
          user_id,
          status,
          expires_at
        ) VALUES (
          ${user.id},
          'pending',
          ${expiresAt.toISOString()}
        )
        RETURNING id, request_number
      `;

      const request = reqRows[0];
      createdRequestId = request.id;

      await sql`
        INSERT INTO public.loan_request_items (request_id, book_id, status)
        SELECT ${request.id}, unnest(${validBookIds}::uuid[]), 'pending'::request_item_status
      `;

      // Verifikasi ulang kuota setelah insert untuk mencegah TOCTOU pada submit paralel
      const afterHeld = await getUserActiveHeldBooksCount(user.id);
      if (afterHeld > maxQuota) {
        await sql`DELETE FROM public.loan_requests WHERE id = ${request.id}`;
        await sql`
          UPDATE public.books
          SET available_stock = LEAST(total_stock, available_stock + 1),
              updated_at = NOW()
          WHERE id = ANY(${reservedIds}::uuid[])
        `;
        return {
          success: false,
          error: `Pengajuan melebihi kuota peminjaman (${maxQuota} buku). Mohon periksa kembali pengajuan aktif Anda.`,
        };
      }

      revalidateRequestPaths();
      return { success: true, requestId: request.id };
    } catch (insertErr) {
      if (createdRequestId) {
        await sql`DELETE FROM public.loan_requests WHERE id = ${createdRequestId}`.catch(() => {});
      }
      await sql`
        UPDATE public.books
        SET available_stock = LEAST(total_stock, available_stock + 1),
            updated_at = NOW()
        WHERE id = ANY(${reservedIds}::uuid[])
      `.catch(() => {});
      throw insertErr;
    }
  } catch (err: unknown) {
    return {
      success: false,
      error: toSafeActionError(
        err,
        'Gagal membuat pengajuan peminjaman.',
        'createLoanRequest'
      ),
    };
  }
}

export async function reviewLoanRequest(
  requestId: string,
  decisions: Record<string, { approved: boolean; reason: string }>
) {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, error: auth.error };

  const idCheck = uuidSchema.safeParse(requestId);
  if (!idCheck.success) {
    return { success: false, error: 'ID pengajuan tidak valid.' };
  }

  try {
    // Ambil daftar item pending + profil pemohon untuk re-check kelayakan sebelum menyetujui
    const [pendingItems, reqOwnerRows] = await Promise.all([
      queryRows<{ book_id: string }>`
        SELECT book_id
        FROM public.loan_request_items
        WHERE request_id = ${idCheck.data}
          AND status = 'pending'
      `,
      queryRows<{
        user_id: string;
        status: string;
        suspended_until: string | null;
      }>`
        SELECT lr.user_id, p.status, p.suspended_until
        FROM public.loan_requests lr
        JOIN public.profiles p ON p.id = lr.user_id
        WHERE lr.id = ${idCheck.data}
        LIMIT 1
      `,
    ]);

    if (pendingItems.length === 0 || reqOwnerRows.length === 0) {
      return {
        success: false,
        error: 'Pengajuan ini sudah diproses atau tidak memiliki item pending.',
      };
    }

    const reqOwner = reqOwnerRows[0];

    const validPendingIds = new Set(pendingItems.map((i) => i.book_id));
    const filteredEntries = Object.entries(decisions).filter(([bookId]) =>
      validPendingIds.has(bookId)
    );

    const approvedBookIds = filteredEntries
      .filter(([, d]) => d.approved)
      .map(([bookId]) => bookId);

    // Skenario A: Semua ditolak (klaim status pending secara atomik)
    if (approvedBookIds.length === 0) {
      const claimed = await queryRows<{ id: string }>`
        UPDATE public.loan_requests
        SET status = 'rejected',
            admin_id = ${auth.user.id},
            processed_at = now()
        WHERE id = ${idCheck.data}
          AND status = 'pending'
        RETURNING id
      `;

      if (claimed.length === 0) {
        return {
          success: false,
          error: 'Pengajuan ini sudah diproses sebelumnya.',
        };
      }

      const pendingBookIds = pendingItems.map((i) => i.book_id);
      await Promise.all(
        pendingItems.map((item) => {
          const reason =
            decisions[item.book_id]?.reason?.trim() ||
            'Ditolak oleh petugas perpustakaan.';
          return sql`
            UPDATE public.loan_request_items
            SET status = 'rejected',
                rejection_reason = ${reason}
            WHERE request_id = ${idCheck.data}
              AND book_id = ${item.book_id}
              AND status = 'pending'
          `;
        })
      );

      await sql`
        UPDATE public.books
        SET available_stock = LEAST(total_stock, available_stock + 1),
            updated_at = NOW()
        WHERE id = ANY(${pendingBookIds}::uuid[])
      `;

      revalidateRequestPaths(idCheck.data);
      return { success: true };
    }

    // Skenario B: Minimal 1 buku disetujui -> re-check kelayakan pemohon terlebih dahulu
    const memberError = await ensureMemberCanBorrow(reqOwner.user_id, {
      status: reqOwner.status,
      suspended_until: reqOwner.suspended_until,
    });
    if (memberError) {
      return {
        success: false,
        error: `Tidak dapat menyetujui pengajuan: ${memberError}`,
      };
    }

    const pickupDeadline = calculatePickupDeadline(
      new Date(),
      CIRCULATION_RULES.PICKUP_WORKING_DAYS
    );

    let approved = false;
    let lastErr: unknown = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      const pickupCode = generatePickupCode();
      try {
        await sql`
          SELECT public.approve_loan_request(
            ${idCheck.data}::uuid,
            ${auth.user.id}::uuid,
            ${approvedBookIds}::uuid[],
            ${pickupDeadline.toISOString()}::timestamptz,
            ${pickupCode}::text
          )
        `;
        approved = true;
        break;
      } catch (err: unknown) {
        lastErr = err;
        const pgCode =
          err && typeof err === 'object' && 'code' in err
            ? (err as { code?: unknown }).code
            : undefined;
        if (pgCode !== '23505' || attempt === 2) {
          throw err;
        }
      }
    }

    if (!approved && lastErr) {
      throw lastErr;
    }

    const rejectedEntries = filteredEntries.filter(([, d]) => !d.approved);
    if (rejectedEntries.length > 0) {
      await Promise.all(
        rejectedEntries.map(([bookId, d]) =>
          sql`
            UPDATE public.loan_request_items
            SET rejection_reason = ${d.reason?.trim() || 'Stok tidak mencukupi.'}
            WHERE request_id = ${idCheck.data} AND book_id = ${bookId}
          `
        )
      );
    }

    revalidateRequestPaths(idCheck.data);
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: toSafeActionError(
        err,
        'Gagal memproses persetujuan pengajuan.',
        'reviewLoanRequest'
      ),
    };
  }
}

export async function cancelLoanRequest(requestId: string) {
  const auth = await requireAuth();
  if (!auth.ok) return { success: false, error: auth.error };

  const idCheck = uuidSchema.safeParse(requestId);
  if (!idCheck.success) {
    return { success: false, error: 'ID pengajuan tidak valid.' };
  }

  try {
    const reqRows = await queryRows<{ id: string; user_id: string; status: string }>`
      SELECT id, user_id, status
      FROM public.loan_requests
      WHERE id = ${idCheck.data}
      LIMIT 1
    `;

    const req = reqRows[0];
    if (!req) {
      return { success: false, error: 'Pengajuan tidak ditemukan.' };
    }

    if (req.user_id !== auth.user.id && auth.profile.role !== 'admin') {
      return {
        success: false,
        error: 'Anda tidak memiliki hak akses membatalkan pengajuan ini.',
      };
    }

    if (req.status !== 'pending' && req.status !== 'approved') {
      return {
        success: false,
        error: 'Pengajuan ini sudah tidak dapat dibatalkan.',
      };
    }

    // Klaim pembatalan secara atomik agar klik ganda tidak mendobel pengembalian stok
    const claimed = await queryRows<{ id: string }>`
      UPDATE public.loan_requests
      SET status = 'cancelled'
      WHERE id = ${idCheck.data}
        AND status = ${req.status}
      RETURNING id
    `;

    if (claimed.length === 0) {
      return {
        success: false,
        error: 'Status pengajuan baru saja berubah. Silakan muat ulang halaman.',
      };
    }

    const refundStatus = req.status === 'pending' ? 'pending' : 'approved';
    const itemsToRefund = await queryRows<{ book_id: string }>`
      SELECT book_id
      FROM public.loan_request_items
      WHERE request_id = ${idCheck.data}
        AND status = ${refundStatus}
    `;

    if (itemsToRefund.length > 0) {
      const bookIds = itemsToRefund.map((i) => i.book_id);
      await sql`
        UPDATE public.books
        SET available_stock = LEAST(total_stock, available_stock + 1),
            updated_at = NOW()
        WHERE id = ANY(${bookIds}::uuid[])
      `;
    }

    // Gunakan nilai enum 'cancelled' resmi pada request_item_status
    if (req.status === 'pending') {
      await sql`
        UPDATE public.loan_request_items
        SET status = 'cancelled'::request_item_status,
            rejection_reason = 'Dibatalkan oleh pemohon.'
        WHERE request_id = ${idCheck.data}
          AND status = 'pending'
      `;
    } else {
      await Promise.all([
        sql`
          UPDATE public.pickup_passes
          SET status = 'cancelled'
          WHERE request_id = ${idCheck.data}
            AND status = 'active'
        `,
        sql`
          UPDATE public.loan_request_items
          SET status = 'cancelled'::request_item_status,
              rejection_reason = 'Dibatalkan sebelum pengambilan.'
          WHERE request_id = ${idCheck.data}
            AND status = 'approved'
        `,
      ]);
    }

    revalidateRequestPaths(idCheck.data);
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: toSafeActionError(
        err,
        'Gagal membatalkan pengajuan.',
        'cancelLoanRequest'
      ),
    };
  }
}
