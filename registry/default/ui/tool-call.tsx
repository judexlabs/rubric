'use client';

import { AlertCircleIcon, CheckIcon, ChevronDownIcon, ClockIcon, Loader2Icon } from 'lucide-react';
import { createContext, useContext, useMemo, type ComponentProps, type ReactElement } from 'react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { AutoHeight } from '@/lib/motion-primitives/auto-height';
import { SwapIcon } from '@/lib/motion-primitives/swap';
import { cn } from '@/lib/utils';

export type ToolCallStatusValue = 'pending' | 'running' | 'success' | 'error';

interface ToolCallContextValue {
  readonly status: ToolCallStatusValue;
}

const ToolCallContext = createContext<ToolCallContextValue | null>(null);

const STATUS_LABELS: Record<ToolCallStatusValue, string> = {
  pending: 'Pending',
  running: 'Running',
  success: 'Done',
  error: 'Error',
};

function renderStatusIcon(status: ToolCallStatusValue): ReactElement {
  switch (status) {
    case 'pending':
      return <ClockIcon aria-hidden="true" className="size-3.5 text-muted-foreground" />;
    case 'running':
      return (
        <Loader2Icon
          aria-hidden="true"
          className="size-3.5 animate-spin text-foreground motion-reduce:animate-none"
        />
      );
    case 'success':
      return <CheckIcon aria-hidden="true" className="size-3.5 text-success" />;
    case 'error':
      return <AlertCircleIcon aria-hidden="true" className="size-3.5 text-destructive" />;
  }
}

export interface ToolCallProps extends ComponentProps<typeof Collapsible> {
  readonly status?: ToolCallStatusValue;
}

export function ToolCall({
  status = 'pending',
  className,
  children,
  ...props
}: ToolCallProps): ReactElement {
  const contextValue = useMemo<ToolCallContextValue>(() => ({ status }), [status]);

  return (
    <ToolCallContext.Provider value={contextValue}>
      <Collapsible
        data-slot="tool-call"
        data-status={status}
        className={cn(
          'w-full min-w-0 overflow-hidden rounded-lg border bg-card',
          status === 'error' ? 'border-destructive/40' : 'border-border',
          className,
        )}
        {...props}
      >
        {children}
      </Collapsible>
    </ToolCallContext.Provider>
  );
}

export function ToolCallTrigger({
  className,
  children,
  ...props
}: ComponentProps<typeof CollapsibleTrigger>): ReactElement {
  const baseClass =
    'group/tool-call-trigger flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left text-sm outline-none transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)] hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring/45 focus-visible:ring-inset';
  const resolvedClassName: ComponentProps<typeof CollapsibleTrigger>['className'] =
    typeof className === 'function'
      ? (state) => cn(baseClass, className(state))
      : cn(baseClass, className);

  return (
    <CollapsibleTrigger data-slot="tool-call-trigger" className={resolvedClassName} {...props}>
      <span className="flex min-w-0 flex-1 items-center gap-2">{children}</span>
      <ChevronDownIcon
        aria-hidden="true"
        className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)] group-data-[panel-open]/tool-call-trigger:rotate-180"
      />
    </CollapsibleTrigger>
  );
}

export function ToolCallName({ className, ...props }: ComponentProps<'span'>): ReactElement {
  return (
    <span
      data-slot="tool-call-name"
      className={cn('min-w-0 truncate font-mono text-xs font-medium text-foreground', className)}
      {...props}
    />
  );
}

export interface ToolCallStatusProps extends ComponentProps<'span'> {
  readonly status?: ToolCallStatusValue;
  readonly showLabel?: boolean;
}

export function ToolCallStatus({
  status: statusProp,
  showLabel = false,
  className,
  children,
  ...props
}: ToolCallStatusProps): ReactElement {
  const context = useContext(ToolCallContext);
  const status = statusProp ?? context?.status ?? 'pending';

  return (
    <span
      data-slot="tool-call-status"
      data-status={status}
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground',
        status === 'success' && 'text-success',
        status === 'error' && 'text-destructive',
        className,
      )}
      {...props}
    >
      <SwapIcon swapKey={status}>{renderStatusIcon(status)}</SwapIcon>
      {children ?? (
        <span className={showLabel ? undefined : 'sr-only'}>{STATUS_LABELS[status]}</span>
      )}
    </span>
  );
}

export function ToolCallMeta({ className, ...props }: ComponentProps<'span'>): ReactElement {
  return (
    <span
      data-slot="tool-call-meta"
      className={cn(
        'rubric-numeric ml-auto shrink-0 text-xs whitespace-nowrap text-muted-foreground',
        className,
      )}
      {...props}
    />
  );
}

export function ToolCallContent({
  className,
  children,
  ...props
}: ComponentProps<typeof CollapsibleContent>): ReactElement {
  return (
    <CollapsibleContent
      data-slot="tool-call-content"
      className={typeof className === 'function' ? className : undefined}
      {...props}
    >
      <AutoHeight>
        <div
          className={cn(
            'flex flex-col gap-3 border-t border-border p-3',
            typeof className === 'string' ? className : undefined,
          )}
        >
          {children}
        </div>
      </AutoHeight>
    </CollapsibleContent>
  );
}

export interface ToolCallSectionProps extends ComponentProps<'div'> {
  readonly label?: string;
  readonly code?: string;
}

export function ToolCallSection({
  label,
  code,
  className,
  children,
  ...props
}: ToolCallSectionProps): ReactElement {
  return (
    <div
      data-slot="tool-call-section"
      className={cn('flex min-w-0 flex-col gap-1.5', className)}
      {...props}
    >
      {label !== undefined ? (
        <div className="text-[0.6875rem] font-medium tracking-wide text-muted-foreground uppercase">
          {label}
        </div>
      ) : null}
      {code !== undefined ? (
        <pre className="rubric-scroll overflow-x-auto rounded-md border border-border bg-muted/40 p-2.5 font-mono text-xs leading-relaxed text-foreground">
          <code>{code}</code>
        </pre>
      ) : null}
      {children}
    </div>
  );
}
