import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { docHref, type DocRow } from '@/lib/docs';
import { docVars, getSite } from '@/lib/site';
import { adminClient } from '@/lib/supabase';
import DocEditor from './DocEditor';

/** /admin/doc: a new rules page; /admin/doc?slug=pvp/ranked (?slug= for /docs itself): that page's editor. */
export default async function AdminDoc({ searchParams }: { searchParams: Promise<{ slug?: string; saved?: string }> }) {
  const supabase = await adminClient();
  if (!supabase) redirect('/login');
  const { slug, saved } = await searchParams;

  let doc: DocRow | null = null;
  if (typeof slug === 'string') {
    const { data, error } = await supabase.from('docs').select('*').eq('slug', slug).maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) notFound();
    doc = data;
  }

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-baseline gap-3">
        <h1 className="text-lg font-semibold">{doc ? doc.title : '새 문서'}</h1>
        {doc && <Link href={docHref(doc.slug)} className="text-sm text-muted-foreground underline underline-offset-4">{docHref(doc.slug)}</Link>}
      </div>
      {saved && <p role="status" className="rounded-md border px-3 py-2 text-sm">저장했습니다.</p>}
      {/* keyed by the page, so going from one to another starts from that page's text */}
      <DocEditor key={doc ? `edit:${doc.slug}` : 'new'} doc={doc} vars={docVars(await getSite())} />
    </div>
  );
}
