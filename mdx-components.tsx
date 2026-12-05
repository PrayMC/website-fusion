import type { MDXComponents } from 'mdx/types';

/** A Markdown link's look, for a link written as JSX too (an <a> there doesn't go through the map below). */
export const Anchor = (props: React.ComponentProps<'a'>) => <a className="font-medium underline underline-offset-4" {...props} />;

// how Markdown in app/docs/*.mdx looks: there is no typography plugin, so each element gets its classes here
const components: MDXComponents = {
  h1: props => <h1 className="mb-6 text-2xl font-bold tracking-tight sm:text-3xl" {...props} />,
  h2: props => <h2 className="mt-10 mb-3 border-b pb-2 text-xl font-semibold" {...props} />,
  h3: props => <h3 className="mt-6 mb-2 text-lg font-semibold" {...props} />,
  p: props => <p className="my-3 leading-7" {...props} />,
  ul: props => <ul className="my-3 list-disc space-y-1 pl-6" {...props} />,
  ol: props => <ol className="my-3 list-decimal space-y-1 pl-6" {...props} />,
  a: Anchor,
  blockquote: props => <blockquote className="my-4 border-l-2 pl-4 text-muted-foreground" {...props} />,
  code: props => <code className="rounded bg-muted px-1 py-0.5 font-mono text-sm" {...props} />,
  // a long line scrolls inside its block instead of widening the page on a phone
  pre: props => <pre className="my-4 overflow-x-auto rounded-md bg-muted p-4 text-sm [&>code]:bg-transparent [&>code]:p-0" {...props} />,
  hr: props => <hr className="my-8" {...props} />,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
