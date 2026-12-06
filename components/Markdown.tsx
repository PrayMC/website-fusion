import ReactMarkdown, { type Components } from 'react-markdown';

// how a rules page's Markdown looks: there is no typography plugin, so each element gets its classes here.
// node: react-markdown's own prop, kept off the element
const styled = (tag: string, className: string) => {
  const Tag = tag as 'div';
  return function Styled({ node: _, ...props }: React.HTMLAttributes<HTMLElement> & { node?: unknown }) {
    return <Tag className={className} {...props} />;
  };
};

const components: Components = {
  h1: styled('h1', 'mb-6 text-2xl font-bold tracking-tight sm:text-3xl'),
  h2: styled('h2', 'mt-10 mb-3 border-b pb-2 text-xl font-semibold'),
  h3: styled('h3', 'mt-6 mb-2 text-lg font-semibold'),
  p: styled('p', 'my-3 leading-7'),
  ul: styled('ul', 'my-3 list-disc space-y-1 pl-6'),
  ol: styled('ol', 'my-3 list-decimal space-y-1 pl-6'),
  // a link out of the site opens beside it
  a: ({ node: _, href, ...props }) => (
    <a className="font-medium underline underline-offset-4" href={href} {...(/^https?:/.test(href ?? '') && { target: '_blank', rel: 'noopener noreferrer' })} {...props} />
  ),
  blockquote: styled('blockquote', 'my-4 border-l-2 pl-4 text-muted-foreground'),
  code: styled('code', 'rounded bg-muted px-1 py-0.5 font-mono text-sm'),
  // a long line scrolls inside its block instead of widening the page on a phone
  pre: styled('pre', 'my-4 overflow-x-auto rounded-md bg-muted p-4 text-sm [&>code]:bg-transparent [&>code]:p-0'),
  hr: styled('hr', 'my-8'),
};

/** A rules page's Markdown as the site shows it: no raw HTML, no scripts (react-markdown's defaults). */
export default function Markdown({ children }: { children: string }) {
  return <ReactMarkdown components={components}>{children}</ReactMarkdown>;
}
