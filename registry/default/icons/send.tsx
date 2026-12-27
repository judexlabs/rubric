'use client';

import { motion, type Variants } from 'motion/react';
import type { ReactElement } from 'react';
import { useIconMotion, type AnimatedIconProps } from '@/lib/icon-motion';
import { cn } from '@/lib/utils';

const planeVariants: Variants = {
  normal: { x: 0, y: 0, scale: 1 },
  animate: {
    x: [0, 1.2, 0],
    y: [0, -1.2, 0],
    scale: [1, 0.95, 1],
    transition: { duration: 0.36, ease: [0.16, 1, 0.3, 1], times: [0, 0.45, 1] },
  },
};

const trailVariants: Variants = {
  normal: { x: 0, y: 0, scale: 1 },
  animate: {
    x: [0, 1.2, 0],
    y: [0, -1.2, 0],
    scale: [1, 0.95, 1],
    transition: { duration: 0.36, ease: [0.16, 1, 0.3, 1], times: [0, 0.45, 1] },
  },
};

export function SendIcon({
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
      <motion.path
        d="M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 0.1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-0.04z"
        variants={planeVariants}
        initial="normal"
        animate={controls}
      />
      <motion.path
        d="M20.7 3.3 9.34 14.66"
        variants={trailVariants}
        initial="normal"
        animate={controls}
      />
    </svg>
  );
}
