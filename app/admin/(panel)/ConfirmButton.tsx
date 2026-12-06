'use client';

import { Button } from '@/components/ui/button';

/** A submit button that asks first. */
export default function ConfirmButton({ question, children }: { question: string; children: React.ReactNode }) {
  return (
    <Button type="submit" variant="ghost" size="sm" className="text-destructive" onClick={e => { if (!confirm(question)) e.preventDefault(); }}>
      {children}
    </Button>
  );
}
