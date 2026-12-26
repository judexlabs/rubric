'use client';

import { useNavigate } from '@tanstack/react-router';
import { useCallback, type MouseEvent, type ReactElement } from 'react';
import { Button } from '@/components/ui/button';

function isPlainLeftClick(event: MouseEvent<HTMLAnchorElement>): boolean {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

export function NotFoundView(): ReactElement {
  const navigate = useNavigate();

  const handleLinkClick = useCallback(
    (event: MouseEvent<HTMLAnchorElement>, href: string): void => {
      if (!isPlainLeftClick(event)) {
        return;
      }
      event.preventDefault();
      void navigate({ href });
    },
    [navigate],
  );

  return (
    <section className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-start justify-center gap-4 px-4 py-20 sm:px-6">
      <p className="font-mono text-xs font-medium tracking-wider text-muted-foreground uppercase">
        404
      </p>
      <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
        Page not found
      </h1>
      <p className="text-sm leading-relaxed text-muted-foreground">
        The route you requested does not exist in the Rubric registry. Browse components, blocks, or
        return to the home page.
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Button
          variant="default"
          size="sm"
          render={
            <a
              href="/"
              onClick={(event) => {
                handleLinkClick(event, '/');
              }}
            />
          }
        >
          Home
        </Button>
        <Button
          variant="outline"
          size="sm"
          render={
            <a
              href="/components"
              onClick={(event) => {
                handleLinkClick(event, '/components');
              }}
            />
          }
        >
          Components
        </Button>
        <Button
          variant="outline"
          size="sm"
          render={
            <a
              href="/blocks"
              onClick={(event) => {
                handleLinkClick(event, '/blocks');
              }}
            />
          }
        >
          Blocks
        </Button>
      </div>
    </section>
  );
}
