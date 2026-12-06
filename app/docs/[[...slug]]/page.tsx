import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Markdown from '@/components/Markdown';
import { fill } from '@/lib/docs';
import { docVars, getDocs, getSite } from '@/lib/site';
import { pageMetadata, SERVER_NAME } from '@/lib/utils';

type Props = { params: Promise<{ slug?: string[] }> };

// /docs is the page with the empty slug, /docs/pvp/ranked the one with "pvp/ranked"
async function find({ params }: Props) {
  const slug = (await params).slug?.join('/') ?? '';
  const [docs, site] = await Promise.all([getDocs(), getSite()]);
  return { doc: docs.find(doc => doc.slug === slug), vars: docVars(site) };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { doc, vars } = await find(props);
  return doc ? pageMetadata(`${doc.title} · ${SERVER_NAME}`, fill(doc.description, vars), '/og') : {};
}

/** A rules page, written at /admin and kept in Supabase (lib/site.ts). */
export default async function DocPage(props: Props) {
  const { doc, vars } = await find(props);
  if (!doc) notFound();
  return <Markdown>{fill(doc.body, vars)}</Markdown>;
}
