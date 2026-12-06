// The popups follow the address (?player=, ?match=, or both), so Back closes the top one, and the same address shared
// gets the player's or match's card (app/page.tsx generateMetadata). Apart from the popups, so the search can open one
// without loading them.

export type Open = { player: string | null; match: string | null };

/** This page's address (relative, its other query kept) with these popups open. */
export function popupHref(open: Open) {
  const params = new URLSearchParams(location.search);
  for (const key of ['player', 'match'] as const) {
    if (open[key]) params.set(key, open[key]);
    else params.delete(key);
  }
  return params.size ? `?${params}` : location.pathname;
}

/**
 * Opens popups with a history entry marked as this page's own, so closing them can step back instead of leaving a
 * Back press that does nothing. Next's patched pushState keeps that mark beside its own state and passes the new
 * query to useSearchParams (components/Popups.tsx), without asking the server.
 */
export function openPopups(next: Open) {
  history.pushState({ popup: true }, '', popupHref(next));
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
