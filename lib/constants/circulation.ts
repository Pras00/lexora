import type { DamageLevel } from '@/types';

export const CIRCULATION_RULES = {
  MAX_ACTIVE_BOOKS: 5,
  LOAN_DURATION_DAYS: 14,
  EXTENSION_DAYS: 7,
  MAX_EXTENSIONS: 1,
  PICKUP_WORKING_DAYS: 2,
  VERIFICATION_WORKING_DAYS: 2,
  DAILY_FINE_RATE: 1000,
  MAX_NO_SHOW_BEFORE_SUSPEND: 3,
  SUSPENSION_DAYS: 7,
  CLOSING_HOUR_WIB: 16,
  CLOSING_MINUTE_WIB: 30,
  OPERATING_HOURS_LABEL: 'Senin–Jumat, 08.00–16.30 WIB',
  COLLECTION_DISPLAY_LABEL: '500+ koleksi fisik',
} as const;

export const DAMAGE_MULTIPLIERS: Record<DamageLevel, number> = {
  none: 0,
  minor: 0.5,
  major: 1.5,
  lost: 2.0,
};

export const DAMAGE_LEVEL_LABELS: Record<DamageLevel, string> = {
  none: 'Baik / Utuh',
  minor: 'Rusak Ringan',
  major: 'Rusak Berat',
  lost: 'Hilang',
};

export const FINE_TYPE_LABELS: Record<string, string> = {
  overdue: 'Keterlambatan (Rp 1.000/hari)',
  damage_minor: 'Kerusakan Ringan (50% harga buku)',
  damage_major: 'Kerusakan Berat (150% harga buku)',
  lost: 'Buku Hilang (200% harga buku)',
};
