'use client';

import { motion, type Variants } from 'motion/react';
import type { ReactElement } from 'react';
import { useIconMotion, type AnimatedIconProps } from '@/lib/icon-motion';
import { cn } from '@/lib/utils';

const coreVariants: Variants = {
  normal: { scale: 1 },
  animate: {
    scale: [1, 1.08, 1],
    transition: { duration: 0.48, ease: [0.16, 1, 0.3, 1], times: [0, 0.5, 1] },
  },
};

const rayNVariants: Variants = {
  normal: { rotate: 0 },
  animate: {
    rotate: [0, 45],
    transition: { duration: 0.48, ease: [0.16, 1, 0.3, 1] },
  },
};

const raySVariants: Variants = {
  normal: { rotate: 0 },
  animate: {
    rotate: [0, 45],
    transition: { duration: 0.48, ease: [0.16, 1, 0.3, 1] },
  },
};

const rayNwVariants: Variants = {
  normal: { rotate: 0 },
  animate: {
    rotate: [0, 45],
    transition: { duration: 0.48, ease: [0.16, 1, 0.3, 1] },
  },
};

const raySeVariants: Variants = {
  normal: { rotate: 0 },
  animate: {
    rotate: [0, 45],
    transition: { duration: 0.48, ease: [0.16, 1, 0.3, 1] },
  },
};

const rayWVariants: Variants = {
  normal: { rotate: 0 },
  animate: {
    rotate: [0, 45],
    transition: { duration: 0.48, ease: [0.16, 1, 0.3, 1] },
  },
};

const rayEVariants: Variants = {
  normal: { rotate: 0 },
  animate: {
    rotate: [0, 45],
    transition: { duration: 0.48, ease: [0.16, 1, 0.3, 1] },
  },
};

const raySwVariants: Variants = {
  normal: { rotate: 0 },
  animate: {
    rotate: [0, 45],
    transition: { duration: 0.48, ease: [0.16, 1, 0.3, 1] },
  },
};

const rayNeVariants: Variants = {
  normal: { rotate: 0 },
  animate: {
    rotate: [0, 45],
    transition: { duration: 0.48, ease: [0.16, 1, 0.3, 1] },
  },
};

export function SunIcon({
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
      <motion.circle
        cx="12"
        cy="12"
        r="4"
        variants={coreVariants}
        initial="normal"
        animate={controls}
      />
      <motion.path
        d="M12 2v2"
        variants={rayNVariants}
        initial="normal"
        animate={controls}
        style={{ originX: '12px', originY: '12px', transformBox: 'view-box' }}
      />
      <motion.path
        d="M12 20v2"
        variants={raySVariants}
        initial="normal"
        animate={controls}
        style={{ originX: '12px', originY: '12px', transformBox: 'view-box' }}
      />
      <motion.path
        d="m4.93 4.93 1.41 1.41"
        variants={rayNwVariants}
        initial="normal"
        animate={controls}
        style={{ originX: '12px', originY: '12px', transformBox: 'view-box' }}
      />
      <motion.path
        d="m17.66 17.66 1.41 1.41"
        variants={raySeVariants}
        initial="normal"
        animate={controls}
        style={{ originX: '12px', originY: '12px', transformBox: 'view-box' }}
      />
      <motion.path
        d="M2 12h2"
        variants={rayWVariants}
        initial="normal"
        animate={controls}
        style={{ originX: '12px', originY: '12px', transformBox: 'view-box' }}
      />
      <motion.path
        d="M20 12h2"
        variants={rayEVariants}
        initial="normal"
        animate={controls}
        style={{ originX: '12px', originY: '12px', transformBox: 'view-box' }}
      />
      <motion.path
        d="m6.34 17.66-1.41 1.41"
        variants={raySwVariants}
        initial="normal"
        animate={controls}
        style={{ originX: '12px', originY: '12px', transformBox: 'view-box' }}
      />
      <motion.path
        d="m19.07 4.93-1.41 1.41"
        variants={rayNeVariants}
        initial="normal"
        animate={controls}
        style={{ originX: '12px', originY: '12px', transformBox: 'view-box' }}
      />
    </svg>
  );
}
