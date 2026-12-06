import assert from 'node:assert/strict';
import test from 'node:test';
import { docHref, fill, tree, validSlug } from './docs.ts';

test('validSlug takes what the docs table takes', () => {
  for (const slug of ['', 'pvp', 'pvp/ranked', 'season-2']) assert.equal(validSlug(slug), true, slug);
  for (const slug of ['/', 'pvp/', '/pvp', 'PvP', 'a b', 'a//b', '../admin', '규칙']) assert.equal(validSlug(slug), false, slug);
});

test('fill replaces only the names it is given', () => {
  const vars = { SERVER_NAME: 'Fusion' };
  assert.equal(fill('{SERVER_NAME} rules, {OTHER}, {lower}, {}', vars), 'Fusion rules, {OTHER}, {lower}, {}');
});

test('tree folds a group where its first page stands', () => {
  const row = (slug: string, group_title: string | null = null) => ({ slug, title: slug || 'root', group_title });
  assert.deepEqual(tree([row(''), row('pvp/ranked', 'PvP'), row('faq'), row('pvp/hct', 'PvP')]), [
    { href: '/docs', title: 'root' },
    { title: 'PvP', items: [{ href: '/docs/pvp/ranked', title: 'pvp/ranked' }, { href: '/docs/pvp/hct', title: 'pvp/hct' }] },
    { href: '/docs/faq', title: 'faq' },
  ]);
  assert.equal(docHref(''), '/docs');
});
