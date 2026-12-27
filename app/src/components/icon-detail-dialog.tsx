'use client';

import { RotateCwIcon } from 'lucide-react';
import { useRef, type ReactElement } from 'react';
import { CopyButton } from '@/components/rubric/docs/copy-button';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { AnimatedIconHandle } from '@/lib/icon-motion';
import type { IconCatalogMeta } from '~/catalog/icons-meta';
import type { IconCatalogEntry } from '~/catalog/icons-registry';

interface IconDetailDialogProps {
  readonly meta: IconCatalogMeta | null;
  readonly entry: IconCatalogEntry | null;
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
}

export function IconDetailDialog({
  meta,
  entry,
  open,
  onOpenChange,
}: IconDetailDialogProps): ReactElement {
  const iconRef = useRef<AnimatedIconHandle | null>(null);
  const installCommand = meta !== null ? `npx shadcn@latest add ${meta.installUrl}` : '';
  const IconComponent = entry?.component;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl gap-5 overflow-hidden">
        {meta !== null && entry !== null && IconComponent !== undefined ? (
          <>
            <DialogHeader className="gap-1.5 pr-6">
              <div className="flex flex-wrap items-center gap-2">
                <DialogTitle className="font-mono text-base font-semibold">{meta.name}</DialogTitle>
                <Badge variant="outline" className="font-mono text-[0.6875rem] capitalize">
                  {meta.archetype}
                </Badge>
                <Badge variant="secondary" className="font-mono text-[0.6875rem]">
                  {meta.defaultTrigger}
                </Badge>
                <Badge variant="secondary" className="font-mono text-[0.6875rem] tabular-nums">
                  {meta.durationMs}ms
                </Badge>
              </div>
              <DialogDescription>{meta.description}</DialogDescription>
            </DialogHeader>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="flex h-28 w-full shrink-0 items-center justify-center rounded-lg border border-border bg-muted/40 sm:w-28">
                <IconComponent
                  ref={iconRef}
                  size={48}
                  strokeWidth={1.75}
                  className="text-foreground"
                />
              </div>

              <div className="flex min-w-0 flex-1 flex-col gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      iconRef.current?.startAnimation();
                    }}
                    className="gap-1.5"
                  >
                    <RotateCwIcon className="size-3.5" aria-hidden="true" />
                    <span>Replay</span>
                  </Button>
                  <span className="font-mono text-xs text-muted-foreground">
                    {meta.componentName}
                    {meta.aliases.length > 0 ? ` (aliases: ${meta.aliases.join(', ')})` : ''}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-medium text-muted-foreground">Parts:</span>
                  {meta.parts.map((part) => (
                    <Badge key={part} variant="outline" className="font-mono text-[0.6875rem]">
                      {part}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-medium text-muted-foreground">Install</div>
              <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2">
                <code className="truncate font-mono text-xs text-foreground">{installCommand}</code>
                <CopyButton text={installCommand} label={`Copy install command for ${meta.name}`} />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-muted-foreground">
                  components/rubric/icons/{meta.name}.tsx
                </span>
                <CopyButton text={entry.source} label={`Copy TSX source for ${meta.name}`} />
              </div>
              <pre className="max-h-64 overflow-auto rounded-lg border border-border bg-muted/30 p-3 font-mono text-[0.75rem] leading-relaxed text-foreground">
                <code>{entry.source}</code>
              </pre>
            </div>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
