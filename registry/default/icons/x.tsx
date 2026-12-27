'use client';

import { motion, type Variants } from 'motion/react';
import type { ReactElement } from 'react';
import { useIconMotion, type AnimatedIconProps } from '@/lib/icon-motion';
import { cn } from '@/lib/utils';

const slashAVariants: Variants = {
  normal: { opacity: 1, pathLength: 1 },
  animate: {
    opacity: [0.4, 1, 1],
    pathLength: [0, 0.12, 1],
    transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1], times: [0, 0.2, 1] },
  },
};

const slashBVariants: Variants = {
  normal: { opacity: 1, pathLength: 1 },
  animate: {
    opacity: [0.4, 0.4, 1, 1],
    pathLength: [0, 0, 0.12, 1],
    transition: { duration: 0.375, ease: [0.16, 1, 0.3, 1], times: [0, 0.2, 0.36, 1] },
  },
};

export function XIcon({
  ref,
  size = 24,
  strokeWidth = 2,
  trigger,
  active,
  label,
  className,
  'aria-label': ariaLabel,
  'aria-hidden': ariaHidden,
  onMouseEnter,
  onMouseLeave,
  ...props
}: AnimatedIconProps): ReactElement {
  const { controls, svgProps } = useIconMotion({
    defaultTrigger: 'hover',
    trigger,
    active,
    ref,
    label,
    'aria-label': ariaLabel,
    'aria-hidden': ariaHidden,
    onMouseEnter,
    onMouseLeave,
  });

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn('shrink-0', className)}
      {...svgProps}
      {...props}
    >
      <motion.path d="M18 6 6 18" variants={slashAVariants} initial="normal" animate={controls} />
      <motion.path d="m6 6 12 12" variants={slashBVariants} initial="normal" animate={controls} />
    </svg>
  );
}
