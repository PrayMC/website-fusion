'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { DOCS } from './pages';

/** The documents as a sidebar, the one shown marked: beside the page on a wide screen, above it on a phone. */
export default function DocsNav({ label }: { label: string }) {
  const path = usePathname();

  return (
    <nav className="md:sticky md:top-20 md:self-start md:border-r md:pr-4" aria-label={label}>
      <ul className="grid gap-0.5">
        {DOCS.map(doc => (
          <li key={doc.href}>
            <Link
              href={doc.href}
              aria-current={doc.href === path ? 'page' : undefined}
              className={cn(
                'block rounded-md px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground',
                doc.href === path && 'bg-accent font-medium text-foreground',
              )}
            >
              {doc.title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
