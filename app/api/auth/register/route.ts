import { NextResponse, type NextRequest } from 'next/server';
import { queryRows, sql } from '@/lib/db/neon';
import { toSafeActionError } from '@/lib/db/errors';
import { registerSchema } from '@/lib/validations/auth.schema';

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    const validated = registerSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        {
          success: false,
          error: validated.error.issues[0]?.message || 'Data pendaftaran tidak valid.',
        },
        { status: 400 }
      );
    }

    const { fullName, email, password, phone } = validated.data;
    const trimmedEmail = email.trim().toLowerCase();

    const existing = await queryRows<{ id: string }>`
      SELECT id FROM public.profiles WHERE email = ${trimmedEmail} LIMIT 1
    `;

    if (existing.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'Email ini sudah terdaftar. Silakan gunakan email lain atau masuk.',
        },
        { status: 409 }
      );
    }

    // Gunakan sequence PostgreSQL agar aman dari race condition pendaftaran bersamaan
    await sql`
      INSERT INTO public.profiles (
        full_name,
        role,
        member_number,
        phone,
        email,
        password_hash,
        status,
        no_show_count,
        created_at,
        updated_at
      ) VALUES (
        ${fullName.trim()},
        'member',
        'LX-' || LPAD(nextval('member_number_seq')::TEXT, 4, '0'),
        ${phone?.trim() || null},
        ${trimmedEmail},
        crypt(${password}, gen_salt('bf')),
        'active',
        0,
        now(),
        now()
      )
    `;

    return NextResponse.json({
      success: true,
      message: 'Pendaftaran berhasil! Akun Anda telah aktif.',
    });
  } catch (err: unknown) {
    const message = toSafeActionError(
      err,
      'Terjadi kesalahan sistem saat mendaftar. Silakan coba lagi.',
      'api/auth/register'
    );
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
