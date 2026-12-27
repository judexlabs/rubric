'use client';

import { GripVerticalIcon } from 'lucide-react';
import type { ReactElement } from 'react';
import {
  Group,
  Panel,
  Separator,
  type GroupProps,
  type PanelProps,
  type SeparatorProps,
} from 'react-resizable-panels';
import { cn } from '@/lib/utils';

export function ResizablePanelGroup({
  className,
  orientation = 'horizontal',
  ...props
}: GroupProps): ReactElement {
  return (
    <Group
      data-slot="resizable-panel-group"
      orientation={orientation}
      className={cn('flex h-full w-full data-[orientation=vertical]:flex-col', className)}
      {...props}
    />
  );
}

export function ResizablePanel({ className, ...props }: PanelProps): ReactElement {
  return <Panel data-slot="resizable-panel" className={cn('min-w-0', className)} {...props} />;
}

export type ResizableHandleProps = SeparatorProps & {
  readonly withHandle?: boolean;
};

export function ResizableHandle({
  withHandle = false,
  className,
  ...props
}: ResizableHandleProps): ReactElement {
  return (
    <Separator
      data-slot="resizable-handle"
      className={cn(
        'relative flex w-px shrink-0 items-center justify-center bg-border outline-none',
        'focus-visible:ring-2 focus-visible:ring-ring/45 focus-visible:ring-offset-1',
        'aria-[orientation=horizontal]:h-px aria-[orientation=horizontal]:w-full',
        'data-[separator=active]:bg-foreground/40 data-[separator=hover]:bg-foreground/25',
        className,
      )}
      {...props}
    >
      {withHandle ? (
        <div className="z-10 flex h-6 w-3 items-center justify-center rounded-xs border border-border bg-muted text-muted-foreground">
          <GripVerticalIcon className="size-2.5" aria-hidden="true" />
        </div>
      ) : null}
    </Separator>
  );
}
