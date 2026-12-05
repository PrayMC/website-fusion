import Popups from '@/components/Popups';
import TopBar from '@/components/TopBar';
import { t } from '@/lib/i18n';
import { currentLang } from '@/lib/server-lang';
import DocsNav from './DocsNav';

/** The documents written in MDX (app/docs/**\/page.mdx): the site's top bar, a row to move between them, the page as prose. */
export default async function DocsLayout({ children }: { children: React.ReactNode }) {
  const lang = await currentLang();

  return (
    <>
      <TopBar lang={lang} />
      <main className="mx-auto max-w-3xl px-4 py-8">
        <DocsNav label={t(lang, 'rules')} />
        <article>{children}</article>
      </main>
      {/* the top bar's search opens players and matches here as on the board */}
      <Popups lang={lang} />
    </>
  );
}
