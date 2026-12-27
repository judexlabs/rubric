'use client';

import { motion, type Variants } from 'motion/react';
import type { ReactElement } from 'react';
import { useIconMotion, type AnimatedIconProps } from '@/lib/icon-motion';
import { cn } from '@/lib/utils';

const domeVariants: Variants = {
  normal: { rotate: 0 },
  animate: {
    rotate: [0, -10, 8, -3, 0],
    transition: { duration: 0.52, ease: [0.16, 1, 0.3, 1], times: [0, 0.25, 0.55, 0.8, 1] },
  },
};

const clapperVariants: Variants = {
  normal: { x: 0, rotate: 0 },
  animate: {
    x: [0, -1.1, 0.9, -0.3, 0],
    rotate: [0, -8, 6, -2, 0],
    transition: {
      duration: 0.52,
      ease: [0.16, 1, 0.3, 1],
      delay: 0.045,
      times: [0, 0.3, 0.6, 0.85, 1],
    },
  },
};

export function BellIcon({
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
        d="M10.27 21a2 2 0 0 0 3.46 0"
        variants={clapperVariants}
        initial="normal"
        animate={controls}
        style={{ originX: 0.5, originY: 0 }}
      />
      <motion.path
        d="M3.26 15.33A1 1 0 0 0 4 17h16a1 1 0 0 0 0.74-1.67C19.41 13.96 18 12.5 18 8A6 6 0 0 0 6 8c0 4.5-1.41 5.96-2.74 7.33"
        variants={domeVariants}
        initial="normal"
        animate={controls}
        style={{ originX: 0.5, originY: 0.08 }}
      />
    </svg>
  );
}
