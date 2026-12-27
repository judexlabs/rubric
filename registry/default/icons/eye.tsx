'use client';

import { motion, type Variants } from 'motion/react';
import type { ReactElement } from 'react';
import { useIconMotion, type AnimatedIconProps } from '@/lib/icon-motion';
import { cn } from '@/lib/utils';

const lidVariants: Variants = {
  normal: { scaleY: 1 },
  animate: {
    scaleY: [1, 0.16, 1],
    transition: { duration: 0.36, ease: 'easeInOut', times: [0, 0.45, 1] },
  },
};

const pupilVariants: Variants = {
  normal: { scaleX: 1, scaleY: 1 },
  animate: {
    scaleX: [1, 1.08, 1],
    scaleY: [1, 0.14, 1],
    transition: { duration: 0.36, ease: 'easeInOut', times: [0, 0.45, 1] },
  },
};

export function EyeIcon({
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
        d="M2.06 12.35a1 1 0 0 1 0-0.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 0.7 10.75 10.75 0 0 1-19.88 0"
        variants={lidVariants}
        initial="normal"
        animate={controls}
      />
      <motion.circle
        cx="12"
        cy="12"
        r="3"
        variants={pupilVariants}
        initial="normal"
        animate={controls}
      />
    </svg>
  );
}
