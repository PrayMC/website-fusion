'use client';

import { startTransition, useActionState, useState } from 'react';
import Markdown from '@/components/Markdown';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { fill, type DocRow } from '@/lib/docs';
import { saveDoc } from '../../actions';

const LABEL = 'grid gap-1.5 text-sm font-medium';

/** A rules page's fields, its Markdown beside how the site will show it. doc: null for a new page. */
export default function DocEditor({ doc, vars }: { doc: DocRow | null; vars: Record<string, string> }) {
  const [error, action, saving] = useActionState(saveDoc, null);
  const [body, setBody] = useState(doc?.body ?? '');

  return (
    // sent by hand: a form's own action empties the fields when it comes back with an error
    <form
      className="grid gap-4"
      onSubmit={e => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        startTransition(() => action(form));
      }}
    >
      {doc ? <input type="hidden" name="original" value={doc.slug} /> : (
        <label className={LABEL}>
          주소 (/docs/ 뒤에 붙는 부분: 영문 소문자, 숫자, "-", "/")
          <Input name="slug" required pattern="[a-z0-9\-]+(/[a-z0-9\-]+)*" placeholder="pvp/ranked" />
        </label>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={LABEL}>
          제목
          <Input name="title" defaultValue={doc?.title} required />
        </label>
        <label className={LABEL}>
          설명 (검색과 링크 미리보기에 표시)
          <Input name="description" defaultValue={doc?.description} />
        </label>
        <label className={LABEL}>
          사이드바 그룹 (비우면 그룹 없음)
          <Input name="group_title" defaultValue={doc?.group_title ?? ''} />
        </label>
        <label className={LABEL}>
          순서 (작은 수가 위)
          <Input name="position" type="number" step={1} defaultValue={doc?.position ?? 0} />
        </label>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <label className={`${LABEL} grid-rows-[auto_1fr]`}>
          <span>본문 (Markdown, {Object.keys(vars).map(name => `{${name}}`).join(' ')} 사용 가능)</span>
          <textarea
            name="body"
            value={body}
            onChange={e => setBody(e.target.value)}
            spellCheck={false}
            className="min-h-[28rem] rounded-md border border-input bg-transparent p-3 font-mono text-sm font-normal outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30"
          />
        </label>
        <div className="grid grid-rows-[auto_1fr] gap-1.5">
          <span className="text-sm font-medium">미리보기</span>
          <article className="min-w-0 rounded-md border p-4 break-words">
            <Markdown>{fill(body, vars)}</Markdown>
          </article>
        </div>
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={saving} className="justify-self-start">저장</Button>
    </form>
  );
}
