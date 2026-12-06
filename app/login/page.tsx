import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SERVER_NAME } from '@/lib/utils';
import { login } from '../admin/actions';

export const metadata = { title: `관리자 로그인 · ${SERVER_NAME}`, robots: { index: false } };

/** The admins' sign-in. Accounts are made in Supabase, not here: there is no sign-up. */
export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;

  return (
    <main className="mx-auto grid min-h-dvh max-w-sm content-center gap-6 px-4" lang="ko">
      <h1 className="text-2xl font-semibold tracking-tight">관리자 로그인</h1>
      <form action={login} className="grid gap-4">
        <label className="grid gap-1.5 text-sm font-medium">
          이메일
          <Input name="email" type="email" autoComplete="username" required autoFocus />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          비밀번호
          <Input name="password" type="password" autoComplete="current-password" required />
        </label>
        {error && <p role="alert" className="text-sm text-destructive">이메일 또는 비밀번호가 맞지 않습니다.</p>}
        <Button type="submit">로그인</Button>
      </form>
    </main>
  );
}
