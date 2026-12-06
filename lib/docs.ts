// The rules pages (the docs table) as the site lists and fills them. No imports: the tests run
// this file as it is.

export type DocRow = { slug: string; title: string; description: string; body: string; group_title: string | null; position: number };
export type Doc = { href: string; title: string };
export type DocGroup = { title: string; items: Doc[] };

/** '' (/docs itself) or lower-case words joined by "-" and "/": the table's own check, for a message before the save. */
export const validSlug = (slug: string) => slug === '' || /^[a-z0-9-]+(\/[a-z0-9-]+)*$/.test(slug);

export const docHref = (slug: string) => (slug ? `/docs/${slug}` : '/docs');

/** Fills the {NAMES} a page may use ({SERVER_NAME}); braces around anything else stay as written. */
export const fill = (text: string, vars: Record<string, string>) =>
  text.replace(/\{([A-Z_]+)\}/g, (whole, name) => (Object.hasOwn(vars, name) ? vars[name] : whole));

// shortcut: groups go one level deep, nest them if the rules ever need sub-sub-sections
/** The sidebar: the pages in their order, those of one group folded under its title where its first page stands. */
export function tree(rows: Pick<DocRow, 'slug' | 'title' | 'group_title'>[]): (Doc | DocGroup)[] {
  const entries: (Doc | DocGroup)[] = [];
  const groups = new Map<string, DocGroup>();
  for (const row of rows) {
    const doc = { href: docHref(row.slug), title: row.title };
    if (!row.group_title) {
      entries.push(doc);
    } else if (groups.has(row.group_title)) {
      groups.get(row.group_title)!.items.push(doc);
    } else {
      const group = { title: row.group_title, items: [doc] };
      groups.set(row.group_title, group);
      entries.push(group);
    }
  }
  return entries;
}
