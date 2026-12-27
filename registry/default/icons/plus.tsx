'use client';

import { motion, type Variants } from 'motion/react';
import type { ReactElement } from 'react';
import { useIconMotion, type AnimatedIconProps } from '@/lib/icon-motion';
import { cn } from '@/lib/utils';

const horizontalVariants: Variants = {
  normal: { opacity: 1, pathLength: 1 },
  animate: {
    opacity: [0.4, 1, 1],
    pathLength: [0, 0.1, 1],
    transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1], times: [0, 0.2, 1] },
  },
};

const verticalVariants: Variants = {
  normal: { opacity: 1, pathLength: 1 },
  animate: {
    opacity: [0.4, 0.4, 1, 1],
    pathLength: [0, 0, 0.1, 1],
    transition: { duration: 0.37, ease: [0.16, 1, 0.3, 1], times: [0, 0.1892, 0.3514, 1] },
  },
};

export function PlusIcon({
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
      <motion.path d="M5 12h14" variants={horizontalVariants} initial="normal" animate={controls} />
      <motion.path d="M12 5v14" variants={verticalVariants} initial="normal" animate={controls} />
    </svg>
  );
}
