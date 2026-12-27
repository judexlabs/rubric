'use client';

import { motion, type Variants } from 'motion/react';
import type { ReactElement } from 'react';
import { useIconMotion, type AnimatedIconProps } from '@/lib/icon-motion';
import { cn } from '@/lib/utils';

const speakerVariants: Variants = {
  normal: { scale: 1 },
  animate: {
    scale: [1, 1.05, 1],
    transition: { duration: 0.42, ease: [0.16, 1, 0.3, 1], times: [0, 0.4, 1] },
  },
};

const waveInnerVariants: Variants = {
  normal: { x: 0, opacity: 1 },
  animate: {
    x: [-0.4, 0.5, 0],
    opacity: [0.25, 1, 1],
    transition: { duration: 0.42, ease: [0.16, 1, 0.3, 1], times: [0, 0.5, 1] },
  },
};

const waveOuterVariants: Variants = {
  normal: { x: 0, opacity: 1 },
  animate: {
    x: [-0.4, -0.4, 0.6, 0],
    opacity: [0.2, 0.2, 1, 1],
    transition: { duration: 0.505, ease: [0.16, 1, 0.3, 1], times: [0, 0.1683, 0.5842, 1] },
  },
};

export function Volume2Icon({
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
        d="M11 4.7a0.71 0.71 0 0 0-1.2-0.5L6.41 7.59A1.4 1.4 0 0 1 5.42 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.42a1.4 1.4 0 0 1 1 0.41l3.38 3.38A0.71 0.71 0 0 0 11 19.3z"
        variants={speakerVariants}
        initial="normal"
        animate={controls}
      />
      <motion.path
        d="M16 9a5 5 0 0 1 0 6"
        variants={waveInnerVariants}
        initial="normal"
        animate={controls}
      />
      <motion.path
        d="M19.36 18.36a9 9 0 0 0 0-12.73"
        variants={waveOuterVariants}
        initial="normal"
        animate={controls}
      />
    </svg>
  );
}
