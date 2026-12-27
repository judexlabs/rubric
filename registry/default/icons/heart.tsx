'use client';

import { motion, type Variants } from 'motion/react';
import type { ReactElement } from 'react';
import { useIconMotion, type AnimatedIconProps } from '@/lib/icon-motion';
import { cn } from '@/lib/utils';

const heartVariants: Variants = {
  normal: { scale: 1 },
  animate: {
    scale: [1, 1.1, 0.96, 1.06, 1],
    transition: { duration: 0.48, ease: [0.34, 1.56, 0.64, 1], times: [0, 0.25, 0.5, 0.72, 1] },
  },
};

export function HeartIcon({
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
        d="M2 9.5a5.5 5.5 0 0 1 9.59-3.68 0.56 0.56 0 0 0 0.82 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.49 5.31a2 2 0 0 1-3 0.02L5 15c-1.5-1.5-3-3.2-3-5.5"
        variants={heartVariants}
        initial="normal"
        animate={controls}
      />
    </svg>
  );
}
