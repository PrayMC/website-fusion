// The documents in the sidebar beside each one, in this order: a new app/docs/<name>/page.mdx gets a line here.
// A group folds its pages under one title, e.g.
//   { title: 'PvP', items: [{ href: '/docs/pvp/ranked', title: '랭크 매치' }, { href: '/docs/pvp/hct', title: 'HCT' }] },
// shortcut: groups go one level deep, nest them if the rules ever need sub-sub-sections

export type Doc = { href: string; title: string };
export type DocGroup = { title: string; items: Doc[] };

export const DOCS: (Doc | DocGroup)[] = [
  { href: '/docs', title: '서버 규칙' },
];
