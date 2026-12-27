'use client';

import { motion, type Variants } from 'motion/react';
import type { ReactElement } from 'react';
import { useIconMotion, type AnimatedIconProps } from '@/lib/icon-motion';
import { cn } from '@/lib/utils';

const lidVariants: Variants = {
  normal: { y: 0, rotate: 0 },
  animate: {
    y: [0, -0.7, 0],
    rotate: [0, -7, 0],
    transition: { duration: 0.44, ease: [0.34, 1.56, 0.64, 1], times: [0, 0.45, 1] },
  },
};

const handleVariants: Variants = {
  normal: { y: 0, rotate: 0 },
  animate: {
    y: [0, -0.7, 0],
    rotate: [0, -7, 0],
    transition: { duration: 0.44, ease: [0.34, 1.56, 0.64, 1], times: [0, 0.45, 1] },
  },
};

const binVariants: Variants = {
  normal: { scaleY: 1 },
  animate: {
    scaleY: [1, 0.97, 1],
    transition: { duration: 0.44, ease: [0.34, 1.56, 0.64, 1], times: [0, 0.45, 1] },
  },
};

export function TrashIcon({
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
      <path d="M10 11v6" />
      <path d="M14 11v6" />
      <motion.path
        d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"
        variants={binVariants}
        initial="normal"
        animate={controls}
        style={{ originX: 0.5, originY: 1 }}
      />
      <motion.path
        d="M3 6h18"
        variants={lidVariants}
        initial="normal"
        animate={controls}
        style={{ originX: '4.5px', originY: '6px', transformBox: 'view-box' }}
      />
      <motion.path
        d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"
        variants={handleVariants}
        initial="normal"
        animate={controls}
        style={{ originX: '4.5px', originY: '6px', transformBox: 'view-box' }}
      />
    </svg>
  );
}

export { TrashIcon as Trash2Icon };
