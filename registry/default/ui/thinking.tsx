'use client';

import { ChevronDownIcon } from 'lucide-react';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type ReactElement,
} from 'react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { AutoHeight } from '@/lib/motion-primitives/auto-height';
import { RollingNumber } from '@/lib/motion-primitives/swap';
import { cn } from '@/lib/utils';

const COLLAPSE_SETTLE_MS = 400;

interface ThinkingContextValue {
  readonly streaming: boolean;
  readonly open: boolean;
}

const ThinkingContext = createContext<ThinkingContextValue | null>(null);

function useThinkingContext(componentName: string): ThinkingContextValue {
  const context = useContext(ThinkingContext);
  if (context === null) {
    throw new Error(`${componentName} must be used within a Thinking component.`);
  }
  return context;
}

function formatThinkingSeconds(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  if (safeSeconds < 60) {
    return `${safeSeconds}s`;
  }
  const minutes = Math.floor(safeSeconds / 60);
  const remainder = safeSeconds % 60;
  return `${minutes}m ${String(remainder).padStart(2, '0')}s`;
}

export interface ThinkingProps extends ComponentProps<typeof Collapsible> {
  readonly streaming?: boolean;
  readonly collapseWhenDone?: boolean;
}

export function Thinking({
  open,
  defaultOpen = false,
  onOpenChange,
  streaming = false,
  collapseWhenDone = false,
  className,
  children,
  ...props
}: ThinkingProps): ReactElement {
  const isControlled = open !== undefined;
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const currentOpen = isControlled ? open : uncontrolledOpen;
  const prevStreamingRef = useRef(streaming);
  const collapseWhenDoneRef = useRef(collapseWhenDone);
  const isControlledRef = useRef(isControlled);
  const collapseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  collapseWhenDoneRef.current = collapseWhenDone;
  isControlledRef.current = isControlled;

  const clearCollapseTimer = useCallback((): void => {
    if (collapseTimerRef.current !== null) {
      clearTimeout(collapseTimerRef.current);
      collapseTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (streaming) {
      clearCollapseTimer();
    } else if (
      prevStreamingRef.current &&
      collapseWhenDoneRef.current &&
      !isControlledRef.current
    ) {
      clearCollapseTimer();
      collapseTimerRef.current = setTimeout(() => {
        collapseTimerRef.current = null;
        setUncontrolledOpen(false);
      }, COLLAPSE_SETTLE_MS);
    }
    prevStreamingRef.current = streaming;
  }, [clearCollapseTimer, streaming]);

  useEffect(() => clearCollapseTimer, [clearCollapseTimer]);

  const handleOpenChange = useCallback<
    NonNullable<ComponentProps<typeof Collapsible>['onOpenChange']>
  >(
    (nextOpen, eventDetails) => {
      onOpenChange?.(nextOpen, eventDetails);
      if (!eventDetails.isCanceled) {
        clearCollapseTimer();
        if (!isControlled) {
          setUncontrolledOpen(nextOpen);
        }
      }
    },
    [clearCollapseTimer, isControlled, onOpenChange],
  );

  const contextValue = useMemo<ThinkingContextValue>(
    () => ({ streaming, open: currentOpen }),
    [currentOpen, streaming],
  );

  return (
    <ThinkingContext.Provider value={contextValue}>
      <Collapsible
        data-slot="thinking"
        data-streaming={streaming ? '' : undefined}
        open={currentOpen}
        onOpenChange={handleOpenChange}
        className={cn('flex w-full min-w-0 flex-col', className)}
        {...props}
      >
        {children}
      </Collapsible>
    </ThinkingContext.Provider>
  );
}

export function ThinkingTrigger({
  className,
  children,
  ...props
}: ComponentProps<typeof CollapsibleTrigger>): ReactElement {
  const baseClass =
    'group/thinking-trigger flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-muted-foreground transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)] outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/45';
  const resolvedClassName: ComponentProps<typeof CollapsibleTrigger>['className'] =
    typeof className === 'function'
      ? (state) => cn(baseClass, className(state))
      : cn(baseClass, className);

  return (
    <CollapsibleTrigger data-slot="thinking-trigger" className={resolvedClassName} {...props}>
      <span className="flex min-w-0 flex-1 items-center gap-2">{children}</span>
      <ChevronDownIcon
        aria-hidden="true"
        className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)] group-data-[panel-open]/thinking-trigger:rotate-180"
      />
    </CollapsibleTrigger>
  );
}

export function ThinkingTitle({ className, ...props }: ComponentProps<'span'>): ReactElement {
  const { streaming, open } = useThinkingContext('ThinkingTitle');

  return (
    <span
      data-slot="thinking-title"
      className={cn(
        'min-w-0 truncate',
        streaming ? 'rubric-shimmer' : open ? 'text-foreground' : 'text-muted-foreground',
        className,
      )}
      {...props}
    />
  );
}

export interface ThinkingTimerProps extends ComponentProps<'span'> {
  readonly seconds?: number;
}

export function ThinkingTimer({ seconds, className, ...props }: ThinkingTimerProps): ReactElement {
  const { streaming } = useThinkingContext('ThinkingTimer');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    if (seconds !== undefined || !streaming) {
      return;
    }
    const intervalId = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => {
      clearInterval(intervalId);
    };
  }, [seconds, streaming]);

  const displaySeconds = Math.max(0, Math.floor(seconds ?? elapsedSeconds));

  return (
    <span
      data-slot="thinking-timer"
      className={cn('rubric-numeric shrink-0 text-xs font-normal text-muted-foreground', className)}
      {...props}
    >
      {displaySeconds < 60 ? (
        <RollingNumber value={displaySeconds} format={(value) => `${value}s`} />
      ) : (
        formatThinkingSeconds(displaySeconds)
      )}
    </span>
  );
}

export function ThinkingContent({
  className,
  children,
  ...props
}: ComponentProps<typeof CollapsibleContent>): ReactElement {
  const innerClass =
    'flex flex-col gap-1.5 rounded-lg border border-border bg-muted/30 px-3 py-2.5 text-xs leading-relaxed text-muted-foreground';

  return (
    <CollapsibleContent
      data-slot="thinking-content"
      className={typeof className === 'function' ? className : undefined}
      {...props}
    >
      <AutoHeight>
        <div className="pt-1.5">
          <div className={cn(innerClass, typeof className === 'string' ? className : undefined)}>
            {children}
          </div>
        </div>
      </AutoHeight>
    </CollapsibleContent>
  );
}

export function ThinkingStep({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="thinking-step"
      className={cn(
        'flex min-w-0 items-start gap-2 text-xs leading-relaxed text-muted-foreground',
        className,
      )}
      {...props}
    />
  );
}
