import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export const WIB_TIME_ZONE = 'Asia/Jakarta';

export function formatDate(dateInput: string | Date | null | undefined): string {
  if (!dateInput) return '-';
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: WIB_TIME_ZONE,
  }).format(date);
}

export function formatTime(dateInput: string | Date | null | undefined): string {
  if (!dateInput) return '-';
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: WIB_TIME_ZONE,
  }).format(date);
}

export function formatDateTime(dateInput: string | Date | null | undefined): string {
  if (!dateInput) return '-';
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: WIB_TIME_ZONE,
  }).format(date);
}

/**
 * Menghitung selisih hari kalender dalam zona waktu WIB (UTC+7).
 * Nilai > 0 berarti target hari masih di masa depan, 0 = hari ini, < 0 = lewat.
 */
export function diffWibCalendarDays(
  targetInput: string | Date,
  baseInput: string | Date = new Date()
): number {
  const target = new Date(targetInput);
  const base = new Date(baseInput);
  const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;
  const targetWib = new Date(target.getTime() + WIB_OFFSET_MS);
  const baseWib = new Date(base.getTime() + WIB_OFFSET_MS);
  const targetUtcDay = Date.UTC(
    targetWib.getUTCFullYear(),
    targetWib.getUTCMonth(),
    targetWib.getUTCDate()
  );
  const baseUtcDay = Date.UTC(
    baseWib.getUTCFullYear(),
    baseWib.getUTCMonth(),
    baseWib.getUTCDate()
  );
  return Math.round((targetUtcDay - baseUtcDay) / (1000 * 60 * 60 * 24));
}

/**
 * Mengembalikan akhir hari (23:59:59.999 WIB) setelah menambah sejumlah hari kalender dari tanggal mulai.
 */
export function addWibCalendarDaysEndOfDay(
  startInput: Date,
  days: number
): Date {
  const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;
  const startWib = new Date(startInput.getTime() + WIB_OFFSET_MS);
  const endUtcMs =
    Date.UTC(
      startWib.getUTCFullYear(),
      startWib.getUTCMonth(),
      startWib.getUTCDate() + days,
      23,
      59,
      59,
      999
    ) - WIB_OFFSET_MS;
  return new Date(endUtcMs);
}
