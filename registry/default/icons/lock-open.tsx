'use client';

import { motion, type Variants } from 'motion/react';
import type { ReactElement } from 'react';
import { useIconMotion, type AnimatedIconProps } from '@/lib/icon-motion';
import { cn } from '@/lib/utils';

const shackleVariants: Variants = {
  normal: { y: 0, rotate: 0 },
  animate: {
    y: [0, -1.2, 0],
    rotate: [0, -8, 0],
    transition: { duration: 0.44, ease: [0.34, 1.56, 0.64, 1], times: [0, 0.45, 1] },
  },
};

const bodyVariants: Variants = {
  normal: { rotate: 0 },
  animate: {
    rotate: [0, 2, 0],
    transition: { duration: 0.44, ease: [0.34, 1.56, 0.64, 1], delay: 0.03, times: [0, 0.45, 1] },
  },
};

export function LockOpenIcon({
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
        width="18"
        height="11"
        x="3"
        y="11"
        rx="2"
        ry="2"
        variants={bodyVariants}
        initial="normal"
        animate={controls}
      />
      <motion.path
        d="M7 11V7a5 5 0 0 1 9.9-1"
        variants={shackleVariants}
        initial="normal"
        animate={controls}
        style={{ originX: 0.1, originY: 1 }}
      />
    </svg>
  );
}
