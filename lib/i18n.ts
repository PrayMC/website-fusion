import en from '@/messages/en.json';
import ko from '@/messages/ko.json';
import zh from '@/messages/zh.json';
import { DEFAULT_LANG, LOCALES, type Lang } from '@/lib/langs';

export type { Lang } from '@/lib/langs';

const messages: Record<Lang, unknown> = { en, ko, zh };

const lookup = (lang: Lang, key: string) =>
  key.split('.').reduce<unknown>((node, part) => (node as Record<string, unknown> | undefined)?.[part], messages[lang]);

/**
 * Looks up a dotted key ("tiers.GOLD") and fills its {placeholders}. A key a language lacks comes from English; one
 * English lacks too comes back as the key.
 */
export function t(lang: Lang, key: string, vars: Record<string, string | number> = {}): string {
  const found = lookup(lang, key) ?? lookup(DEFAULT_LANG, key);
  const text = typeof found === 'string' ? found : key.split('.').pop()!;
  return text.replace(/\{(\w+)\}/g, (_, name) => String(vars[name] ?? `{${name}}`));
}

/** Wins as a whole percent of the games played, 0 before the first. */
export const winRate = (wins: number, losses: number) => (wins + losses ? Math.round((wins / (wins + losses)) * 100) : 0);

/** Kills per death to two places; no deaths counts as one. */
export const kd = (kills: number, deaths: number) => (kills / Math.max(deaths, 1)).toFixed(2);

/** Teams with the winners first, the rest in their order, as the popup and the card list them. */
export const winnersFirst = <T extends { won: boolean | null }>(teams: T[]) => [...teams].sort((a, b) => Number(b.won) - Number(a.won));

/** A match's size: every player of a party FFA (3+ teams), else each side's count. */
export const matchSize = (teams: { players: unknown[] }[]): { ffa: number } | { a: number; b: number } =>
  teams.length > 2
    ? { ffa: teams.reduce((n, team) => n + team.players.length, 0) }
    : { a: teams[0]?.players.length ?? 0, b: teams[1]?.players.length ?? 0 };

/** An Elo change with its sign, a real minus for a loss: +12, −7. */
export const signed = (change: number) => `${change >= 0 ? '+' : '−'}${Math.abs(change)}`;

export const formatNumber = (lang: Lang, n: number) => n.toLocaleString(LOCALES[lang]);

export const formatDate = (lang: Lang, at: number, options: Intl.DateTimeFormatOptions) => new Date(at).toLocaleString(LOCALES[lang], options);
