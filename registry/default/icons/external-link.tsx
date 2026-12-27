'use client';

import { motion, type Variants } from 'motion/react';
import type { ReactElement } from 'react';
import { useIconMotion, type AnimatedIconProps } from '@/lib/icon-motion';
import { cn } from '@/lib/utils';

const headVariants: Variants = {
  normal: { x: 0, y: 0 },
  animate: {
    x: [0, 1.3, 0],
    y: [0, -1.3, 0],
    transition: { duration: 0.34, ease: [0.22, 1, 0.36, 1], times: [0, 0.45, 1] },
  },
};

const shaftVariants: Variants = {
  normal: { x: 0, y: 0 },
  animate: {
    x: [0, 1, 0],
    y: [0, -1, 0],
    transition: { duration: 0.34, ease: [0.22, 1, 0.36, 1], times: [0, 0.45, 1] },
  },
};

const frameVariants: Variants = {
  normal: { scale: 1 },
  animate: {
    scale: [1, 0.97, 1],
    transition: { duration: 0.34, ease: [0.22, 1, 0.36, 1], times: [0, 0.45, 1] },
  },
};

export function ExternalLinkIcon({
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
      <motion.path d="M15 3h6v6" variants={headVariants} initial="normal" animate={controls} />
      <motion.path d="M10 14 21 3" variants={shaftVariants} initial="normal" animate={controls} />
      <motion.path
        d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"
        variants={frameVariants}
        initial="normal"
        animate={controls}
      />
    </svg>
  );
}
