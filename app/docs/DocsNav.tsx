'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { DOCS } from './pages';

/** A row of the documents, the one shown marked; wraps to more rows when there are many. */
export default function DocsNav({ label }: { label: string }) {
  const path = usePathname();

  return (
    <nav className="mb-8 flex flex-wrap gap-2" aria-label={label}>
      {DOCS.map(doc => (
        <Link
          key={doc.href}
          href={doc.href}
          aria-current={doc.href === path ? 'page' : undefined}
          className={cn(buttonVariants({ variant: doc.href === path ? 'default' : 'outline', size: 'sm' }), 'rounded-full')}
        >
          {doc.title}
        </Link>
      ))}
    </nav>
  );
}
