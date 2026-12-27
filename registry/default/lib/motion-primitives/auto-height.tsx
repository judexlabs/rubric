'use client';

import { motion, type Transition } from 'motion/react';
import { useEffect, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { RUBRIC_MOTION, useRubricTransition } from '@/lib/motion';
import { cn } from '@/lib/utils';

const ZERO_TRANSITION: Transition = { duration: 0 };

interface HeightState {
  readonly height: number | null;
  readonly snap: boolean;
}

export interface AutoHeightProps {
  readonly children: ReactNode;
  readonly className?: string;
  readonly enabled?: boolean;
}

export function AutoHeight({ children, className, enabled = true }: AutoHeightProps): ReactElement {
  const glideTransition = useRubricTransition(RUBRIC_MOTION.glide);
  const isReducedMotion = glideTransition !== RUBRIC_MOTION.glide;
  const shouldAnimate = enabled && !isReducedMotion;
  const innerRef = useRef<HTMLDivElement | null>(null);
  const [heightState, setHeightState] = useState<HeightState>({ height: null, snap: true });

  useEffect(() => {
    const node = innerRef.current;
    if (!shouldAnimate || node === null || typeof ResizeObserver === 'undefined') {
      return;
    }

    const updateHeight = (): void => {
      const nextHeight = node.getBoundingClientRect().height;
      setHeightState((prev) => {
        if (prev.height === nextHeight && !prev.snap) {
          return prev;
        }
        return {
          height: nextHeight,
          snap: prev.height === null,
        };
      });
    };

    const observer = new ResizeObserver(() => {
      updateHeight();
    });
    observer.observe(node);
    updateHeight();

    return () => {
      observer.disconnect();
    };
  }, [shouldAnimate]);

  const animateTarget =
    shouldAnimate && heightState.height !== null
      ? { height: heightState.height }
      : { height: 'auto' };
  const activeTransition = shouldAnimate && !heightState.snap ? glideTransition : ZERO_TRANSITION;

  return (
    <motion.div
      data-slot="auto-height"
      initial={false}
      animate={animateTarget}
      transition={activeTransition}
      className={cn('overflow-hidden', className)}
    >
      <div ref={innerRef}>{children}</div>
    </motion.div>
  );
}

export function getStaggerDelay(index: number, stepSeconds = 0.024, maxIndex = 6): number {
  return Math.min(Math.max(index, 0), maxIndex) * stepSeconds;
}
