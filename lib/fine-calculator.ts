import type { DamageLevel } from '@/types';
import {
  CIRCULATION_RULES,
  DAMAGE_MULTIPLIERS,
} from '@/lib/constants/circulation';

export const DAILY_FINE_RATE = CIRCULATION_RULES.DAILY_FINE_RATE;
export { FINE_TYPE_LABELS } from '@/lib/constants/circulation';

const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;

function toWibCalendarUtcDay(input: string | Date): number {
  const date = new Date(input);
  const wib = new Date(date.getTime() + WIB_OFFSET_MS);
  return Date.UTC(wib.getUTCFullYear(), wib.getUTCMonth(), wib.getUTCDate());
}

/**
 * Menghitung denda keterlambatan buku berdasarkan tanggal kalender WIB (UTC+7).
 * Denda mulai berlaku H+1 setelah tanggal jatuh tempo WIB.
 */
export function calculateOverdueFine(
  dueDateInput: string | Date,
  returnDateInput: string | Date = new Date()
): {
  daysOverdue: number;
  fineAmount: number;
} {
  const due = toWibCalendarUtcDay(dueDateInput);
  const current = toWibCalendarUtcDay(returnDateInput);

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
