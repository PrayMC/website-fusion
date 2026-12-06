import Popups from '@/components/Popups';
import TopBar from '@/components/TopBar';
import { t } from '@/lib/i18n';
import { tree } from '@/lib/docs';
import { currentLang } from '@/lib/server-lang';
import { getDocs, getSite } from '@/lib/site';
import DocsNav from './DocsNav';

/** The rules pages (lib/site.ts): the site's top bar, a sidebar to move between them, the page as prose. */
export default async function DocsLayout({ children }: { children: React.ReactNode }) {
  const [lang, docs, site] = await Promise.all([currentLang(), getDocs(), getSite()]);

  return (
    <>
      <TopBar lang={lang} address={site.address} />
      {/* as wide as the top bar, so the sidebar lines up under its left edge */}
      <div className="mx-auto grid max-w-5xl gap-6 px-4 py-8 md:gap-8 md:grid-cols-[14rem_minmax(0,1fr)]">
        <DocsNav docs={tree(docs)} label={t(lang, 'rules')} closeLabel={t(lang, 'closeMenu')} />
        <main className="min-w-0 max-w-3xl">
          {/* the documents are written in Korean, whatever language the site around them is in */}
          <article lang="ko" className="break-words">{children}</article>
        </main>
      </div>
      {/* the top bar's search opens players and matches here as on the board */}
      <Popups lang={lang} />
    </>
  );
}
