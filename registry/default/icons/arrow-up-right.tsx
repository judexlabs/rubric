'use client';

import { motion, type Variants } from 'motion/react';
import type { ReactElement } from 'react';
import { useIconMotion, type AnimatedIconProps } from '@/lib/icon-motion';
import { cn } from '@/lib/utils';

const shaftVariants: Variants = {
  normal: { x: 0, y: 0 },
  animate: {
    x: [0, 1, 0],
    y: [0, -1, 0],
    transition: { duration: 0.32, ease: [0.22, 1, 0.36, 1], times: [0, 0.45, 1] },
  },
};

const headVariants: Variants = {
  normal: { x: 0, y: 0 },
  animate: {
    x: [0, 1.6, 0],
    y: [0, -1.6, 0],
    transition: { duration: 0.32, ease: [0.22, 1, 0.36, 1], delay: 0.025, times: [0, 0.45, 1] },
  },
};

export function ArrowUpRightIcon({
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
      <motion.path d="M7 7h10v10" variants={headVariants} initial="normal" animate={controls} />
      <motion.path d="M7 17 17 7" variants={shaftVariants} initial="normal" animate={controls} />
    </svg>
  );
}
