import { createServerClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { SUPABASE_KEY, SUPABASE_URL } from './site';

// The admins' sign-in (Supabase Auth), its session kept in cookies. Who is an admin is app_metadata.role on the user,
// which only the project's owner can set; the tables' policies ask the same of every write.

type Cookie = { name: string; value: string; options?: Parameters<Awaited<ReturnType<typeof cookies>>['set']>[2] };

/** A client that reads the session from `getAll` and hands a refreshed one to `setAll`; null when Supabase isn't set up. */
export function sessionClient(getAll: () => { name: string; value: string }[], setAll: (cookies: Cookie[]) => void) {
  return SUPABASE_URL && SUPABASE_KEY ? createServerClient(SUPABASE_URL, SUPABASE_KEY, { cookies: { getAll, setAll } }) : null;
}

/** For a page or a Server Action. A page can't set cookies: proxy.ts refreshes the session before it renders. */
export async function serverClient() {
  const store = await cookies();
  return sessionClient(() => store.getAll(), list => {
    try {
      list.forEach(({ name, value, options }) => store.set(name, value, options));
    } catch {
      // rendering a page
    }
  });
}

/** Whether the session is an admin's: getClaims checks the token's signature, which a cookie alone doesn't prove. */
export async function isAdmin(supabase: SupabaseClient | null) {
  const claims = (await supabase?.auth.getClaims())?.data?.claims;
  return claims?.app_metadata?.role === 'admin';
}

/** The signed-in admin's client, or null for anyone else. */
export async function adminClient() {
  const supabase = await serverClient();
  return (await isAdmin(supabase)) ? supabase : null;
}
