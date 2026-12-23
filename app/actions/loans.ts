'use server';

import { revalidatePath } from 'next/cache';
import { queryRows, sql } from '@/lib/db/neon';
import { toSafeActionError } from '@/lib/db/errors';
import { requireAdmin, requireAuth } from '@/lib/auth';
import { CIRCULATION_RULES } from '@/lib/constants/circulation';
import {
  calculateDamageReplacementCost,
  calculateOverdueFine,
} from '@/lib/fine-calculator';
import {
  extendLoanSchema,
  pickupPassSchema,
  returnItemSchema,
} from '@/lib/validations/loan.schema';
import { uuidSchema } from '@/lib/validations/common.schema';
import { addWibCalendarDaysEndOfDay, diffWibCalendarDays } from '@/lib/utils';
import type { DamageLevel } from '@/types';

interface PickupPassRow {
  id: string;
  request_id: string;
  status: string;
  expires_at: string;
  user_id: string;
  user_status: string;
  suspended_until: string | null;
  request_number: string;
  user_full_name: string;
}

interface LoanReturnItemRow {
  id: string;
  due_date: string;
  book_id: string;
  loan_id: string;
  status: string;
  user_id: string;
  book_price: number;
  book_title: string;
}

interface LoanExtendItemRow {
  id: string;
  loan_id: string;
  book_id: string;
  due_date: string;
  status: string;
  extension_count: number;
  loan_user_id: string;
}

function resolveReturnedItemStatus(
  condition: DamageLevel
): 'returned' | 'damaged' | 'lost' {
  if (condition === 'lost') return 'lost';
  if (condition === 'minor' || condition === 'major') return 'damaged';
  return 'returned';
}

function resolveDamageFineType(
  condition: DamageLevel
): 'lost' | 'damage_major' | 'damage_minor' {
  if (condition === 'lost') return 'lost';
  if (condition === 'major') return 'damage_major';
  return 'damage_minor';
}

async function syncReturnFines(
  item: LoanReturnItemRow,
  condition: DamageLevel,
  daysOverdue: number,
  overdueFine: number,
  replacementCost: number
): Promise<void> {
  if (overdueFine > 0) {
    const existingOverdue = await queryRows<{
      id: string;
      status: string;
      days_overdue: number | null;
    }>`
      SELECT id, status, days_overdue
      FROM public.fines
      WHERE loan_item_id = ${item.id} AND type = 'overdue'
      LIMIT 1
    `;
    const prev = existingOverdue[0];

    if (prev?.status === 'paid' && daysOverdue > (prev.days_overdue ?? 0)) {
      const extraDays = daysOverdue - (prev.days_overdue ?? 0);
      const extraAmount = extraDays * CIRCULATION_RULES.DAILY_FINE_RATE;
      await sql`
        UPDATE public.loan_items
        SET admin_notes = COALESCE(admin_notes || E'\n', '') || ${`Catatan: terdapat selisih keterlambatan ${extraDays} hari (Rp ${extraAmount.toLocaleString('id-ID')}) setelah pelunasan awal.`}
        WHERE id = ${item.id}
      `;
    } else {
      await sql`
        INSERT INTO public.fines (loan_item_id, user_id, type, amount, days_overdue, status, created_at)
        VALUES (${item.id}, ${item.user_id}, 'overdue', ${overdueFine}, ${daysOverdue}, 'unpaid', now())
        ON CONFLICT (loan_item_id) WHERE type = 'overdue'
        DO UPDATE SET
          amount = EXCLUDED.amount,
          days_overdue = EXCLUDED.days_overdue
        WHERE public.fines.status = 'unpaid'
      `;
    }
  }

  if (replacementCost > 0) {
    const fineType = resolveDamageFineType(condition);
    await sql`
      INSERT INTO public.fines (loan_item_id, user_id, type, amount, status, created_at)
      VALUES (${item.id}, ${item.user_id}, ${fineType}, ${replacementCost}, 'unpaid', now())
    `;
  }
}

async function notifyNextWaitlistMember(
  bookId: string,
  bookTitle: string
): Promise<void> {
  const waitlist = await queryRows<{ id: string; user_id: string }>`
    SELECT id, user_id
    FROM public.waitlist
    WHERE book_id = ${bookId} AND status = 'waiting'
    ORDER BY position ASC
    LIMIT 1
  `;

  const nextInQueue = waitlist[0];
  if (!nextInQueue) return;

  await sql`
    UPDATE public.waitlist
    SET status = 'notified'
    WHERE id = ${nextInQueue.id}
  `;

  await sql`
    INSERT INTO public.notifications (user_id, type, title, message, related_id, related_type, created_at)
    VALUES (
      ${nextInQueue.user_id},
      'waitlist_available',
      'Buku Dalam Antrean Anda Tersedia!',
      ${`Buku "${bookTitle}" yang Anda tunggu telah tersedia kembali di perpustakaan.`},
      ${bookId},
      'book',
      now()
    )
  `;
}

