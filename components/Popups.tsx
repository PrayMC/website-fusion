'use client';

import dynamic from 'next/dynamic';
import { useSearchParams } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef } from 'react';
import type { Lang } from '@/lib/i18n';
import { openPopups, popupHref, type Open } from '@/lib/popup-address';

// the dialogs' code (Radix Dialog, the profile and match views) comes once a popup opens, or a row is pointed at,
// not with the page: most visits read the board and open nothing
const loadDialogs = () => import('@/components/PopupDialogs');
const PopupDialogs = dynamic(loadDialogs, { ssr: false });

/** The popups a link on this page opens (a row, a match link: app/page.tsx, components/PopupDialogs.tsx), or null. */
function popupsOf(target: EventTarget | null, which = 'a[href*="player="], a[href*="match="]'): Open | null {
  const link = (target as Element).closest?.<HTMLAnchorElement>(which);
  if (!link) return null;
  const url = new URL(link.href);
  if (url.origin !== location.origin || url.pathname !== location.pathname) return null;
  return { player: url.searchParams.get('player'), match: url.searchParams.get('match') };
}

/** Follows the address (lib/popup-address.ts) and opens the profile and match popups it names. */
export default function Popups({ lang }: { lang: Lang }) {
  const params = useSearchParams();
  const open: Open = { player: params.get('player'), match: params.get('match') };
  // what had focus when each popup opened (a row, a match link, the search box), for closing it to put focus back
  // there: the popups open from the address, not from a Radix trigger, so Radix has nothing to return focus to
  const openers = useRef<Partial<Record<keyof Open, Element | null>>>({});
  const shown = useRef<Open>({ player: null, match: null });

  // before the dialog's own effects move focus into it (a parent's layout effect runs before its children's effects)
  useLayoutEffect(() => {
    for (const key of ['player', 'match'] as const) if (open[key] && !shown.current[key]) openers.current[key] = document.activeElement;
    shown.current = open;
  });

  useEffect(() => {
    // row and match links open through openPopups (a plain click only; ctrl or middle click still opens a new tab)
    const onClick = (e: MouseEvent) => {
      const next = popupsOf(e.target);
      if (!next || e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      openPopups(next);
    };
    // pointing at a player's row fetches the dialogs' code (a static file) ahead of the click; their data waits for the
    // click itself, as sweeping the pointer down the board asked the backend about every row it crossed
    const onPoint = (e: PointerEvent) => {
      if (popupsOf(e.target, 'a[href*="player="]')) loadDialogs();
    };
    document.addEventListener('click', onClick);
    document.addEventListener('pointerover', onPoint);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('pointerover', onPoint);
    };
  }, []);

  // a popup this page opened steps back through history; one from a shared link swaps the address in place
  const close = (which: keyof Open) => {
    if (history.state?.popup) history.back();
    else history.replaceState(null, '', popupHref({ ...open, [which]: null }));
  };

  return open.player || open.match ? <PopupDialogs open={open} close={close} opener={which => openers.current[which]} lang={lang} /> : null;
}
