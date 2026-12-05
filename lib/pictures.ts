import { upstream } from './images.ts';
import { NO_TEXTURE_SECONDS, pictureSeconds } from './keep.ts';

// What serving /img/<kind>/<id> needs from outside: lib/pictures.test.ts passes fakes, app/img/[...path]/route.ts the
// real backend and fetch
export type PictureSources = {
  /** The backend's /api/known/<uuid>: 200 for a player the server has seen, 404 otherwise. */
  askBackend: (path: string) => Promise<Response>;
  /** A picture from its outside host, kept maxAge seconds on this server's disk. */
  fetchPicture: (url: string, maxAge: number) => Promise<Response>;
};

// a "no such picture" the browser keeps too, so it doesn't ask again on every popup
const missing = (maxAge: number) => new Response(null, { status: 404, headers: { 'Cache-Control': `public, max-age=${maxAge}` } });

/**
 * Serves /img/<body|head|item|block>/<uuid or material>: the picture from its outside host, cached here, in the browser
 * and on the CDN, or a skin the host won't give this server by a redirect to it. Each call makes a server of its own,
 * with its own memory of known players and block textures.
 */
export function pictures({ askBackend, fetchPicture: fetchAny }: PictureSources) {
  // a 200 that isn't a picture (a host's challenge page) fails as a host that's down does; one without a type is taken
  // for a PNG, as the answers below take it.
  // shortcut: that 200 stays in Next's data cache (app/img/[...path]/route.ts revalidate), answered 302/502 until it
  // runs out, fix it if a host really starts answering that way
  async function fetchPicture(url: string, maxAge: number) {
    const res = await fetchAny(url, maxAge);
    const type = res.headers.get('content-type') ?? 'image/png';
    if (res.ok && !type.toLowerCase().startsWith('image/')) throw new Error(`${url} answered ${type}`);
    return res;
  }

  // a known player stays known (players don't leave the players table), so each is asked about once per process;
  // only real players get in, so this stays as small as the server's player count
  const knownPlayers = new Set<string>();

  // materials whose texture the game keeps under block/ (a beacon, planks), learned from a 404 under item/: asked for
  // there directly after, so the 404, which isn't cached, isn't fetched again. Only real blocks get in
  const blockTextures = new Set<string>();

  async function isKnown(uuid: string) {
    if (knownPlayers.has(uuid)) return true;
    const res = await askBackend(`/api/known/${uuid}`);
    if (res.status === 404) return false;
    if (!res.ok) throw new Error(`Fusion API answered ${res.status} for /api/known`);
    knownPlayers.add(uuid);
    return true;
  }

  return async function serve(kind: string, id: string): Promise<Response> {
    if (!upstream(kind, id)) {
      return new Response(null, { status: 404 });
    }

    const maxAge = pictureSeconds(kind);

    try {
      // skins only for players the server has seen: for any made-up UUID a host may draw a default skin, and keeping
      // those would fill this server's disk without end. A player who joins later gets theirs soon after (lib/keep.ts)
      if (kind === 'body' || kind === 'head') {
        // one address per skin: each spelling of a UUID's letters would be another copy here and on the CDN
        if (id !== id.toLowerCase()) return new Response(null, { status: 308, headers: { Location: `/img/${kind}/${id.toLowerCase()}` } });
        if (!(await isKnown(id))) return missing(pictureSeconds(kind, false));
        // what went wrong when there's no answer to name it (a timeout, a 200 that isn't a picture), for the log below
        let failure = 'nothing';
        const skin = await fetchPicture(upstream(kind, id)!, maxAge).catch(error => { failure = String(error); return null; });
        if (skin?.ok) {
          // on the CDN's edges too, as any public answer (s-maxage only repeats max-age), so a board's 50 skins come from
          // near the visitor
          return new Response(skin.body, {
            headers: { 'Content-Type': skin.headers.get('content-type') ?? 'image/png', 'Cache-Control': `public, max-age=${maxAge}, s-maxage=${maxAge}` },
          });
        }
        // no such player at Mojang (an offline-mode UUID): nothing to send the browser to
        if (skin?.status === 404) return missing(maxAge);
        // a host that refuses this server (mc-heads.net answered Vercel 403) or is down: the browser fetches it itself.
        // private: the CDN keeps a public answer by its max-age alone, and the next visitor's request should try the
        // host again
        console.error(`Skin host answered ${skin?.status ?? failure} for /img/${kind}/${id}; redirecting`);
        return new Response(null, { status: 302, headers: { Location: upstream(kind, id)!, 'Cache-Control': `private, max-age=${maxAge}` } });
      }

      // an item's texture, else its block's, so the browser asks once for either
      const asBlock = kind === 'item' && blockTextures.has(id);
      let res = await fetchPicture(upstream(asBlock ? 'block' : kind, id)!, maxAge);

      if (res.status === 404 && kind === 'item' && !asBlock) {
        res = await fetchPicture(upstream('block', id)!, maxAge);
        if (res.ok) blockTextures.add(id);
      }

      if (res.status === 404) {
        return missing(NO_TEXTURE_SECONDS);
      }

      if (!res.ok) {
        // the 502 alone hides which host refused and how (Vercel's logs show this line)
        console.error(`Picture host answered ${res.status} for /img/${kind}/${id}`);
        return new Response(null, { status: 502 });
      }

      return new Response(res.body, {
        headers: { 'Content-Type': res.headers.get('content-type') ?? 'image/png', 'Cache-Control': `public, max-age=${maxAge}` },
      });
    } catch (error) {
      console.error(`Couldn't serve /img/${kind}/${id}: ${error}`);
      return new Response(null, { status: 502 });
    }
  };
}
