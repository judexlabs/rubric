'use client';

import { motion, type Variants } from 'motion/react';
import type { ReactElement } from 'react';
import { useIconMotion, type AnimatedIconProps } from '@/lib/icon-motion';
import { cn } from '@/lib/utils';

const lineVariants: Variants = {
  normal: { opacity: 1, pathLength: 1 },
  animate: {
    opacity: [0.4, 0.4, 1, 1],
    pathLength: [0, 0, 0.12, 1],
    transition: { duration: 0.48, ease: [0.16, 1, 0.3, 1], times: [0, 0.0833, 0.2667, 1] },
  },
};

const penVariants: Variants = {
  normal: { x: 0, y: 0, rotate: 0 },
  animate: {
    x: [0, 0.9, -0.25, 0],
    y: [0, -0.6, 0.15, 0],
    rotate: [0, -4, 2, 0],
    transition: { duration: 0.44, ease: [0.16, 1, 0.3, 1], times: [0, 0.35, 0.7, 1] },
  },
};

export function PenLineIcon({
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
      <motion.path d="M13 21h8" variants={lineVariants} initial="normal" animate={controls} />
      <motion.path
        d="M21.17 6.81a1 1 0 0 0-3.99-3.99L3.84 16.17a2 2 0 0 0-0.5 0.83l-1.32 4.35a0.5 0.5 0 0 0 0.62 0.62l4.35-1.32a2 2 0 0 0 0.83-0.5z"
        variants={penVariants}
        initial="normal"
        animate={controls}
        style={{ originX: 0.12, originY: 0.88 }}
      />
    </svg>
  );
}
