import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE_NAME, verifySessionToken } from './session';

const STATIC_ASSET_PATTERN = /\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|woff2?|ttf|map)$/i;

export async function updateSession(request: NextRequest) {
  const response = NextResponse.next({ request });

  const sessionCookie = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const sessionPayload = await verifySessionToken(sessionCookie);

  const activeRole = sessionPayload?.role ?? null;
  const pathname = request.nextUrl.pathname;
  const search = request.nextUrl.search;
  const fullDestination = `${pathname}${search}`;

  const isAuthRoute =
    pathname.startsWith('/login') ||
    pathname.startsWith('/register') ||
    pathname.startsWith('/forgot-password');

  const isStaticAsset = STATIC_ASSET_PATTERN.test(pathname);

  // /catalog sengaja tidak termasuk rute publik sesuai kebijakan akses Lexora
  const isPublicRoute =
    pathname === '/' ||
    isAuthRoute ||
    pathname.startsWith('/api/auth') ||
    pathname.startsWith('/api/cron') ||
    pathname.startsWith('/_next') ||
    isStaticAsset;

  // A. Belum login mencoba mengakses rute terproteksi
  if (!sessionPayload && !isPublicRoute) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    url.searchParams.set('redirectTo', fullDestination);
    return NextResponse.redirect(url);
  }

  // B. Sudah login mencoba mengakses halaman login/register/lupa-sandi
  if (sessionPayload && isAuthRoute) {
    const redirectPath = activeRole === 'admin' ? '/admin/dashboard' : '/dashboard';
    return NextResponse.redirect(new URL(redirectPath, request.url));
  }

  // C. Proteksi area admin (/admin/*)
  if (pathname.startsWith('/admin')) {
    if (!sessionPayload) {
      const url = request.nextUrl.clone();
      url.pathname = '/login';
      url.searchParams.set('redirectTo', fullDestination);
      return NextResponse.redirect(url);
    }

    if (activeRole !== 'admin') {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }

  return response;
}