export async function verifyPickupAndCreateLoan(pickupCode: string) {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, error: auth.error };

  const parsed = pickupPassSchema.safeParse({ pickupCode });
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || 'Kode pickup tidak valid.',
    };
  }

  const code = parsed.data.pickupCode;

  try {
    const passRows = await queryRows<PickupPassRow>`
      SELECT
        p.id,
        p.request_id,
        p.status,
        p.expires_at,
        r.user_id,
        r.request_number,
        prof.full_name AS user_full_name,
        prof.status AS user_status,
        prof.suspended_until
      FROM public.pickup_passes p
      JOIN public.loan_requests r ON r.id = p.request_id
      JOIN public.profiles prof ON prof.id = r.user_id
      WHERE p.pickup_code = ${code}
      LIMIT 1
    `;

    const pass = passRows[0];
    if (!pass) {
      return {
        success: false,
        error: 'Kode pickup tidak ditemukan. Harap periksa kembali kode peminjam.',
      };
    }

    if (pass.status !== 'active') {
      return {
        success: false,
        error: `Kode pickup ini sudah tidak aktif (Status: ${pass.status}).`,
      };
    }

    if (new Date(pass.expires_at) < new Date()) {
      return {
        success: false,
        error: 'Batas waktu pengambilan untuk pass ini telah kedaluwarsa.',
      };
    }

    // Re-check status anggota & item approved sebelum menyerahkan buku fisik
    if (pass.user_status === 'blocked') {
      return {
        success: false,
        error: 'Akun peminjam sedang diblokir. Penyerahan buku tidak dapat diproses.',
      };
    }
    if (
      pass.user_status === 'suspended' &&
      pass.suspended_until &&
      new Date(pass.suspended_until) > new Date()
    ) {
      return {
        success: false,
        error: 'Akun peminjam sedang ditangguhkan akibat no-show. Harap periksa status anggota.',
      };
    }

    const approvedCountRows = await queryRows<{ cnt: string | number }>`
      SELECT COUNT(*) AS cnt
      FROM public.loan_request_items
      WHERE request_id = ${pass.request_id}
        AND status = 'approved'
    `;
    if (Number(approvedCountRows[0]?.cnt ?? 0) === 0) {
      return {
        success: false,
        error: 'Tidak ada item buku berstatus disetujui pada pengajuan ini.',
      };
    }

    // Klaim pass secara atomik agar scan ganda tidak membuat dua loan
    const claimedPass = await queryRows<{ id: string }>`
      UPDATE public.pickup_passes
      SET status = 'used', used_at = now()
      WHERE id = ${pass.id} AND status = 'active'
      RETURNING id
    `;

    if (claimedPass.length === 0) {
      return {
        success: false,
        error: 'Kode pickup ini baru saja diproses oleh petugas lain.',
      };
    }

    let createdLoanId: string | null = null;
    try {
      const loanRows = await queryRows<{ id: string }>`
        INSERT INTO public.loans (request_id, user_id, status, created_at)
        VALUES (${pass.request_id}, ${pass.user_id}, 'active', now())
        RETURNING id
      `;

      const newLoan = loanRows[0];
      createdLoanId = newLoan.id;
      const dueDate = addWibCalendarDaysEndOfDay(
        new Date(),
        CIRCULATION_RULES.LOAN_DURATION_DAYS
      );

      // Batch insert semua item yang disetujui dalam 1 query SQL (tanpa await dalam loop)
      await sql`
        INSERT INTO public.loan_items (
          loan_id,
          book_id,
          due_date,
          status,
          damage_level,
          replacement_cost,
          extension_count
        )
        SELECT
          ${newLoan.id},
          lri.book_id,
          ${dueDate.toISOString()},
          'borrowed',
          'none',
          0,
          0
        FROM public.loan_request_items lri
        WHERE lri.request_id = ${pass.request_id}
          AND lri.status = 'approved'
      `;

      await sql`
        UPDATE public.loan_requests
        SET status = 'completed'
        WHERE id = ${pass.request_id}
      `;
    } catch (innerErr) {
      // Kompensasi atomik agar pickup pass tidak hangus bila insert loan/items gagal
      if (createdLoanId) {
        await sql`DELETE FROM public.loans WHERE id = ${createdLoanId}`.catch(() => {});
      }
      await sql`
        UPDATE public.pickup_passes
        SET status = 'active', used_at = NULL
        WHERE id = ${pass.id}
      `.catch(() => {});
      throw innerErr;
    }

    revalidatePath('/admin/loans');
    revalidatePath('/admin/requests');
    revalidatePath('/admin/dashboard');
    revalidatePath('/loans');
    revalidatePath('/requests');
    revalidatePath('/dashboard');

    return {
      success: true,
      text: `Pengambilan ${pass.request_number} atas nama ${pass.user_full_name} berhasil dikonfirmasi! Peminjaman aktif telah dibuat.`,
      loanId: createdLoanId,
    };
  } catch (err: unknown) {
    return {
      success: false,
      error: toSafeActionError(
        err,
        'Gagal memproses verifikasi kode pickup.',
        'verifyPickupAndCreateLoan'
      ),
    };
  }
}

