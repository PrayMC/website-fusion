import assert from 'node:assert/strict';
import test from 'node:test';
import { popupHref } from './popup-address.ts';

const at = (address: string) => {
  const url = new URL(address, 'https://site.test');
  (globalThis as { location?: unknown }).location = { pathname: url.pathname, search: url.search };
};

test('popupHref keeps the board, sets the popups and drops closed ones', () => {
  at('/?kit=sword&page=2');
  assert.equal(popupHref({ player: 'u1', match: null }), '?kit=sword&page=2&player=u1');
  at('/?kit=sword&player=u1');
  assert.equal(popupHref({ player: 'u1', match: 'm1' }), '?kit=sword&player=u1&match=m1');
  assert.equal(popupHref({ player: null, match: null }), '?kit=sword');
});

test('popupHref with nothing left is the bare path, so the docs stay the docs', () => {
  at('/docs?player=u1');
  assert.equal(popupHref({ player: null, match: null }), '/docs');
  at('/?match=m1');
  assert.equal(popupHref({ player: null, match: null }), '/');
});
