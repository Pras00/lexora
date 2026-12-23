import { NextResponse, type NextRequest } from 'next/server';
import { verifyCronAuthorization } from '@/lib/auth/cron';
import { queryRows, sql } from '@/lib/db/neon';
import { calculateOverdueFine } from '@/lib/fine-calculator';

interface OverdueItemRow {
  id: string;
  loan_id: string;
  due_date: string;
  user_id: string;
}

async function syncOverdueFineForItem(item: OverdueItemRow, now: Date): Promise<void> {
  const { daysOverdue, fineAmount } = calculateOverdueFine(item.due_date, now);
  if (fineAmount <= 0) return;

  const existingFines = await queryRows<{ id: string }>`
    SELECT id
    FROM public.fines
    WHERE loan_item_id = ${item.id} AND type = 'overdue'
    LIMIT 1
  `;

  if (existingFines[0]) {
    await sql`
      UPDATE public.fines
      SET amount = ${fineAmount},
          days_overdue = ${daysOverdue}
      WHERE id = ${existingFines[0].id}
        AND status = 'unpaid'
    `;
  } else {
    await sql`
      INSERT INTO public.fines (
        loan_item_id,
        user_id,
        type,
        amount,
        days_overdue,
        status
      ) VALUES (
        ${item.id},
        ${item.user_id},
        'overdue',
        ${fineAmount},
        ${daysOverdue},
        'unpaid'
      )
    `;
  }
}

export async function GET(request: NextRequest) {
  const authError = verifyCronAuthorization(request);
  if (authError) return authError;

  try {
    const now = new Date();
    const nowIso = now.toISOString();

    // Ambil item borrowed DAN overdue agar denda harian terus terbarui setelah Hari ke-1
    const overdueItems = await queryRows<OverdueItemRow>`
      SELECT li.id, li.loan_id, li.due_date, l.user_id
      FROM public.loan_items li
      JOIN public.loans l ON l.id = li.loan_id
      WHERE li.status IN ('borrowed', 'overdue')
        AND li.due_date < ${nowIso}
    `;

    if (overdueItems.length > 0) {
      const itemIds = overdueItems.map((item) => item.id);
      const loanIds = Array.from(new Set(overdueItems.map((item) => item.loan_id)));

      await sql`
        UPDATE public.loan_items
        SET status = 'overdue'
        WHERE id = ANY(${itemIds}::uuid[])
          AND status = 'borrowed'
      `;

      await sql`
        UPDATE public.loans
        SET status = 'overdue'
        WHERE id = ANY(${loanIds}::uuid[])
          AND status = 'active'
      `;

      await Promise.all(
        overdueItems.map((item) => syncOverdueFineForItem(item, now))
      );
    }

    return NextResponse.json({
      success: true,
      markedOverdueCount: overdueItems.length,
    });
  } catch (err: unknown) {
    console.error('[Lexora Cron] Error in mark-overdue:', err);
    return NextResponse.json(
      { error: 'Gagal memperbarui status keterlambatan dan denda.' },
      { status: 500 }
    );
  }
}
