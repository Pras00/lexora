import { NextResponse, type NextRequest } from 'next/server';
import { verifyCronAuthorization } from '@/lib/auth/cron';
import { processExpiredRequests } from '@/lib/services/request-expiry';

export async function GET(request: NextRequest) {
  const authError = verifyCronAuthorization(request);
  if (authError) return authError;

  try {
    const result = await processExpiredRequests();
    return NextResponse.json({
      success: true,
      processed_at: new Date().toISOString(),
      ...result,
    });
  } catch (err: unknown) {
    console.error('[Lexora Cron] Error in expire-requests:', err);
    return NextResponse.json({ error: 'Gagal memproses pengajuan kedaluwarsa.' }, { status: 500 });
  }
}
