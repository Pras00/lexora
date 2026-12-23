import { NextResponse, type NextRequest } from 'next/server';
import {
  SESSION_COOKIE_NAME,
  getSessionCookieOptions,
  signSessionToken,
  type SessionPayload,
} from '@/lib/auth';
import { queryRows } from '@/lib/db/neon';
import { loginSchema } from '@/lib/validations/auth.schema';
import type { UserRole, UserStatus } from '@/types';

interface LoginUserRow {
  id: string;
  email: string;
  role: UserRole;
  full_name: string;
  member_number: string;
  status: UserStatus;
}

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    const validated = loginSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        {
          success: false,
          error: validated.error.issues[0]?.message || 'Email dan kata sandi wajib diisi.',
        },
        { status: 400 }
      );
    }

    const trimmedEmail = validated.data.email.trim().toLowerCase();
    const { password } = validated.data;

    if (!process.env.DATABASE_URL) {
      return NextResponse.json(
        {
          success: false,
          error: 'Layanan database autentikasi belum tersedia.',
        },
        { status: 503 }
      );
    }

    // Autentikasi ketat melalui PostgreSQL pgcrypto (tanpa fallback plaintext!)
    const rows = await queryRows<LoginUserRow>`
      SELECT id, email, role, full_name, member_number, status
      FROM public.profiles
      WHERE email = ${trimmedEmail}
        AND password_hash IS NOT NULL
        AND password_hash = crypt(${password}, password_hash)
      LIMIT 1
    `;

    const user = rows[0];
    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: 'Email atau kata sandi yang Anda masukkan salah.',
        },
        { status: 401 }
      );
    }

    if (user.status === 'blocked') {
      return NextResponse.json(
        {
          success: false,
          error: 'Akun Anda sedang diblokir. Silakan hubungi pustakawan di loket sirkulasi.',
        },
        { status: 403 }
      );
    }

    const payload: SessionPayload = {
      id: user.id,
      email: user.email,
      role: user.role,
      full_name: user.full_name,
      member_number: user.member_number,
    };

    const signedToken = await signSessionToken(payload);
    if (!signedToken) {
      return NextResponse.json(
        {
          success: false,
          error: 'Konfigurasi keamanan sesi server belum siap. Hubungi administrator.',
        },
        { status: 500 }
      );
    }

    const redirectPath =
      payload.role === 'admin' ? '/admin/dashboard' : '/dashboard';

    const res = NextResponse.json({
      success: true,
      redirectPath,
    });

    res.cookies.set(SESSION_COOKIE_NAME, signedToken, getSessionCookieOptions());
    return res;
  } catch (error) {
    console.error('[Lexora Auth] Unhandled login error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Terjadi kesalahan sistem saat memproses login.',
      },
      { status: 500 }
    );
  }
}
