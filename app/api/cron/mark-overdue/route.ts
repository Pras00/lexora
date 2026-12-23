import { NextResponse, type NextRequest } from 'next/server';
import { verifyCronAuthorization } from '@/lib/auth/cron';
import { markOverdueLoans } from '@/lib/services/circulation';

export async function GET(request: NextRequest) {
  const authError = verifyCronAuthorization(request);
  if (authError) return authError;

  const result = await markOverdueLoans();
  return NextResponse.json({
    success: true,
    markedOverdueCount: result.markedOverdueCount,
  });
}
