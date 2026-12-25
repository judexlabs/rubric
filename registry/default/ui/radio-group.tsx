'use client';

import { Radio as RadioPrimitive } from '@base-ui/react/radio';
import { RadioGroup as RadioGroupPrimitive } from '@base-ui/react/radio-group';
import { AnimatePresence, motion } from 'motion/react';
import type { ReactElement } from 'react';
import { RUBRIC_MOTION, useRubricTransition } from '@/lib/motion';
import { cn } from '@/lib/utils';

const RADIO_GROUP_CLASS = 'grid gap-2';

const RADIO_ITEM_CLASS = [
  'peer group/radio-group-item relative flex aspect-square size-4 shrink-0 cursor-pointer items-center justify-center rounded-full border border-input bg-background text-primary-foreground',
  'transition-[color,background-color,border-color,box-shadow] duration-[var(--duration-fast)] ease-[var(--ease-out)]',
  'data-[checked]:border-primary data-[checked]:bg-primary',
  'outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/45 focus-visible:ring-offset-1 focus-visible:ring-offset-background',
  'data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50',
  'aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20',
].join(' ');

export function RadioGroup<Value = unknown>({
  className,
  ...props
}: RadioGroupPrimitive.Props<Value>): ReactElement {
  const resolvedClassName: RadioGroupPrimitive.Props<Value>['className'] =
    typeof className === 'function'
      ? (state) => cn(RADIO_GROUP_CLASS, className(state))
      : cn(RADIO_GROUP_CLASS, className);

  return <RadioGroupPrimitive data-slot="radio-group" className={resolvedClassName} {...props} />;
}

export function RadioGroupItem<Value = unknown>({
  className,
  ...props
}: RadioPrimitive.Root.Props<Value>): ReactElement {
  const transition = useRubricTransition(RUBRIC_MOTION.tactile);
  const resolvedClassName: RadioPrimitive.Root.Props<Value>['className'] =
    typeof className === 'function'
      ? (state) => cn(RADIO_ITEM_CLASS, className(state))
      : cn(RADIO_ITEM_CLASS, className);

  return (
    <RadioPrimitive.Root data-slot="radio-group-item" className={resolvedClassName} {...props}>
      <RadioPrimitive.Indicator
        data-slot="radio-group-indicator"
        keepMounted
        className="flex size-full items-center justify-center"
        render={(indicatorProps, state) => (
          <span {...indicatorProps}>
            <AnimatePresence initial={false}>
              {state.checked ? (
                <motion.span
                  key="dot"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={transition}
                  className="size-1.5 rounded-full bg-primary-foreground"
                />
              ) : null}
            </AnimatePresence>
          </span>
        )}
      />
    </RadioPrimitive.Root>
  );
}
