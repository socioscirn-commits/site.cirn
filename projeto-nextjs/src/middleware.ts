import { NextResponse, type NextRequest } from 'next/server';
import { jwtVerify } from 'jose';
export async function middleware(req: NextRequest) {
  const p = req.nextUrl.pathname; if (p === '/admin/login' || p === '/admin/verificar' || p.startsWith('/admin/recuperar')) return NextResponse.next();
  try { await jwtVerify(req.cookies.get('cirn_session')?.value ?? '', new TextEncoder().encode(process.env.AUTH_SECRET!)); return NextResponse.next(); }
  catch { return NextResponse.redirect(new URL('/admin/login', req.url)); }
}
export const config = { matcher: ['/admin/:path*'] };
