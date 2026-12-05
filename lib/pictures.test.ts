import assert from 'node:assert/strict';
import test from 'node:test';
import { pictures } from './pictures.ts';

const KNOWN = '35edb893-5f18-58de-e4d1-384d59288c5b';
const STRANGER = '00000000-0000-0000-0000-000000000001';
// a string body would otherwise be text/plain, which isn't a picture
const PNG = { 'Content-Type': 'image/png' };

// a backend that knows one player, and outside hosts with item/ textures for swords only and block/ ones for beacons,
// and a skin host answering skinStatus; every call is written down
function fakes(skinStatus = 200) {
  const backend: string[] = [];
  const outside: string[] = [];
  const serve = pictures({
    askBackend: async path => {
      backend.push(path);
      return new Response(null, { status: path.endsWith(KNOWN) ? 200 : 404 });
    },
    fetchPicture: async url => {
      outside.push(url);
      if (url.includes('mcheads.org')) return new Response(skinStatus === 200 ? 'png' : null, { status: skinStatus, headers: PNG });
      const found = url.endsWith('/item/diamond_sword.png') || url.endsWith('/block/beacon.png');
      return new Response(found ? 'png' : null, { status: found ? 200 : 404, headers: PNG });
    },
  });
  return { serve, backend, outside };
}

test('a skin is fetched and kept only for a player the server has seen', async () => {
  const { serve, backend, outside } = fakes();

  assert.equal((await serve('body', STRANGER)).status, 404);
  assert.equal((await serve('body', STRANGER)).status, 404);
  // a stranger is asked about every time (a no isn't kept, they may join), and never fetched
  assert.equal(backend.length, 2);
  assert.deepEqual(outside, []);

  const body = await serve('body', KNOWN);
  assert.equal(body.status, 200);
  assert.equal(await body.text(), 'png');
  assert.equal(body.headers.get('cache-control'), 'public, max-age=86400, s-maxage=86400');
  assert.equal((await serve('head', KNOWN)).status, 200);
  // a yes is kept: the backend is asked once
  assert.equal(backend.length, 3);
  assert.deepEqual(outside, [`https://api.mcheads.org/avatar/${KNOWN}/left/64`, `https://api.mcheads.org/head/${KNOWN}/22`]);

  // another spelling of the same UUID is sent to the one address, never fetched or kept under its own
  const upper = await serve('body', KNOWN.toUpperCase());
  assert.equal(upper.status, 308);
  assert.equal(upper.headers.get('location'), `/img/body/${KNOWN}`);
  assert.equal(backend.length, 3);
  assert.equal(outside.length, 2);
});

test('a skin host that refuses this server, or fails, sends the browser to it instead', async () => {
  const realError = console.error;
  console.error = () => {};
  try {
    for (const status of [403, 500]) {
      const res = await fakes(status).serve('body', KNOWN);
      assert.equal(res.status, 302);
      assert.equal(res.headers.get('location'), `https://api.mcheads.org/avatar/${KNOWN}/left/64`);
      // not on the CDN, so the next request tries the host again
      assert.match(res.headers.get('cache-control') ?? '', /^private/);
    }

    // a player Mojang doesn't know has no skin to send anyone to
    assert.equal((await fakes(404).serve('body', KNOWN)).status, 404);

    const down = pictures({
      askBackend: async () => new Response(null, { status: 200 }),
      fetchPicture: async () => { throw new Error('timeout'); },
    });
    assert.equal((await down('head', KNOWN)).status, 302);
  } finally {
    console.error = realError;
  }
});

test("a 200 that isn't a picture fails as a host that's down does, and teaches no block texture", async () => {
  const realError = console.error;
  const logged: string[] = [];
  console.error = (line: string) => { logged.push(line); };
  try {
    const outside: string[] = [];
    const page = () => new Response('<html>', { headers: { 'Content-Type': 'text/html' } });
    const serve = pictures({
      askBackend: async () => new Response(null, { status: 200 }),
      // a challenge page for skins and block/ textures; item/ has none
      fetchPicture: async url => {
        outside.push(url);
        return url.includes('/item/') ? new Response(null, { status: 404 }) : page();
      },
    });

    assert.equal((await serve('body', KNOWN)).status, 302);
    // the log says why, not "answered nothing"
    assert.match(logged[0], /text\/html/);
    assert.equal((await serve('item', 'beacon')).status, 502);
    assert.equal((await serve('item', 'beacon')).status, 502);
    // item/ asked again: the page under block/ wasn't taken for its texture
    assert.deepEqual(outside.slice(1).map(url => url.split('/textures/')[1]), ['item/beacon.png', 'block/beacon.png', 'item/beacon.png', 'block/beacon.png']);

    // a type in capitals is still a picture
    const shouting = pictures({ askBackend: async () => new Response(null, { status: 200 }), fetchPicture: async () => new Response('png', { headers: { 'Content-Type': 'Image/PNG' } }) });
    assert.equal((await shouting('item', 'beacon')).status, 200);
  } finally {
    console.error = realError;
  }
});

test("an item's texture falls back to its block's, then is asked for there directly", async () => {
  const { serve, outside } = fakes();

  assert.equal((await serve('item', 'beacon')).status, 200);
  assert.deepEqual(outside.map(url => url.split('/textures/')[1]), ['item/beacon.png', 'block/beacon.png']);

  assert.equal((await serve('item', 'beacon')).status, 200);
  assert.deepEqual(outside.map(url => url.split('/textures/')[1]).slice(2), ['block/beacon.png']);
});

test('a missing texture is a 404 kept a day; anything else is never fetched', async () => {
  const { serve, backend, outside } = fakes();

  const res = await serve('item', 'no_such_thing');
  assert.equal(res.status, 404);
  assert.match(res.headers.get('cache-control') ?? '', /max-age=86400$/);

  outside.length = 0;
  for (const [kind, id] of [['item', '../evil'], ['body', 'Notch'], ['skin', KNOWN]]) {
    assert.equal((await serve(kind, id)).status, 404);
  }
  assert.deepEqual(outside, []);
  assert.deepEqual(backend, []);
});
