import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { headers } from 'next/headers';
import { currentLang } from '@/lib/server-lang';
import { THEME_COLORS, THEME_KEY } from '@/lib/theme';
import { SERVER_NAME } from '@/lib/utils';
import './globals.css';

// LINE Seed Sans KR (https://seed.line.me, release 2023.09.06, OFL, app/fonts/LICENSE): Latin and Hangul; the Chinese
// locale falls back to the system font. ~0.5MB a weight, so not preloaded
const lineSeed = localFont({
  src: [{ path: './fonts/LINESeedKR-Rg.woff2', weight: '400' }, { path: './fonts/LINESeedKR-Bd.woff2', weight: '700' }],
  preload: false,
  variable: '--font-line-seed',
});

/**
 * The site's title, and the address it's reached under, so the pages' relative card URLs (app/page.tsx, app/docs)
 * work from wherever a chat app fetches them.
 */
export async function generateMetadata(): Promise<Metadata> {
  const head = await headers();
  // the first of each: a chain of proxies lists theirs ("https,http"). Without a base (a Host no URL can be made of,
  // a protocol other than http or https) Next makes the cards' addresses from its own: Vercel's production address,
  // else localhost
  const first = (name: string) => head.get(name)?.split(',')[0].trim();
  const protocol = first('x-forwarded-proto') || 'http';
  let base: URL | undefined;
  try {
    if (/^https?$/i.test(protocol)) base = new URL(`${protocol}://${first('x-forwarded-host') || head.get('host')}`);
  } catch {}
  return { title: SERVER_NAME, metadataBase: base };
}

// the saved theme, else the device's, before the first paint, so a dark-mode visitor never sees a white flash; and
// the browser's bars in its background color. The meta is made here: where React puts one in <head> isn't certain to
// be before this script
const themeScript = `try{var t=localStorage.getItem(${JSON.stringify(THEME_KEY)}),d=t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.classList.toggle('dark',d);var m=document.createElement('meta');m.name='theme-color';m.content=d?${JSON.stringify(THEME_COLORS.dark)}:${JSON.stringify(THEME_COLORS.light)};document.head.appendChild(m)}catch(e){}`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await currentLang();

  return (
    <html lang={lang} className={lineSeed.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh font-sans">{children}</body>
    </html>
  );
}
