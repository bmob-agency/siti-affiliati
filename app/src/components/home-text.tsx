import { Fragment } from 'react';
import config, { pick } from '@/lib/config';
import { href } from '@/lib/lang';

const linked = (line: string) =>
  line.split(/(\[[^\]]+\]\([^)]+\))/).map((part) => {
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    return link ? (
      <a key={part} href={href(link[2])} className="font-semibold text-accent-foreground underline underline-offset-4">
        {link[1]}
      </a>
    ) : (
      <Fragment key={part}>{part}</Fragment>
    );
  });

export function HomeText() {
  const text = pick(config.homeText);
  return (
    <section data-testid="section-home-text" className="mx-auto max-w-3xl">
      {text.split('\n\n').map((block) =>
        block.startsWith('### ') ? (
          <h3 key={block} className="mt-7 text-xl font-extrabold tracking-tight">
            {block.slice(4)}
          </h3>
        ) : block.startsWith('## ') ? (
          <h2 key={block} className="text-[1.5rem] font-extrabold tracking-tight md:text-[2rem]">
            {block.slice(3)}
          </h2>
        ) : (
          <p key={block} className="mt-3 text-[17px] leading-relaxed">
            {linked(block)}
          </p>
        ),
      )}
    </section>
  );
}
