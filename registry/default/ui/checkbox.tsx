'use client';

import { Checkbox as CheckboxPrimitive } from '@base-ui/react/checkbox';
import { CheckboxGroup as CheckboxGroupPrimitive } from '@base-ui/react/checkbox-group';
import { CheckIcon, MinusIcon } from 'lucide-react';
import { motion } from 'motion/react';
import type { ReactElement } from 'react';
import { RUBRIC_MOTION, useRubricTransition } from '@/lib/motion';
import { cn } from '@/lib/utils';

const CHECKBOX_BASE_CLASS = [
  'peer inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-[4px] border border-input bg-transparent text-primary-foreground shadow-none outline-none',
  'transition-[color,background-color,border-color,box-shadow] duration-[var(--duration-fast)] ease-[var(--ease-out)]',
  'data-[checked]:border-primary data-[checked]:bg-primary',
  'data-[indeterminate]:border-primary data-[indeterminate]:bg-primary',
  'focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/45 focus-visible:ring-offset-1 focus-visible:ring-offset-background',
  'disabled:cursor-not-allowed disabled:opacity-50',
  'aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20',
].join(' ');

export function Checkbox({ className, ...props }: CheckboxPrimitive.Root.Props): ReactElement {
  const tactileTransition = useRubricTransition(RUBRIC_MOTION.tactile);
  const resolvedClassName: CheckboxPrimitive.Root.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(CHECKBOX_BASE_CLASS, className(state))
      : cn(CHECKBOX_BASE_CLASS, className);

  return (
    <CheckboxPrimitive.Root data-slot="checkbox" className={resolvedClassName} {...props}>
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="flex items-center justify-center text-current"
        render={(indicatorProps, state) => {
          const {
            onDrag: _onDrag,
            onDragStart: _onDragStart,
            onDragEnd: _onDragEnd,
            onAnimationStart: _onAnimationStart,
            ...rest
          } = indicatorProps;
          return (
            <motion.span
              {...rest}
              initial={{ scale: 0.65, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.65, opacity: 0 }}
              transition={tactileTransition}
            >
              {state.indeterminate ? (
                <MinusIcon className="size-3 stroke-[2.5]" aria-hidden="true" />
              ) : (
                <CheckIcon className="size-3 stroke-[2.5]" aria-hidden="true" />
              )}
            </motion.span>
          );
        }}
      />
    </CheckboxPrimitive.Root>
  );
}

export function CheckboxGroup({ className, ...props }: CheckboxGroupPrimitive.Props): ReactElement {
  const resolvedClassName: CheckboxGroupPrimitive.Props['className'] =
    typeof className === 'function'
      ? (state) => cn('flex flex-col gap-2.5', className(state))
      : cn('flex flex-col gap-2.5', className);

  return (
    <CheckboxGroupPrimitive data-slot="checkbox-group" className={resolvedClassName} {...props} />
  );
}
