'use client';

import { motion, type Variants } from 'motion/react';
import type { ReactElement } from 'react';
import { useIconMotion, type AnimatedIconProps } from '@/lib/icon-motion';
import { cn } from '@/lib/utils';

const knobTopVariants: Variants = {
  normal: { x: 0 },
  animate: {
    x: [0, -1.4, 0],
    transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1], times: [0, 0.45, 1] },
  },
};

const knobMidVariants: Variants = {
  normal: { x: 0 },
  animate: {
    x: [0, 1.6, 0],
    transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1], delay: 0.05, times: [0, 0.45, 1] },
  },
};

const knobBottomVariants: Variants = {
  normal: { x: 0 },
  animate: {
    x: [0, -1.3, 0],
    transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1], delay: 0.09, times: [0, 0.45, 1] },
  },
};

export function SlidersHorizontalIcon({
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
      <path d="M10 5H3" />
      <path d="M12 19H3" />
      <motion.path d="M14 3v4" variants={knobTopVariants} initial="normal" animate={controls} />
      <motion.path d="M16 17v4" variants={knobBottomVariants} initial="normal" animate={controls} />
      <path d="M21 12h-9" />
      <path d="M21 19h-5" />
      <path d="M21 5h-7" />
      <motion.path d="M8 10v4" variants={knobMidVariants} initial="normal" animate={controls} />
      <path d="M8 12H3" />
    </svg>
  );
}
