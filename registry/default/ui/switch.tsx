'use client';

import { Switch as SwitchPrimitive } from '@base-ui/react/switch';
import { motion } from 'motion/react';
import type { ReactElement } from 'react';
import { RUBRIC_MOTION, useRubricTransition } from '@/lib/motion';
import { cn } from '@/lib/utils';

const SWITCH_ROOT_CLASS = [
  'peer group/switch relative inline-flex h-[18px] w-[32px] shrink-0 cursor-pointer items-center justify-start rounded-full border border-transparent bg-input p-0.5',
  'transition-[background-color,border-color,box-shadow] duration-[var(--duration-fast)] ease-[var(--ease-out)]',
  'data-[checked]:justify-end data-[checked]:bg-primary',
  'outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/45 focus-visible:ring-offset-1 focus-visible:ring-offset-background',
  'data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50',
  'aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20',
].join(' ');

export function Switch({ className, ...props }: SwitchPrimitive.Root.Props): ReactElement {
  const transition = useRubricTransition(RUBRIC_MOTION.tactile);
  const resolvedClassName: SwitchPrimitive.Root.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(SWITCH_ROOT_CLASS, className(state))
      : cn(SWITCH_ROOT_CLASS, className);

  return (
    <SwitchPrimitive.Root data-slot="switch" className={resolvedClassName} {...props}>
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none block size-3.5 rounded-full bg-background ring-0"
        render={<motion.span layout transition={transition} />}
      />
    </SwitchPrimitive.Root>
  );
}
