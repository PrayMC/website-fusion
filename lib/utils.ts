import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** The server's name, shown in the top bar, titles and preview cards. || : a blank NEXT_PUBLIC_SERVER_NAME= too */
export const SERVER_NAME = process.env.NEXT_PUBLIC_SERVER_NAME || 'Fusion';

// the server's Discord, linked from the board's footer and the rules
export const DISCORD_INVITE = 'https://discord.gg/aTCD3aXPND';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
