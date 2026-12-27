'use client';

import { motion, type Variants } from 'motion/react';
import type { ReactElement } from 'react';
import { useIconMotion, type AnimatedIconProps } from '@/lib/icon-motion';
import { cn } from '@/lib/utils';

const folderVariants: Variants = {
  normal: { rotate: 0, scale: 1 },
  animate: {
    rotate: [0, -4, 2, 0],
    scale: [1, 1.03, 1.01, 1],
    transition: { duration: 0.4, ease: [0.34, 1.56, 0.64, 1], times: [0, 0.4, 0.75, 1] },
  },
};

export function FolderOpenIcon({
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
        d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69 0.9l0.81 1.2a2 2 0 0 0 1.67 0.9H18a2 2 0 0 1 2 2v2"
        variants={folderVariants}
        initial="normal"
        animate={controls}
        style={{ originX: 0.5, originY: 0.85 }}
      />
    </svg>
  );
}
