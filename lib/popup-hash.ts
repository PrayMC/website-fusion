// The popups follow the address (#player=, #match=, or both), so Back closes the top one and a shared link opens it.
// Apart from the popups, so the search can open one without loading them.

export type Open = { player: string | null; match: string | null };

export const parseHash = (hash: string): Open => {
  const params = new URLSearchParams(hash.slice(1));
  return { player: params.get('player'), match: params.get('match') };
};

export const readHash = () => parseHash(location.hash);

export const hashOf = (open: Open) => {
  const params = new URLSearchParams();
  if (open.player) params.set('player', open.player);
  if (open.match) params.set('match', open.match);
  return params.size ? `#${params}` : '';
};

/**
 * Opens popups with a history entry marked as this page's own, so closing them can step back instead of leaving a
 * Back press that does nothing. The state is ours alone: Next's patched pushState adds its own to it and tells its
 * router the new address (given Next's state too, it takes the call for its own and the router keeps the old address,
 * which it writes back on its next change).
 */
export function openPopups(next: Open) {
  history.pushState({ popup: true }, '', location.pathname + location.search + hashOf(next));
  dispatchEvent(new HashChangeEvent('hashchange'));
}

/** True only while a closing popup puts focus back where it was, so the search box doesn't take it for a visit. */
export let refocusing = false;

export function focusBack(element: HTMLElement) {
  refocusing = true;
  try {
    element.focus();
  } finally {
    refocusing = false;
  }
}
