'use client';

import { motion, type Variants } from 'motion/react';
import type { ReactElement } from 'react';
import { useIconMotion, type AnimatedIconProps } from '@/lib/icon-motion';
import { cn } from '@/lib/utils';

const arcTopVariants: Variants = {
  normal: { rotate: 0 },
  animate: {
    rotate: [0, 180],
    transition: { duration: 0.48, ease: [0.16, 1, 0.3, 1] },
  },
};

const headTopVariants: Variants = {
  normal: { rotate: 0 },
  animate: {
    rotate: [0, 180],
    transition: { duration: 0.48, ease: [0.16, 1, 0.3, 1] },
  },
};

const arcBottomVariants: Variants = {
  normal: { rotate: 0 },
  animate: {
    rotate: [0, 180],
    transition: { duration: 0.48, ease: [0.16, 1, 0.3, 1] },
  },
};

const headBottomVariants: Variants = {
  normal: { rotate: 0 },
  animate: {
    rotate: [0, 180],
    transition: { duration: 0.48, ease: [0.16, 1, 0.3, 1] },
  },
};

export function RefreshCwIcon({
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
        d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"
        variants={arcTopVariants}
        initial="normal"
        animate={controls}
        style={{ originX: '12px', originY: '12px', transformBox: 'view-box' }}
      />
      <motion.path
        d="M21 3v5h-5"
        variants={headTopVariants}
        initial="normal"
        animate={controls}
        style={{ originX: '12px', originY: '12px', transformBox: 'view-box' }}
      />
      <motion.path
        d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"
        variants={arcBottomVariants}
        initial="normal"
        animate={controls}
        style={{ originX: '12px', originY: '12px', transformBox: 'view-box' }}
      />
      <motion.path
        d="M8 16H3v5"
        variants={headBottomVariants}
        initial="normal"
        animate={controls}
        style={{ originX: '12px', originY: '12px', transformBox: 'view-box' }}
      />
    </svg>
  );
}
