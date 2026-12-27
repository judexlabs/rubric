'use client';

import { ChevronDownIcon } from 'lucide-react';
import type { ComponentProps, ReactElement } from 'react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { cn } from '@/lib/utils';

export function Trace({ className, ...props }: ComponentProps<'ol'>): ReactElement {
  return (
    <ol
      data-slot="trace"
      className={cn('relative flex w-full min-w-0 flex-col gap-0', className)}
      {...props}
    />
  );
}

export function TraceLine({ className, ...props }: ComponentProps<'li'>): ReactElement {
  return (
    <li
      data-slot="trace-line"
      className={cn(
        'group/trace-line relative flex gap-3 pb-4 pl-0.5 last:pb-0',
        'before:absolute before:top-6 before:bottom-0 before:left-[11px] before:w-px before:bg-border last:before:hidden',
        className,
      )}
      {...props}
    />
  );
}

export type TraceIconProps = ComponentProps<'span'> & {
  readonly status?: 'pending' | 'running' | 'success' | 'error';
};

export function TraceIcon({
  className,
  status = 'success',
  ...props
}: TraceIconProps): ReactElement {
  return (
    <span
      data-slot="trace-icon"
      data-status={status}
      aria-hidden="true"
      className={cn(
        'relative z-10 mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-border bg-background text-muted-foreground',
        'data-[status=running]:border-foreground data-[status=running]:text-foreground',
        'data-[status=success]:border-border data-[status=success]:text-foreground',
        'data-[status=error]:border-destructive/60 data-[status=error]:bg-destructive/10 data-[status=error]:text-destructive',
        "[&_svg:not([class*='size-'])]:size-3",
        className,
      )}
      {...props}
    />
  );
}

export function TraceTitle({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="trace-title"
      className={cn('text-sm font-medium leading-tight text-foreground', className)}
      {...props}
    />
  );
}

export function TraceDescription({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="trace-description"
      className={cn('mt-0.5 text-xs leading-relaxed text-muted-foreground', className)}
      {...props}
    />
  );
}

export function TraceCollapsible({
  className,
  ...props
}: ComponentProps<typeof Collapsible>): ReactElement {
  return (
    <Collapsible
      data-slot="trace-collapsible"
      className={cn('flex min-w-0 flex-1 flex-col gap-1', className)}
      {...props}
    />
  );
}

export function TraceCollapsibleTrigger({
  className,
  children,
  ...props
}: ComponentProps<typeof CollapsibleTrigger>): ReactElement {
  const resolvedClassName: ComponentProps<typeof CollapsibleTrigger>['className'] =
    typeof className === 'function'
      ? (state) =>
          cn(
            'group/trace-trigger flex w-full items-center gap-1.5 rounded-md text-left text-sm font-medium text-foreground outline-none',
            'focus-visible:ring-2 focus-visible:ring-ring/45',
            className(state),
          )
      : cn(
          'group/trace-trigger flex w-full items-center gap-1.5 rounded-md text-left text-sm font-medium text-foreground outline-none',
          'focus-visible:ring-2 focus-visible:ring-ring/45',
          className,
        );

  return (
    <CollapsibleTrigger
      data-slot="trace-collapsible-trigger"
      className={resolvedClassName}
      {...props}
    >
      {children}
      <ChevronDownIcon
        aria-hidden="true"
        className="ml-auto size-3.5 shrink-0 text-muted-foreground transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)] group-data-[panel-open]/trace-trigger:rotate-180"
      />
    </CollapsibleTrigger>
  );
}

export function TraceCollapsibleContent({
  className,
  ...props
}: ComponentProps<typeof CollapsibleContent>): ReactElement {
  const resolvedClassName: ComponentProps<typeof CollapsibleContent>['className'] =
    typeof className === 'function'
      ? (state) =>
          cn('mt-1 rounded-md border border-border bg-muted/40 p-2.5 text-xs', className(state))
      : cn('mt-1 rounded-md border border-border bg-muted/40 p-2.5 text-xs', className);

  return (
    <CollapsibleContent
      data-slot="trace-collapsible-content"
      className={resolvedClassName}
      {...props}
    />
  );
}
