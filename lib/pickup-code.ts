import { randomInt } from 'node:crypto';

/**
 * Menghasilkan kode pickup unik format LIB-XXXXXX menggunakan CSPRNG (`crypto.randomInt`).
 * Menghindari karakter ambigu (0, O, 1, I).
 */
export function generatePickupCode(): string {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars[randomInt(0, chars.length)];
  }
  return `LIB-${result}`;
}
