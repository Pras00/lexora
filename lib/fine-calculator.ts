import type { DamageLevel } from '@/types';
import {
  CIRCULATION_RULES,
  DAMAGE_MULTIPLIERS,
} from '@/lib/constants/circulation';

export const DAILY_FINE_RATE = CIRCULATION_RULES.DAILY_FINE_RATE;
export { FINE_TYPE_LABELS } from '@/lib/constants/circulation';

/**
 * Menghitung denda keterlambatan buku.
 * Denda mulai berlaku H+1 setelah due date.
 */
export function calculateOverdueFine(
  dueDateInput: string | Date,
  returnDateInput: string | Date = new Date()
): {
  daysOverdue: number;
  fineAmount: number;
} {
  const dueDate = new Date(dueDateInput);
  const returnDate = new Date(returnDateInput);

  const due = Date.UTC(dueDate.getUTCFullYear(), dueDate.getUTCMonth(), dueDate.getUTCDate());
  const current = Date.UTC(
    returnDate.getUTCFullYear(),
    returnDate.getUTCMonth(),
    returnDate.getUTCDate()
  );

  const diffDays = Math.floor((current - due) / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) {
    return { daysOverdue: 0, fineAmount: 0 };
  }

  return {
    daysOverdue: diffDays,
    fineAmount: diffDays * DAILY_FINE_RATE,
  };
}

/**
 * Menghitung biaya ganti rugi fisik buku berdasarkan tingkat kerusakan.
 */
export function calculateDamageReplacementCost(
  bookPrice: number,
  level: DamageLevel
): number {
  const multiplier = DAMAGE_MULTIPLIERS[level] ?? 0;
  return Math.round(bookPrice * multiplier);
}
