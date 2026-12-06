'use server';

import { updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { validSlug } from '@/lib/docs';
import { SITE_TAG } from '@/lib/site';
import { adminClient, isAdmin, serverClient } from '@/lib/supabase';

// What /admin does. Each write asks for the admin again (proxy.ts only covers the pages' addresses), and the tables'
// policies refuse anyone else whatever this file does.

const NOTHING = '바뀐 행이 없습니다. 이미 삭제됐거나 권한이 없습니다.';

const text = (form: FormData, name: string) => String(form.get(name) ?? '').trim();

async function admin() {
  const supabase = await adminClient();
  if (!supabase) redirect('/login');
  return supabase;
}

export async function login(form: FormData) {
  const supabase = await serverClient();
  const failed = !supabase || (await supabase.auth.signInWithPassword({ email: text(form, 'email'), password: String(form.get('password') ?? '') })).error;
  if (failed) redirect('/login?error=1');
  // an account that isn't an admin's has nothing to sign in to: no session is left behind
  if (!(await isAdmin(supabase))) {
    await supabase.auth.signOut();
    redirect('/login?error=1');
  }
  redirect('/admin');
}

export async function logout() {
  await (await serverClient())?.auth.signOut();
  redirect('/login');
}

/** The banner and the settings. banner_until comes from a datetime-local field, read as Korean time (admin/page.tsx). */
export async function saveSite(form: FormData) {
  const supabase = await admin();
  const until = text(form, 'banner_until');
  if (until && !/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(until)) redirect(`/admin?error=${encodeURIComponent('종료 시각을 읽을 수 없습니다.')}`);
  // .select(): a write that reached no row (the policies let it through as nothing) is no error to PostgREST
  const { data, error } = await supabase.from('site_settings').update({
    banner_text: text(form, 'banner_text'),
    banner_on: form.get('banner_on') === 'on',
    banner_until: until ? new Date(`${until}:00+09:00`).toISOString() : null,
    server_address: text(form, 'server_address'),
    discord_invite: text(form, 'discord_invite'),
  }).eq('id', true).select('id');
  if (error || !data.length) redirect(`/admin?error=${encodeURIComponent(error?.message ?? NOTHING)}`);
  updateTag(SITE_TAG);
  redirect('/admin?saved=1');
}

/** Adds a rules page, or saves the one named by `original` (its address stays). Returns what went wrong. */
export async function saveDoc(_: string | null, form: FormData): Promise<string | null> {
  const supabase = await admin();
  const original = form.get('original');
  const slug = typeof original === 'string' ? original : text(form, 'slug');
  if (!validSlug(slug)) return '주소에는 영문 소문자, 숫자, "-"와 "/"만 쓸 수 있습니다.';
  const title = text(form, 'title');
  if (!title) return '제목을 입력해 주세요.';

  const row = {
    title,
    description: text(form, 'description'),
    body: String(form.get('body') ?? ''),
    group_title: text(form, 'group_title') || null,
    position: Math.trunc(Number(form.get('position'))) || 0,
    updated_at: new Date().toISOString(),
  };
  const { data, error } = typeof original === 'string'
    ? await supabase.from('docs').update(row).eq('slug', slug).select('slug')
    : await supabase.from('docs').insert({ slug, ...row }).select('slug');
  if (error) return error.code === '23505' ? '이미 있는 주소입니다.' : `저장하지 못했습니다: ${error.message}`;
  // another admin deleted the page meanwhile: the text stays in the editor to be saved as a new page
  if (!data.length) return `저장하지 못했습니다: ${NOTHING}`;
  updateTag(SITE_TAG);
  redirect(`/admin/doc?${new URLSearchParams({ slug, saved: '1' })}`);
}

export async function deleteDoc(form: FormData) {
  const supabase = await admin();
  const { data, error } = await supabase.from('docs').delete().eq('slug', text(form, 'slug')).select('slug');
  if (error || !data.length) redirect(`/admin?error=${encodeURIComponent(error?.message ?? NOTHING)}`);
  updateTag(SITE_TAG);
  redirect('/admin?saved=1');
}
