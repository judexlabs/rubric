'use client';

import { motion, type Variants } from 'motion/react';
import type { ReactElement } from 'react';
import { useIconMotion, type AnimatedIconProps } from '@/lib/icon-motion';
import { cn } from '@/lib/utils';

const flapVariants: Variants = {
  normal: { scaleY: 1 },
  animate: {
    scaleY: [1, 0.65, 1],
    transition: { duration: 0.42, ease: [0.34, 1.56, 0.64, 1], times: [0, 0.45, 1] },
  },
};

const bodyVariants: Variants = {
  normal: { y: 0 },
  animate: {
    y: [0, 0.55, 0],
    transition: { duration: 0.42, ease: [0.34, 1.56, 0.64, 1], times: [0, 0.45, 1] },
  },
};

export function MailIcon({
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
        d="m22 7-8.99 5.73a2 2 0 0 1-2.01 0L2 7"
        variants={flapVariants}
        initial="normal"
        animate={controls}
        style={{ originX: 0.5, originY: 0 }}
      />
      <motion.rect
        x="2"
        y="4"
        width="20"
        height="16"
        rx="2"
        variants={bodyVariants}
        initial="normal"
        animate={controls}
      />
    </svg>
  );
}
