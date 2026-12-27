import type { ReactElement } from 'react';
import { CopyButton } from '@/components/rubric/docs/copy-button';
import { SITE_ORIGIN } from '~/config/routes';

const REGISTRY_ENDPOINT = `${SITE_ORIGIN}/r/{name}.json`;

export function SiteFooter(): ReactElement {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto flex w-full max-w-[88rem] flex-wrap items-center justify-between gap-4 px-4 py-6 text-xs text-muted-foreground sm:px-6">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span>MIT · Judex Labs</span>
          <a
            href="/llms.txt"
            className="inline-flex min-h-6 items-center font-mono text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
          >
            /llms.txt
          </a>
          <a
            href="/index.md"
            className="inline-flex min-h-6 items-center font-mono text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
          >
            /index.md
          </a>
        </div>

        <div className="inline-flex items-center gap-2 font-mono">
          <span className="truncate">{REGISTRY_ENDPOINT}</span>
          <CopyButton text={REGISTRY_ENDPOINT} label="Copy registry URL" />
        </div>
      </div>
    </footer>
  );
}
