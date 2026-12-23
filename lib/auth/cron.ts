import { timingSafeEqual } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';

/**
 * Verifikasi Bearer token cron secara fail-closed dan constant-time.
 */
export function verifyCronAuthorization(request: NextRequest): NextResponse | null {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) {
    console.error('[Lexora Cron] CRON_SECRET belum dikonfigurasi.');
    return NextResponse.json(
      { error: 'Layanan cron belum dikonfigurasi dengan aman.' },
      { status: 503 }
    );
  }

  const expected = `Bearer ${secret}`;
  const provided = request.headers.get('authorization') ?? '';

  const expectedBuf = Buffer.from(expected, 'utf8');
  const providedBuf = Buffer.from(provided, 'utf8');

  if (
    expectedBuf.length !== providedBuf.length ||
    !timingSafeEqual(expectedBuf, providedBuf)
  ) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  return null;
}
