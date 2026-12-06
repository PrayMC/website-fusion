'use client';

import { ChevronRightIcon, ListIcon } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Dialog, DialogContent, DialogTitle, DialogTrigger, DIALOG_LEFT } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import type { Doc, DocGroup } from '@/lib/docs';

const LINK = 'block rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground md:py-1.5';

/** The documents and their groups; a group holding the page shown starts open. onPick: a link was followed. */
function Tree({ docs, path, onPick }: { docs: (Doc | DocGroup)[]; path: string; onPick?: () => void }) {
  const link = (doc: Doc) => (
    <li key={doc.href}>
      <Link
        href={doc.href}
        // asked for on the click, like the kit tabs: each document is a server call
        prefetch={false}
        aria-current={doc.href === path ? 'page' : undefined}
        className={cn(LINK, doc.href === path && 'bg-accent font-medium text-foreground')}
        onClick={onPick}
      >
        {doc.title}
      </Link>
    </li>
  );

  return (
    <ul className="grid gap-0.5">
      {docs.map(entry => 'items' in entry ? (
        <li key={entry.title}>
          <details className="group" open={entry.items.some(doc => doc.href === path) || undefined}>
            <summary className={cn(LINK, 'flex cursor-pointer list-none items-center justify-between font-medium text-foreground [&::-webkit-details-marker]:hidden')}>
              {entry.title}
              <ChevronRightIcon className="size-4 text-muted-foreground transition-transform group-open:rotate-90" />
            </summary>
            <ul className="mt-0.5 ml-3 grid gap-0.5 border-l pl-2">{entry.items.map(link)}</ul>
          </details>
        </li>
      ) : link(entry))}
    </ul>
  );
}

/**
 * The documents beside the page on a wide screen, as Docusaurus does; on a phone a bar naming the page shown, which
 * opens the same list from the left.
 */
export default function DocsNav({ docs, label, closeLabel }: { docs: (Doc | DocGroup)[]; label: string; closeLabel: string }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const current = docs.flatMap(entry => ('items' in entry ? entry.items : [entry])).find(doc => doc.href === path);

  return (
    <>
      <nav className="hidden md:sticky md:top-20 md:block md:max-h-[calc(100dvh-6rem)] md:self-start md:overflow-y-auto md:border-r md:pr-4" aria-label={label}>
        <Tree docs={docs} path={path} />
      </nav>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <button
            type="button"
            className="-mx-4 -mt-8 flex items-center gap-2 border-b px-4 py-3 text-sm font-medium md:hidden"
            // the list's name before the page's, which is all the bar shows
            aria-label={current ? `${label}: ${current.title}` : label}
          >
            <ListIcon className="size-4 text-muted-foreground" />
            <span className="truncate">{current?.title ?? label}</span>
          </button>
        </DialogTrigger>
        <DialogContent className={cn(DIALOG_LEFT, 'overflow-y-auto')} closeLabel={closeLabel} aria-describedby={undefined}>
          <DialogTitle className="px-3 text-sm font-semibold">{label}</DialogTitle>
          <nav aria-label={label}>
            <Tree docs={docs} path={path} onPick={() => setOpen(false)} />
          </nav>
        </DialogContent>
      </Dialog>
    </>
  );
}
