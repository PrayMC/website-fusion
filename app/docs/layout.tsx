import { ChevronLeftIcon } from 'lucide-react';
import Link from 'next/link';
import Popups from '@/components/Popups';
import TopBar from '@/components/TopBar';
import { t } from '@/lib/i18n';
import { currentLang } from '@/lib/server-lang';

/** The documents written in MDX (app/docs/**\/page.mdx): the site's top bar, the page as prose, a way back to the board. */
export default async function DocsLayout({ children }: { children: React.ReactNode }) {
  const lang = await currentLang();

  return (
    <>
      <TopBar lang={lang} />
      <main className="mx-auto max-w-3xl px-4 py-8">
        <Link href="/" className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeftIcon className="size-4" />
          {t(lang, 'title')}
        </Link>
        <article>{children}</article>
      </main>
      {/* the top bar's search opens players and matches here as on the board */}
      <Popups lang={lang} />
    </>
  );
}
