'use client';

import { AnimatePresence, motion, type Transition, type Variants } from 'motion/react';
import { useEffect, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { RUBRIC_MOTION, useRubricTransition } from '@/lib/motion';
import { cn } from '@/lib/utils';

const ZERO_TRANSITION: Transition = { duration: 0 };

interface WidthState {
  readonly width: number | null;
  readonly snap: boolean;
}

type RollDirection = 'up' | 'down' | 'none';

interface NumberTrend {
  readonly prevValue: number;
  readonly direction: RollDirection;
}

interface RollVariantContext {
  readonly direction: RollDirection;
  readonly reducedMotion: boolean;
  readonly enterTransition: Transition;
  readonly exitTransition: Transition;
}

const ROLL_VARIANTS: Variants = {
  enter: (context: RollVariantContext) =>
    context.reducedMotion
      ? { opacity: 0 }
      : { opacity: 0, y: context.direction === 'up' ? '0.6em' : '-0.6em' },
  center: (context: RollVariantContext) =>
    context.reducedMotion
      ? { opacity: 1, transition: context.enterTransition }
      : { opacity: 1, y: 0, transition: context.enterTransition },
  exit: (context: RollVariantContext) =>
    context.reducedMotion
      ? { opacity: 0, transition: context.exitTransition }
      : {
          opacity: 0,
          y: context.direction === 'up' ? '-0.6em' : '0.6em',
          transition: context.exitTransition,
        },
};

export interface SwapIconProps {
  readonly swapKey: string | number;
  readonly children: ReactNode;
  readonly className?: string;
}

export interface TextSwapProps {
  readonly children: ReactNode;
  readonly swapKey?: string | number;
  readonly className?: string;
}

export interface RollingNumberProps {
  readonly value: number;
  readonly format?: (value: number) => string;
  readonly className?: string;
}

export function SwapIcon({ swapKey, children, className }: SwapIconProps): ReactElement {
  const snappyTransition = useRubricTransition(RUBRIC_MOTION.snappy);
  const exitTransition = useRubricTransition(RUBRIC_MOTION.exit);
  const isReducedMotion = snappyTransition !== RUBRIC_MOTION.snappy;

  return (
    <span
      data-slot="swap-icon"
      className={cn('relative inline-flex shrink-0 items-center justify-center', className)}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={swapKey}
          initial={isReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.72 }}
          animate={
            isReducedMotion
              ? { opacity: 1, transition: snappyTransition }
              : { opacity: 1, scale: 1, transition: snappyTransition }
          }
          exit={
            isReducedMotion
              ? { opacity: 0, transition: exitTransition }
              : { opacity: 0, scale: 0.72, transition: exitTransition }
          }
          className="inline-flex items-center justify-center"
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function TextSwap({ children, swapKey, className }: TextSwapProps): ReactElement {
  const glideTransition = useRubricTransition(RUBRIC_MOTION.glide);
  const fadeTransition = useRubricTransition(RUBRIC_MOTION.fade);
  const exitTransition = useRubricTransition(RUBRIC_MOTION.exit);
  const isReducedMotion = glideTransition !== RUBRIC_MOTION.glide;
  const measureRef = useRef<HTMLSpanElement | null>(null);
  const [widthState, setWidthState] = useState<WidthState>({ width: null, snap: true });

  const resolvedKey =
    swapKey ??
    (typeof children === 'string' || typeof children === 'number' ? String(children) : 'text');

  useEffect(() => {
    const node = measureRef.current;
    if (node === null || typeof ResizeObserver === 'undefined') {
      return;
    }

    const updateWidth = (): void => {
      const nextWidth = node.getBoundingClientRect().width;
      if (nextWidth <= 0) {
        return;
      }
      setWidthState((prev) => {
        if (prev.width === nextWidth && !prev.snap) {
          return prev;
        }
        return {
          width: nextWidth,
          snap: prev.width === null,
        };
      });
    };

    const observer = new ResizeObserver(() => {
      updateWidth();
    });
    observer.observe(node);
    updateWidth();

    return () => {
      observer.disconnect();
    };
  }, []);

  const widthTransition = widthState.snap || isReducedMotion ? ZERO_TRANSITION : glideTransition;

  return (
    <motion.span
      data-slot="text-swap"
      initial={false}
      animate={
        widthState.width !== null && !isReducedMotion
          ? { width: widthState.width }
          : { width: 'auto' }
      }
      transition={widthTransition}
      className={cn(
        'inline-flex items-center overflow-hidden align-baseline whitespace-nowrap',
        className,
      )}
    >
      <span ref={measureRef} className="inline-flex shrink-0 items-center whitespace-nowrap">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={resolvedKey}
            initial={isReducedMotion ? { opacity: 0 } : { opacity: 0, y: 3 }}
            animate={
              isReducedMotion
                ? { opacity: 1, transition: fadeTransition }
                : { opacity: 1, y: 0, transition: fadeTransition }
            }
            exit={
              isReducedMotion
                ? { opacity: 0, transition: exitTransition }
                : { opacity: 0, y: -3, transition: exitTransition }
            }
            className="inline-block whitespace-nowrap"
          >
            {children}
          </motion.span>
        </AnimatePresence>
      </span>
    </motion.span>
  );
}

export function RollingNumber({ value, format, className }: RollingNumberProps): ReactElement {
  const snappyTransition = useRubricTransition(RUBRIC_MOTION.snappy);
  const exitTransition = useRubricTransition(RUBRIC_MOTION.exit);
  const isReducedMotion = snappyTransition !== RUBRIC_MOTION.snappy;
  const [trend, setTrend] = useState<NumberTrend>({
    prevValue: value,
    direction: 'none',
  });

  let direction = trend.direction;
  if (!Object.is(value, trend.prevValue)) {
    direction =
      Number.isNaN(value) || Number.isNaN(trend.prevValue)
        ? 'none'
        : value > trend.prevValue
          ? 'up'
          : 'down';
    setTrend({ prevValue: value, direction });
  }

  const formatted = format !== undefined ? format(value) : String(value);
  const rollContext: RollVariantContext = {
    direction,
    reducedMotion: isReducedMotion,
    enterTransition: snappyTransition,
    exitTransition,
  };

  return (
    <span
      data-slot="rolling-number"
      data-direction={direction}
      className={cn('rubric-numeric relative inline-flex items-center overflow-hidden', className)}
    >
      <AnimatePresence mode="wait" initial={false} custom={rollContext}>
        <motion.span
          key={value}
          custom={rollContext}
          variants={ROLL_VARIANTS}
          initial="enter"
          animate="center"
          exit="exit"
          className="inline-block"
        >
          {formatted}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
