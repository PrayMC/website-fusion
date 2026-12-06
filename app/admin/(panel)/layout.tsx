import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { adminClient } from '@/lib/supabase';
import { SERVER_NAME } from '@/lib/utils';
import { logout } from '../actions';

export const metadata = { title: `관리자 · ${SERVER_NAME}`, robots: { index: false } };

/** Every admin page but the sign-in: for an admin only, whatever proxy.ts let through. Korean, as the rules are. */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!(await adminClient())) redirect('/login');

  return (
    <div lang="ko" className="mx-auto max-w-5xl px-4 py-6">
      <header className="mb-8 flex items-center gap-4 border-b pb-4">
        <Link href="/admin" className="font-semibold">관리자</Link>
        <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">사이트 보기</Link>
        <form action={logout} className="ml-auto">
          <Button type="submit" variant="outline" size="sm">로그아웃</Button>
        </form>
      </header>
      {children}
    </div>
  );
}
