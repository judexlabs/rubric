'use client';

import { Radio as RadioPrimitive } from '@base-ui/react/radio';
import { RadioGroup as RadioGroupPrimitive } from '@base-ui/react/radio-group';
import { cva, type VariantProps } from 'class-variance-authority';
import { motion } from 'motion/react';
import { createContext, useContext, useId, useMemo, type ReactElement } from 'react';
import { RUBRIC_MOTION, useRubricTransition } from '@/lib/motion';
import { cn } from '@/lib/utils';

export type SegmentedControlSize = 'xs' | 'sm' | 'default';
export type SegmentedControlOrientation = 'horizontal' | 'vertical';

interface SegmentedControlContextValue {
  readonly indicatorId: string;
  readonly size: SegmentedControlSize;
  readonly orientation: SegmentedControlOrientation;
  readonly fullWidth: boolean;
}

const SegmentedControlContext = createContext<SegmentedControlContextValue | null>(null);

const segmentedControlVariants = cva(
  'inline-flex max-w-full rounded-lg bg-muted p-0.5 text-muted-foreground',
  {
    variants: {
      size: {
        xs: 'min-h-[var(--control-h-xs)]',
        sm: 'min-h-[var(--control-h-sm)]',
        default: 'min-h-[var(--control-h-md)]',
      },
      orientation: {
        horizontal: 'w-fit flex-row items-center',
        vertical: 'w-fit flex-col items-stretch',
      },
      fullWidth: {
        true: 'flex w-full',
        false: '',
      },
    },
    defaultVariants: {
      size: 'default',
      orientation: 'horizontal',
      fullWidth: false,
    },
  },
);

const segmentedControlItemVariants = cva(
  [
    'relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[calc(var(--radius-md)-2px)] font-medium whitespace-nowrap text-muted-foreground select-none',
    'transition-[color,box-shadow] duration-[var(--duration-fast)] ease-[var(--ease-out)]',
    'not-data-[disabled]:hover:text-foreground data-[checked]:text-foreground',
    'outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/45 focus-visible:ring-offset-1 focus-visible:ring-offset-background',
    'data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50',
    '[&_svg]:pointer-events-none [&_svg]:shrink-0',
  ],
  {
    variants: {
      size: {
        xs: "h-[calc(var(--control-h-xs)-4px)] px-2 text-xs [&_svg:not([class*='size-'])]:size-3",
        sm: "h-[calc(var(--control-h-sm)-4px)] px-2.5 text-[0.8125rem] [&_svg:not([class*='size-'])]:size-3.5",
        default:
          "h-[calc(var(--control-h-md)-4px)] px-2.5 text-sm [&_svg:not([class*='size-'])]:size-4",
      },
      fullWidth: {
        true: '',
        false: '',
      },
      orientation: {
        horizontal: '',
        vertical: 'w-full',
      },
    },
    compoundVariants: [
      {
        orientation: 'horizontal',
        fullWidth: true,
        class: 'flex-1',
      },
    ],
    defaultVariants: {
      size: 'default',
      fullWidth: false,
      orientation: 'horizontal',
    },
  },
);

export type SegmentedControlProps<Value = unknown> = RadioGroupPrimitive.Props<Value> &
  VariantProps<typeof segmentedControlVariants>;

export function SegmentedControl<Value = unknown>({
  className,
  size = 'default',
  orientation = 'horizontal',
  fullWidth = false,
  ...props
}: SegmentedControlProps<Value>): ReactElement {
  const indicatorId = useId();
  const resolvedSize: SegmentedControlSize = size ?? 'default';
  const resolvedOrientation: SegmentedControlOrientation = orientation ?? 'horizontal';
  const resolvedFullWidth = fullWidth ?? false;

  const contextValue = useMemo<SegmentedControlContextValue>(
    () => ({
      indicatorId,
      size: resolvedSize,
      orientation: resolvedOrientation,
      fullWidth: resolvedFullWidth,
    }),
    [indicatorId, resolvedSize, resolvedOrientation, resolvedFullWidth],
  );

  const variantClasses = segmentedControlVariants({
    size: resolvedSize,
    orientation: resolvedOrientation,
    fullWidth: resolvedFullWidth,
  });
  const resolvedClassName: RadioGroupPrimitive.Props<Value>['className'] =
    typeof className === 'function'
      ? (state) => cn(variantClasses, className(state))
      : cn(variantClasses, className);

  return (
    <SegmentedControlContext.Provider value={contextValue}>
      <RadioGroupPrimitive
        data-slot="segmented-control"
        data-orientation={resolvedOrientation}
        data-size={resolvedSize}
        className={resolvedClassName}
        {...props}
      />
    </SegmentedControlContext.Provider>
  );
}

export function SegmentedControlItem<Value = unknown>({
  className,
  children,
  render,
  ...props
}: RadioPrimitive.Root.Props<Value>): ReactElement {
  const context = useContext(SegmentedControlContext);
  const tactileTransition = useRubricTransition(RUBRIC_MOTION.tactile);
  const itemClasses = segmentedControlItemVariants({
    size: context?.size ?? 'default',
    fullWidth: context?.fullWidth ?? false,
    orientation: context?.orientation ?? 'horizontal',
  });
  const resolvedClassName: RadioPrimitive.Root.Props<Value>['className'] =
    typeof className === 'function'
      ? (state) => cn(itemClasses, className(state))
      : cn(itemClasses, className);

  if (render !== undefined) {
    return (
      <RadioPrimitive.Root
        data-slot="segmented-control-item"
        className={resolvedClassName}
        render={render}
        {...props}
      >
        {children}
      </RadioPrimitive.Root>
    );
  }

  return (
    <RadioPrimitive.Root
      data-slot="segmented-control-item"
      className={resolvedClassName}
      render={(radioProps, state) => (
        <span {...radioProps}>
          {state.checked && context !== null ? (
            <motion.span
              layoutId={context.indicatorId}
              transition={tactileTransition}
              aria-hidden="true"
              data-slot="segmented-control-indicator"
              className="pointer-events-none absolute inset-0 rounded-[calc(var(--radius-md)-2px)] bg-background shadow-xs dark:border dark:border-border"
            />
          ) : null}
          <span className="relative z-10 inline-flex items-center justify-center gap-1.5">
            {children}
          </span>
        </span>
      )}
      {...props}
    />
  );
}
