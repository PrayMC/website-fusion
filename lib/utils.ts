import { clsx, type ClassValue } from 'clsx';
import type { Metadata } from 'next';
import { twMerge } from 'tailwind-merge';

/** The server's name, shown in the top bar, titles and preview cards. || : a blank NEXT_PUBLIC_SERVER_NAME= too */
export const SERVER_NAME = process.env.NEXT_PUBLIC_SERVER_NAME || 'Fusion';

// the server's Discord, linked from the board's footer and the rules, unless /admin sets another (lib/site.ts)
export const DISCORD_INVITE = 'https://discord.gg/aTCD3aXPND';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** A page's title, description and preview card (app/og/...); the card's address is relative (app/layout.tsx). */
export const pageMetadata = (title: string, description: string, image: string): Metadata => ({
  title,
  description,
  openGraph: { title, description, siteName: SERVER_NAME, images: [{ url: image, width: 1200, height: 630 }] },
  twitter: { card: 'summary_large_image', title, description, images: [image] },
});
