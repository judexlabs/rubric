import { FileTextIcon } from 'lucide-react';
import type { ReactElement } from 'react';
import { CopyButton } from '@/components/rubric/docs/copy-button';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { renderRouteMarkdown } from '~/catalog/markdown';
import { getMarkdownPathForRoute } from '~/config/routes';

interface PageMdActionsProps {
  readonly routePath: string;
}

export function PageMdActions({ routePath }: PageMdActionsProps): ReactElement | null {
  const mdPath = getMarkdownPathForRoute(routePath);
  const markdown = mdPath !== null ? renderRouteMarkdown(routePath) : null;

  if (mdPath === null || markdown === null) {
    return null;
  }

  return (
    <div className="inline-flex items-center gap-1.5">
      <a
        href={mdPath}
        className={cn(
          buttonVariants({ variant: 'outline', size: 'sm' }),
          'gap-1.5 font-mono text-xs',
        )}
      >
        <FileTextIcon className="size-3.5" aria-hidden="true" />
        <span>View .md</span>
      </a>
      <CopyButton
        text={markdown}
        label="Copy .md"
        copiedLabel="Copied .md"
        variant="outline"
        size="icon-sm"
      />
    </div>
  );
}
