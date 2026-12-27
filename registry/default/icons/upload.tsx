'use client';

import { motion, type Variants } from 'motion/react';
import type { ReactElement } from 'react';
import { useIconMotion, type AnimatedIconProps } from '@/lib/icon-motion';
import { cn } from '@/lib/utils';

const stemVariants: Variants = {
  normal: { y: 0 },
  animate: {
    y: [0, -1.6, 0],
    transition: { duration: 0.38, ease: [0.34, 1.56, 0.64, 1], times: [0, 0.45, 1] },
  },
};

const headVariants: Variants = {
  normal: { y: 0 },
  animate: {
    y: [0, -1.6, 0],
    transition: { duration: 0.38, ease: [0.34, 1.56, 0.64, 1], times: [0, 0.45, 1] },
  },
};

const trayVariants: Variants = {
  normal: { y: 0 },
  animate: {
    y: [0, 0.3, 0],
    transition: { duration: 0.38, ease: [0.34, 1.56, 0.64, 1], delay: 0.05, times: [0, 0.5, 1] },
  },
};

export function UploadIcon({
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
      <motion.path d="M12 3v12" variants={stemVariants} initial="normal" animate={controls} />
      <motion.path d="m17 8-5-5-5 5" variants={headVariants} initial="normal" animate={controls} />
      <motion.path
        d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"
        variants={trayVariants}
        initial="normal"
        animate={controls}
      />
    </svg>
  );
}
