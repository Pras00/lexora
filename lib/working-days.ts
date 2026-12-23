import { CIRCULATION_RULES } from '@/lib/constants/circulation';

const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;

/**
 * Menghitung tenggat waktu pengambilan (pickup deadline) berdasarkan hari kerja WIB (UTC+7).
 * Hari kerja: Senin–Jumat, berakhir pada pukul 16:30 WIB terlepas dari timezone server.
 */
export function calculatePickupDeadline(
  startDate: Date = new Date(),
  workingDaysCount: number = CIRCULATION_RULES.PICKUP_WORKING_DAYS
): Date {
  // Geser ke kalender WIB (UTC+7) menggunakan API UTC agar konsisten di server UTC (Vercel) maupun lokal
  const wibDate = new Date(startDate.getTime() + WIB_OFFSET_MS);
  let addedDays = 0;

  while (addedDays < workingDaysCount) {
    wibDate.setUTCDate(wibDate.getUTCDate() + 1);
    const dayOfWeek = wibDate.getUTCDay(); // 0 = Minggu, 6 = Sabtu
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      addedDays++;
    }
  }

  wibDate.setUTCHours(
    CIRCULATION_RULES.CLOSING_HOUR_WIB,
    CIRCULATION_RULES.CLOSING_MINUTE_WIB,
    0,
    0
  );

  // Kembalikan ke instant UTC sebenarnya
  return new Date(wibDate.getTime() - WIB_OFFSET_MS);
}

/**
 * Menghitung batas waktu verifikasi pustakawan berdasarkan hari kerja operasional WIB.
 */
export function calculateVerificationDeadline(
  startDate: Date = new Date(),
  workingDaysCount: number = CIRCULATION_RULES.VERIFICATION_WORKING_DAYS
): Date {
  return calculatePickupDeadline(startDate, workingDaysCount);
}
