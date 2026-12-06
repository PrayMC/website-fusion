import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { docHref } from '@/lib/docs';
import { adminClient } from '@/lib/supabase';
import { deleteDoc, saveSite } from '../actions';
import ConfirmButton from './ConfirmButton';

const LABEL = 'grid gap-1.5 text-sm font-medium';
const HEADING = 'mb-4 text-lg font-semibold';

// Korean time, whatever zone the server runs in: what the banner's end is typed and shown in
const kst = (iso: string) => new Date(Date.parse(iso) + 9 * 3_600_000).toISOString().slice(0, 16);

type Change = { id: number; at: string; email: string | null; table_name: string; action: string; old_row: Record<string, unknown> | null; new_row: Record<string, unknown> | null };

// "docs UPDATE pvp/ranked: title, body": the row's address and the columns that differ
function summary({ table_name, action, old_row, new_row }: Change) {
  const row = new_row ?? old_row ?? {};
  const changed = old_row && new_row ? Object.keys(new_row).filter(key => key !== 'updated_at' && JSON.stringify(old_row[key]) !== JSON.stringify(new_row[key])) : [];
  return [table_name, action, 'slug' in row && docHref(String(row.slug)), changed.length > 0 && `: ${changed.join(', ')}`].filter(Boolean).join(' ');
}

/** The banner, the settings, the rules pages and the latest changes, read fresh (not from the site's cache). */
export default async function Admin({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const supabase = await adminClient();
  if (!supabase) redirect('/login');
  const { saved, error } = await searchParams;

  const [settings, docs, log] = await Promise.all([
    supabase.from('site_settings').select('*').single(),
    supabase.from('docs').select('slug, title, group_title, position').order('position').order('slug'),
    supabase.from('audit_log').select('*').order('id', { ascending: false }).limit(30),
  ]);
  const failed = settings.error ?? docs.error ?? log.error;
  if (failed) throw new Error(failed.message);
  const site = settings.data;

  return (
    <div className="grid gap-12">
      {saved && <p role="status" className="rounded-md border px-3 py-2 text-sm">저장했습니다.</p>}
      {error && <p role="alert" className="rounded-md border border-destructive px-3 py-2 text-sm text-destructive">{error}</p>}

      <section>
        <h2 className={HEADING}>공지 배너와 사이트 설정</h2>
        <form action={saveSite} className="grid max-w-xl gap-4">
          <label className={LABEL}>
            배너 문구
            <Input name="banner_text" defaultValue={site.banner_text} maxLength={200} />
          </label>
          <label className="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" name="banner_on" defaultChecked={site.banner_on} className="size-4" />
            배너 표시
          </label>
          <label className={LABEL}>
            배너 종료 시각 (한국 시간, 비우면 계속 표시)
            <Input name="banner_until" type="datetime-local" defaultValue={site.banner_until ? kst(site.banner_until) : ''} />
          </label>
          <label className={LABEL}>
            서버 주소 (비우면 기본값)
            <Input name="server_address" defaultValue={site.server_address} maxLength={100} placeholder="play.example.com" />
          </label>
          <label className={LABEL}>
            Discord 초대 링크 (비우면 기본값)
            <Input name="discord_invite" type="url" defaultValue={site.discord_invite} pattern="https://.+" placeholder="https://discord.gg/..." />
          </label>
          <Button type="submit" className="justify-self-start">저장</Button>
        </form>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">규칙 문서</h2>
          <Link href="/admin/doc" className={buttonVariants({ variant: 'outline', size: 'sm' })}>문서 추가</Link>
        </div>
        <ul className="divide-y rounded-md border">
          {(docs.data ?? []).map(doc => (
            <li key={doc.slug} className="flex items-center gap-3 px-3 py-2 text-sm">
              <Link href={`/admin/doc?${new URLSearchParams({ slug: doc.slug })}`} className="font-medium underline-offset-4 hover:underline">{doc.title}</Link>
              <span className="text-muted-foreground">{docHref(doc.slug)}{doc.group_title && ` · ${doc.group_title}`} · 순서 {doc.position}</span>
              {/* /docs itself stays: the top bar links to it */}
              {doc.slug && (
                <form action={deleteDoc} className="ml-auto">
                  <input type="hidden" name="slug" value={doc.slug} />
                  <ConfirmButton question={`"${doc.title}" 문서를 삭제할까요? 되돌릴 수 없습니다.`}>삭제</ConfirmButton>
                </form>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className={HEADING}>최근 변경</h2>
        <ul className="grid gap-1 text-sm">
          {(log.data as Change[]).map(change => (
            <li key={change.id} className="flex flex-wrap gap-x-3">
              <time dateTime={change.at} className="text-muted-foreground tabular-nums">{kst(change.at).replace('T', ' ')}</time>
              <span>{change.email ?? '(사이트 밖에서 변경)'}</span>
              <span className="text-muted-foreground">{summary(change)}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
