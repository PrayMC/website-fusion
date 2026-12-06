import type { DocRow } from './docs';
import { SITE_SECONDS, TIMEOUT_MS } from './keep';
import { DISCORD_INVITE, SERVER_NAME } from './utils';

// What the admins edit at /admin, read as any visitor may (the tables' "everyone reads" policies): kept in Next's data
// cache under SITE_TAG, which a save there clears (app/admin/actions.ts). Without Supabase's address (.env.example)
// the site shows its built-in values.

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const SITE_TAG = 'site';

/** A table's rows by a PostgREST query ("docs?select=*"), or null when Supabase isn't set up. */
async function rows<T>(query: string): Promise<T[] | null> {
  if (!SUPABASE_URL || !SUPABASE_KEY) return null;
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${query}`, {
    headers: { apikey: SUPABASE_KEY },
    next: { revalidate: SITE_SECONDS, tags: [SITE_TAG] },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`Supabase answered ${res.status} for ${query}`);
  return res.json() as Promise<T[]>;
}

export type Site = { address: string; discord: string; banner: string | null };
type Settings = { banner_text: string; banner_on: boolean; banner_until: string | null; server_address: string; discord_invite: string };

/** The banner (null: none now) and the settings; the built-in ones if Supabase fails, so the boards still show. */
export async function getSite(): Promise<Site> {
  let row: Settings | undefined;
  try {
    row = (await rows<Settings>('site_settings?select=*'))?.[0];
  } catch (error) {
    console.error(error);
  }
  // the time is checked on each request: the row is kept longer than a banner may have left
  const shown = row?.banner_on && row.banner_text.trim() && (!row.banner_until || Date.parse(row.banner_until) > Date.now());
  return {
    address: row?.server_address || process.env.NEXT_PUBLIC_SERVER_ADDRESS || '',
    discord: row?.discord_invite || DISCORD_INVITE,
    banner: shown ? row!.banner_text : null,
  };
}

/** What a rules page may write in braces (lib/docs.ts fill). */
export const docVars = (site: Site) => ({ SERVER_NAME, DISCORD_INVITE: site.discord });

const BUILT_IN: DocRow = { slug: '', title: '서버 규칙', description: '', body: '# 서버 규칙\n\n{SERVER_NAME} 서버의 규칙은 Supabase를 연결하면 여기에 나옵니다.', group_title: null, position: 0 };

/** Every rules page, in the sidebar's order. */
export const getDocs = async (): Promise<DocRow[]> => (await rows<DocRow>('docs?select=*&order=position,slug')) ?? [BUILT_IN];
