import { NextResponse, type NextRequest } from 'next/server';
import { isAdmin, sessionClient } from '@/lib/supabase';

// A path with a broken % escape ("/api/players/%zz", "/img/item/%zz", "/og/match/%zz") fails Next's own decoding as a 500; answer it as
// the bad request it is
export async function proxy(request: NextRequest) {
  try {
    decodeURIComponent(request.nextUrl.pathname);
  } catch {
    return NextResponse.json({ error: 'bad request' }, { status: 400 });
  }
  if (request.nextUrl.pathname.startsWith('/admin')) return admin(request);
}

// /admin: keeps the session fresh (a page can't set cookies) and sends anyone but an admin to the sign-in. The pages
// and every Server Action check again themselves (app/admin)
async function admin(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabase = sessionClient(() => request.cookies.getAll(), list => {
    list.forEach(({ name, value }) => request.cookies.set(name, value));
    response = NextResponse.next({ request });
    list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
  });
  return (await isAdmin(supabase)) ? response : NextResponse.redirect(new URL('/login', request.url));
}

export const config = { matcher: ['/api/:path*', '/img/:path*', '/og/:path*', '/admin/:path*'] };
