'use client';

import { motion, type Variants } from 'motion/react';
import type { ReactElement } from 'react';
import { useIconMotion, type AnimatedIconProps } from '@/lib/icon-motion';
import { cn } from '@/lib/utils';

const mainStarVariants: Variants = {
  normal: { rotate: 0, scale: 1 },
  animate: {
    rotate: [0, 6, 0],
    scale: [1, 1.06, 1],
    transition: { duration: 0.46, ease: [0.34, 1.56, 0.64, 1], times: [0, 0.45, 1] },
  },
};

const plusVVariants: Variants = {
  normal: { scale: 1, opacity: 1 },
  animate: {
    scale: [1, 0.7, 1],
    opacity: [1, 0.35, 1],
    transition: { duration: 0.46, ease: [0.34, 1.56, 0.64, 1], delay: 0.07, times: [0, 0.45, 1] },
  },
};

const plusHVariants: Variants = {
  normal: { scale: 1, opacity: 1 },
  animate: {
    scale: [1, 0.7, 1],
    opacity: [1, 0.35, 1],
    transition: { duration: 0.46, ease: [0.34, 1.56, 0.64, 1], delay: 0.07, times: [0, 0.45, 1] },
  },
};

const dotVariants: Variants = {
  normal: { scale: 1, opacity: 1 },
  animate: {
    scale: [1, 1.25, 1],
    opacity: [1, 0.35, 1],
    transition: { duration: 0.46, ease: [0.34, 1.56, 0.64, 1], delay: 0.13, times: [0, 0.45, 1] },
  },
};

export function SparklesIcon({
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
        d="M11.02 2.81a1 1 0 0 1 1.97 0l1.05 5.56a2 2 0 0 0 1.59 1.59l5.56 1.05a1 1 0 0 1 0 1.97l-5.56 1.05a2 2 0 0 0-1.59 1.59l-1.05 5.56a1 1 0 0 1-1.97 0l-1.05-5.56a2 2 0 0 0-1.59-1.59l-5.56-1.05a1 1 0 0 1 0-1.97l5.56-1.05a2 2 0 0 0 1.59-1.59z"
        variants={mainStarVariants}
        initial="normal"
        animate={controls}
      />
      <motion.path d="M20 2v4" variants={plusVVariants} initial="normal" animate={controls} />
      <motion.path d="M22 4h-4" variants={plusHVariants} initial="normal" animate={controls} />
      <motion.circle
        cx="4"
        cy="20"
        r="2"
        variants={dotVariants}
        initial="normal"
        animate={controls}
      />
    </svg>
  );
}