export async function returnLoanItem(
  loanId: string,
  itemId: string,
  condition: DamageLevel
) {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, error: auth.error };

  const loanIdCheck = uuidSchema.safeParse(loanId);
  const itemCheck = returnItemSchema.safeParse({
    loanItemId: itemId,
    damageLevel: condition,
  });
  if (!loanIdCheck.success || !itemCheck.success) {
    return { success: false, error: 'Parameter pengembalian buku tidak valid.' };
  }

  try {
    const rows = await queryRows<LoanReturnItemRow>`
      SELECT
        li.id,
        li.due_date,
        li.book_id,
        li.loan_id,
        li.status,
        l.user_id,
        b.price AS book_price,
        b.title AS book_title
      FROM public.loan_items li
      JOIN public.loans l ON l.id = li.loan_id
      JOIN public.books b ON b.id = li.book_id
      WHERE li.id = ${itemCheck.data.loanItemId}
        AND li.loan_id = ${loanIdCheck.data}
      LIMIT 1
    `;

    const item = rows[0];
    if (!item) {
      return { success: false, error: 'Item peminjaman tidak ditemukan.' };
    }

    if (item.status !== 'borrowed' && item.status !== 'overdue') {
      return {
        success: false,
        error: 'Buku ini sudah diproses pengembaliannya sebelumnya.',
      };
    }

    const now = new Date();
    const { daysOverdue, fineAmount: overdueFine } = calculateOverdueFine(
      item.due_date,
      now
    );
    const replacementCost = calculateDamageReplacementCost(
      Number(item.book_price),
      itemCheck.data.damageLevel
    );
    const newStatus = resolveReturnedItemStatus(itemCheck.data.damageLevel);

    // Klaim pengembalian secara atomik agar klik ganda tidak mendobel stok/denda
    const updatedItem = await queryRows<{ id: string }>`
      UPDATE public.loan_items
      SET status = ${newStatus},
          returned_at = now(),
          damage_level = ${itemCheck.data.damageLevel},
          replacement_cost = ${replacementCost}
      WHERE id = ${item.id}
        AND loan_id = ${loanIdCheck.data}
        AND status IN ('borrowed', 'overdue')
      RETURNING id
    `;

    if (updatedItem.length === 0) {
      return {
        success: false,
        error: 'Pengembalian buku ini sudah diproses sebelumnya.',
      };
    }

    await syncReturnFines(
      item,
      itemCheck.data.damageLevel,
      daysOverdue,
      overdueFine,
      replacementCost
    );

    if (
      itemCheck.data.damageLevel === 'lost' ||
      itemCheck.data.damageLevel === 'major'
    ) {
      await sql`
        UPDATE public.books
        SET total_stock = GREATEST(0, total_stock - 1),
            available_stock = LEAST(GREATEST(0, total_stock - 1), available_stock),
            updated_at = now()
        WHERE id = ${item.book_id}
      `;
    } else {
      await sql`
        UPDATE public.books
        SET available_stock = LEAST(total_stock, available_stock + 1),
            updated_at = now()
        WHERE id = ${item.book_id}
      `;
      await notifyNextWaitlistMember(item.book_id, item.book_title);
    }

    // Periksa sisa item aktif/overdue agar status induk loan selalu akurat
    const remaining = await queryRows<{ status: string }>`
      SELECT status
      FROM public.loan_items
      WHERE loan_id = ${loanIdCheck.data}
        AND status IN ('borrowed', 'overdue')
    `;

    if (remaining.length === 0) {
      await sql`
        UPDATE public.loans
        SET status = 'completed'
        WHERE id = ${loanIdCheck.data}
      `;
    } else if (!remaining.some((r) => r.status === 'overdue')) {
      await sql`
        UPDATE public.loans
        SET status = 'active'
        WHERE id = ${loanIdCheck.data}
          AND status = 'overdue'
      `;
    }

    revalidatePath(`/admin/loans/${loanIdCheck.data}`);
    revalidatePath('/admin/loans');
    revalidatePath('/admin/dashboard');
    revalidatePath('/admin/fines');
    revalidatePath('/admin/reports');
    revalidatePath('/loans');
    revalidatePath('/history');
    revalidatePath('/catalog');

    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: toSafeActionError(
        err,
        'Gagal memproses pengembalian buku.',
        'returnLoanItem'
      ),
    };
  }
}

