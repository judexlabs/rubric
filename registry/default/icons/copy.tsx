'use client';

import { motion, type Variants } from 'motion/react';
import type { ReactElement } from 'react';
import { useIconMotion, type AnimatedIconProps } from '@/lib/icon-motion';
import { cn } from '@/lib/utils';

const frontVariants: Variants = {
  normal: { x: 0, y: 0 },
  animate: {
    x: [0, 0.8, 0],
    y: [0, 0.8, 0],
    transition: { duration: 0.36, ease: [0.22, 1, 0.36, 1], times: [0, 0.45, 1] },
  },
};

const backVariants: Variants = {
  normal: { x: 0, y: 0 },
  animate: {
    x: [0, -0.5, 0],
    y: [0, -0.5, 0],
    transition: { duration: 0.36, ease: [0.22, 1, 0.36, 1], times: [0, 0.45, 1] },
  },
};

export function CopyIcon({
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
      <motion.rect
        width="14"
        height="14"
        x="8"
        y="8"
        rx="2"
        ry="2"
        variants={frontVariants}
        initial="normal"
        animate={controls}
      />
      <motion.path
        d="M4 16c-1.1 0-2-0.9-2-2V4c0-1.1 0.9-2 2-2h10c1.1 0 2 0.9 2 2"
        variants={backVariants}
        initial="normal"
        animate={controls}
      />
    </svg>
  );
}
