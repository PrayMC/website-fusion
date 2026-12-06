import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { currentLang } from '@/lib/server-lang';
import { getSite } from '@/lib/site';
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

// the pages' relative card URLs (app/page.tsx, app/docs) are made absolute by Next from Vercel's production address
// (VERCEL_PROJECT_PRODUCTION_URL), never from a request's headers, which anyone can set
export const metadata: Metadata = { title: SERVER_NAME };

// the saved theme, else the device's, before the first paint, so a dark-mode visitor never sees a white flash; and
// the browser's bars in its background color. The meta is made here: where React puts one in <head> isn't certain to
// be before this script
const themeScript = `try{var t=localStorage.getItem(${JSON.stringify(THEME_KEY)}),d=t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.classList.toggle('dark',d);var m=document.createElement('meta');m.name='theme-color';m.content=d?${JSON.stringify(THEME_COLORS.dark)}:${JSON.stringify(THEME_COLORS.light)};document.head.appendChild(m)}catch(e){}`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [lang, site] = await Promise.all([currentLang(), getSite()]);

  return (
    <html lang={lang} className={lineSeed.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh font-sans">
        {/* the admins' notice (/admin), over every page */}
        {site.banner && <p role="status" className="border-b bg-accent px-4 py-2 text-center text-sm text-accent-foreground">{site.banner}</p>}
        {children}
      </body>
    </html>
  );
}
