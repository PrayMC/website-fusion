// The site's pictures through this server (app/img): textures fetched once from assets.mcasset.cloud (the game's, not
// ours to ship) and kept on disk and in browsers; skins from mcheads.org the same way, for players the server has seen.

// the game version whose textures the site shows; in their addresses too, so a browser that kept the old ones (or a
// "no such texture") for a year asks again when it changes
const VERSION = '1.21.4';

export const bodyImage = (uuid: string) => `/img/body/${uuid}`;

export const headImage = (uuid: string) => `/img/head/${uuid}`;

/** A material's texture ("diamond_sword"): the item's, or the block's for one the game keeps there (the route finds it). */
export const itemTexture = (material: string) => `/img/item/${material}?v=${VERSION}`;

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MATERIAL = /^[a-z0-9_]{1,64}$/;

/** The outside address behind /img/<kind>/<id>, or null for one this server doesn't pass on. */
export function upstream(kind: string, id: string): string | null {
  if (kind === 'body' && UUID.test(id)) return `https://api.mcheads.org/avatar/${id}/left/64`;
  if (kind === 'head' && UUID.test(id)) return `https://api.mcheads.org/head/${id}/22`;
  if ((kind === 'item' || kind === 'block') && MATERIAL.test(id)) return `https://assets.mcasset.cloud/${VERSION}/assets/minecraft/textures/${kind}/${id}.png`;
  return null;
}

