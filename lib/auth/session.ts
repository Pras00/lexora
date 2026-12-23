import type { UserRole } from '@/types';

export const SESSION_COOKIE_NAME = 'lexora_session';
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 hari

export interface SessionPayload {
  id: string;
  email: string;
  role: UserRole;
  full_name: string;
  member_number: string;
  exp?: number;
}

const DEV_FALLBACK_SECRET = 'lexora-dev-only-session-secret-change-in-production-32b';
let warnedDevSecret = false;

export function isDemoAuthEnabled(): boolean {
  return (
    process.env.NODE_ENV !== 'production' &&
    process.env.ENABLE_DEMO_AUTH === 'true'
  );
}

function getSessionSecret(): string | null {
  const configured = process.env.SESSION_SECRET?.trim();
  if (configured && configured.length >= 32) {
    return configured;
  }

  if (process.env.NODE_ENV === 'production') {
    console.error(
      '[Lexora Auth] SESSION_SECRET wajib disetel (minimal 32 karakter) di production.'
    );
    return null;
  }

  if (!warnedDevSecret) {
    warnedDevSecret = true;
    console.warn(
      '[Lexora Auth] SESSION_SECRET belum disetel; memakai secret lokal khusus development.'
    );
  }

  return DEV_FALLBACK_SECRET;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
}

function fromBase64Url(input: string): Uint8Array<ArrayBuffer> | null {
  try {
    const padded = input.replaceAll('-', '+').replaceAll('_', '/');
    const padLength = (4 - (padded.length % 4)) % 4;
    const binary = atob(padded + '='.repeat(padLength));
    const buffer = new ArrayBuffer(binary.length);
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

async function getHmacKey(secret: string, usage: 'sign' | 'verify'): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  return crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    [usage]
  );
}

export async function signSessionToken(
  payload: Omit<SessionPayload, 'exp'>
): Promise<string | null> {
  const secret = getSessionSecret();
  if (!secret) return null;

  const fullPayload: SessionPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS,
  };

  const encoder = new TextEncoder();
  const bodyB64 = toBase64Url(encoder.encode(JSON.stringify(fullPayload)));
  const key = await getHmacKey(secret, 'sign');
  const sigBuffer = await crypto.subtle.sign('HMAC', key, encoder.encode(bodyB64));
  const sigB64 = toBase64Url(new Uint8Array(sigBuffer));

  return `${bodyB64}.${sigB64}`;
}

export async function verifySessionToken(
  token?: string | null
): Promise<SessionPayload | null> {
  if (!token) return null;
  const secret = getSessionSecret();
  if (!secret) return null;

  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [bodyB64, sigB64] = parts;
  if (!bodyB64 || !sigB64) return null;

  const sigBytes = fromBase64Url(sigB64);
  if (!sigBytes) return null;

  try {
    const encoder = new TextEncoder();
    const key = await getHmacKey(secret, 'verify');
    const isValid = await crypto.subtle.verify(
      'HMAC',
      key,
      sigBytes,
      encoder.encode(bodyB64)
    );
    if (!isValid) return null;

    const bodyBytes = fromBase64Url(bodyB64);
    if (!bodyBytes) return null;

    const parsed = JSON.parse(new TextDecoder().decode(bodyBytes)) as Partial<SessionPayload>;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      typeof parsed.id !== 'string' ||
      typeof parsed.email !== 'string' ||
      (parsed.role !== 'admin' && parsed.role !== 'member')
    ) {
      return null;
    }

    if (typeof parsed.exp === 'number' && parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    return {
      id: parsed.id,
      email: parsed.email,
      role: parsed.role,
      full_name: typeof parsed.full_name === 'string' ? parsed.full_name : '',
      member_number: typeof parsed.member_number === 'string' ? parsed.member_number : '',
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}

export function getSessionCookieOptions(maxAge: number = SESSION_MAX_AGE_SECONDS) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge,
  };
}
