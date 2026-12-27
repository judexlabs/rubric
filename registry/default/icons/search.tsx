'use client';

import { motion, type Variants } from 'motion/react';
import type { ReactElement } from 'react';
import { useIconMotion, type AnimatedIconProps } from '@/lib/icon-motion';
import { cn } from '@/lib/utils';

const lensVariants: Variants = {
  normal: { x: 0, y: 0, rotate: 0 },
  animate: {
    x: [0, -0.7, 0.5, 0],
    y: [0, -0.5, 0.35, 0],
    rotate: [0, -4, 3, 0],
    transition: { duration: 0.46, ease: [0.16, 1, 0.3, 1], times: [0, 0.35, 0.7, 1] },
  },
};

const handleVariants: Variants = {
  normal: { x: 0, y: 0, rotate: 0 },
  animate: {
    x: [0, -0.7, 0.5, 0],
    y: [0, -0.5, 0.35, 0],
    rotate: [0, -4, 3, 0],
    transition: { duration: 0.46, ease: [0.16, 1, 0.3, 1], times: [0, 0.35, 0.7, 1] },
  },
};

export function SearchIcon({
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
        d="m21 21-4.34-4.34"
        variants={handleVariants}
        initial="normal"
        animate={controls}
        style={{ originX: '12px', originY: '12px', transformBox: 'view-box' }}
      />
      <motion.circle
        cx="11"
        cy="11"
        r="8"
        variants={lensVariants}
        initial="normal"
        animate={controls}
        style={{ originX: '12px', originY: '12px', transformBox: 'view-box' }}
      />
    </svg>
  );
}