export async function extendLoanItem(itemId: string) {
  const auth = await requireAuth();
  if (!auth.ok) return { success: false, error: auth.error };

  const parsed = extendLoanSchema.safeParse({ loanItemId: itemId });
  if (!parsed.success) {
    return { success: false, error: 'ID item peminjaman tidak valid.' };
  }

  try {
    const rows = await queryRows<LoanExtendItemRow>`
      SELECT li.id, li.loan_id, li.book_id, li.due_date, li.status, li.extension_count, l.user_id AS loan_user_id
      FROM public.loan_items li
      JOIN public.loans l ON l.id = li.loan_id
      WHERE li.id = ${parsed.data.loanItemId}
      LIMIT 1
    `;

    const item = rows[0];
    if (!item) {
      return { success: false, error: 'Item peminjaman tidak ditemukan.' };
    }

    if (item.loan_user_id !== auth.user.id && auth.profile.role !== 'admin') {
      return {
        success: false,
        error: 'Anda tidak memiliki akses untuk memperpanjang buku ini.',
      };
    }

    if (item.status !== 'borrowed') {
      return {
        success: false,
        error: 'Hanya buku berstatus sedang dipinjam yang dapat diperpanjang.',
      };
    }

    if (item.extension_count >= CIRCULATION_RULES.MAX_EXTENSIONS) {
      return {
        success: false,
        error: `Buku ini sudah mencapai batas maksimal perpanjangan (${CIRCULATION_RULES.MAX_EXTENSIONS} kali).`,
      };
    }

    if (diffWibCalendarDays(item.due_date, new Date()) < 0) {
      return {
        success: false,
        error: 'Buku yang sudah melewati batas waktu tidak dapat diperpanjang secara mandiri. Harap kembalikan ke loket.',
      };
    }

    // Catatan: Pengecekan antrean waitlist dinonaktifkan sementara hingga UI waitlist tersedia.

    const oldDue = new Date(item.due_date);
    const newDue = addWibCalendarDaysEndOfDay(
      oldDue,
      CIRCULATION_RULES.EXTENSION_DAYS
    );

    const updated = await queryRows<{ id: string }>`
      UPDATE public.loan_items
      SET due_date = ${newDue.toISOString()},
          extension_count = extension_count + 1
      WHERE id = ${item.id}
        AND status = 'borrowed'
        AND extension_count < ${CIRCULATION_RULES.MAX_EXTENSIONS}
      RETURNING id
    `;

    if (updated.length === 0) {
      return {
        success: false,
        error: 'Buku ini sudah diperpanjang atau statusnya telah berubah.',
      };
    }

    await sql`
      INSERT INTO public.loan_extensions (
        loan_item_id,
        user_id,
        status,
        old_due_date,
        new_due_date,
        processed_at,
        requested_at
      ) VALUES (
        ${item.id},
        ${item.loan_user_id},
        'auto_approved',
        ${oldDue.toISOString()},
        ${newDue.toISOString()},
        now(),
        now()
      )
    `;

    revalidatePath(`/loans/${item.loan_id}`);
    revalidatePath('/loans');
    revalidatePath('/admin/loans');

    return {
      success: true,
      newDueDate: newDue.toISOString(),
    };
  } catch (err: unknown) {
    return {
      success: false,
      error: toSafeActionError(
        err,
        'Gagal memproses perpanjangan buku.',
        'extendLoanItem'
      ),
    };
  }
}
