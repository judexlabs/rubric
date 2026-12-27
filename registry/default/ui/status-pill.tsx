'use client';

import { cva } from 'class-variance-authority';
import { CheckIcon, Loader2Icon } from 'lucide-react';
import { motion } from 'motion/react';
import { createContext, useContext, useMemo, type ComponentProps, type ReactElement } from 'react';
import { Button, type ButtonProps } from '@/components/ui/button';
import { RUBRIC_MOTION, useRubricTransition } from '@/lib/motion';
import { SwapIcon, TextSwap } from '@/lib/motion-primitives/swap';
import { cn } from '@/lib/utils';

export type StatusPillState = 'idle' | 'thinking' | 'reading' | 'working' | 'waiting' | 'done';
export type StatusPillVariant = 'pill' | 'bar';

interface StatusPillContextValue {
  readonly state: StatusPillState;
  readonly variant: StatusPillVariant;
}

const SHIMMER_STATES: ReadonlySet<StatusPillState> = new Set(['thinking', 'reading', 'working']);
const ORBIT_DELAYS_MS = [0, 150, 300, 450] as const;

const StatusPillContext = createContext<StatusPillContextValue | null>(null);

function useStatusPillContext(componentName: string): StatusPillContextValue {
  const context = useContext(StatusPillContext);
  if (context === null) {
    throw new Error(`${componentName} must be used within a StatusPill.`);
  }
  return context;
}

const statusPillVariants = cva('border border-border bg-card text-xs text-foreground', {
  variants: {
    variant: {
      pill: 'inline-flex max-w-full items-center gap-2 rounded-full px-3 py-1.5 shadow-xs',
      bar: 'relative flex w-full min-w-0 items-center gap-2 overflow-hidden rounded-lg px-3 py-2',
    },
  },
  defaultVariants: {
    variant: 'pill',
  },
});

function renderStateGlyph(state: StatusPillState): ReactElement {
  switch (state) {
    case 'thinking':
      return (
        <span className="grid size-3 grid-cols-2 gap-[2px]">
          {ORBIT_DELAYS_MS.map((delayMs) => (
            <span
              key={delayMs}
              style={{ animationDelay: `${delayMs}ms` }}
              className="size-1 animate-[rubric-dot-orbit_1.1s_ease-in-out_infinite] rounded-full bg-foreground motion-reduce:animate-none"
            />
          ))}
        </span>
      );
    case 'reading':
      return (
        <span className="relative inline-flex size-3.5 items-center justify-center rounded-full border border-border">
          <span className="absolute inset-0 animate-[rubric-radar-sweep_1.2s_linear_infinite] rounded-full border border-transparent border-t-foreground motion-reduce:animate-none" />
          <span className="size-1 rounded-full bg-muted-foreground" />
        </span>
      );
    case 'working':
      return (
        <Loader2Icon className="size-3.5 animate-spin text-foreground motion-reduce:animate-none" />
      );
    case 'waiting':
      return (
        <span className="size-2 animate-pulse rounded-full bg-warning motion-reduce:animate-none" />
      );
    case 'done':
      return <CheckIcon className="size-3.5 text-success" />;
    case 'idle':
      return <span className="size-2 rounded-full bg-muted-foreground/60" />;
  }
}

export interface StatusPillProps extends ComponentProps<'div'> {
  readonly state?: StatusPillState;
  readonly variant?: StatusPillVariant;
}

export function StatusPill({
  state = 'idle',
  variant = 'pill',
  className,
  role = 'status',
  'aria-live': ariaLive = 'polite',
  children,
  ...props
}: StatusPillProps): ReactElement {
  const contextValue = useMemo<StatusPillContextValue>(
    () => ({ state, variant }),
    [state, variant],
  );

  return (
    <StatusPillContext.Provider value={contextValue}>
      <div
        data-slot="status-pill"
        data-state={state}
        data-variant={variant}
        role={role}
        aria-live={ariaLive}
        className={cn(statusPillVariants({ variant }), className)}
        {...props}
      >
        {children}
      </div>
    </StatusPillContext.Provider>
  );
}

export function StatusPillGlyph({
  className,
  children,
  ...props
}: ComponentProps<'span'>): ReactElement {
  const { state } = useStatusPillContext('StatusPillGlyph');

  return (
    <span
      data-slot="status-pill-glyph"
      aria-hidden="true"
      className={cn('inline-flex size-4 shrink-0 items-center justify-center', className)}
      {...props}
    >
      <SwapIcon swapKey={state}>{children ?? renderStateGlyph(state)}</SwapIcon>
    </span>
  );
}

export function StatusPillLabel({
  className,
  children,
  ...props
}: ComponentProps<'span'>): ReactElement {
  const { state } = useStatusPillContext('StatusPillLabel');
  const isShimmer = SHIMMER_STATES.has(state);
  const swapKey =
    typeof children === 'string' || typeof children === 'number' ? String(children) : state;

  return (
    <span
      data-slot="status-pill-label"
      className={cn(
        'min-w-0 font-medium',
        !isShimmer && (state === 'idle' ? 'text-muted-foreground' : 'text-foreground'),
        className,
      )}
      {...props}
    >
      <TextSwap swapKey={swapKey}>
        {isShimmer ? <span className="rubric-shimmer">{children}</span> : children}
      </TextSwap>
    </span>
  );
}

export function StatusPillMeta({ className, ...props }: ComponentProps<'span'>): ReactElement {
  return (
    <span
      data-slot="status-pill-meta"
      className={cn('rubric-numeric min-w-0 truncate text-xs text-muted-foreground', className)}
      {...props}
    />
  );
}

export function StatusPillAction({
  className,
  type = 'button',
  variant = 'ghost',
  size = 'xs',
  ...props
}: ButtonProps): ReactElement {
  const resolvedClassName: ButtonProps['className'] =
    typeof className === 'function'
      ? (state) => cn('ml-auto shrink-0', className(state))
      : cn('ml-auto shrink-0', className);

  return (
    <Button
      data-slot="status-pill-action"
      type={type}
      variant={variant}
      size={size}
      className={resolvedClassName}
      {...props}
    />
  );
}

export interface StatusPillProgressProps extends Omit<ComponentProps<'div'>, 'children'> {
  readonly value?: number;
}

export function StatusPillProgress({
  value,
  className,
  ...props
}: StatusPillProgressProps): ReactElement {
  const snappyTransition = useRubricTransition(RUBRIC_MOTION.snappy);
  const clampedValue =
    value === undefined
      ? undefined
      : Math.min(100, Math.max(0, Number.isFinite(value) ? value : 0));

  return (
    <div
      data-slot="status-pill-progress"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clampedValue}
      className={cn('absolute inset-x-0 bottom-0 h-0.5 overflow-hidden bg-muted', className)}
      {...props}
    >
      {clampedValue !== undefined ? (
        <motion.span
          initial={false}
          animate={{ scaleX: clampedValue / 100 }}
          transition={snappyTransition}
          className="block h-full w-full origin-left bg-foreground"
        />
      ) : (
        <span className="block h-full w-full animate-[rubric-bar-pulse_1.4s_ease-in-out_infinite] bg-foreground/70 motion-reduce:animate-none" />
      )}
    </div>
  );
}
