'use client';

import { useAnimationControls, type Transition } from 'motion/react';
import {
  useCallback,
  useEffect,
  useImperativeHandle,
  type ComponentProps,
  type MouseEvent,
  type MouseEventHandler,
  type Ref,
} from 'react';
import { useRubricTransition } from '@/lib/motion';

const REDUCED_MOTION_SENTINEL: Transition = { duration: 1 };

export type IconMotionTrigger = 'hover' | 'active' | 'mount' | 'ambient';

export interface AnimatedIconHandle {
  readonly startAnimation: () => void;
  readonly stopAnimation: () => void;
}

export interface AnimatedIconProps extends Omit<ComponentProps<'svg'>, 'ref'> {
  readonly ref?: Ref<AnimatedIconHandle>;
  readonly size?: number | string;
  readonly strokeWidth?: number | string;
  readonly trigger?: IconMotionTrigger;
  readonly active?: boolean;
  readonly label?: string;
}

export interface UseIconMotionOptions {
  readonly defaultTrigger: IconMotionTrigger;
  readonly trigger?: IconMotionTrigger;
  readonly active?: boolean;
  readonly ref?: Ref<AnimatedIconHandle>;
  readonly label?: string;
  readonly 'aria-label'?: string;
  readonly 'aria-hidden'?: ComponentProps<'svg'>['aria-hidden'];
  readonly onMouseEnter?: MouseEventHandler<SVGSVGElement>;
  readonly onMouseLeave?: MouseEventHandler<SVGSVGElement>;
}

export function useIconMotion({
  defaultTrigger,
  trigger,
  active,
  ref,
  label,
  'aria-label': ariaLabel,
  'aria-hidden': ariaHidden,
  onMouseEnter,
  onMouseLeave,
}: UseIconMotionOptions): {
  readonly controls: ReturnType<typeof useAnimationControls>;
  readonly isReducedMotion: boolean;
  readonly svgProps: {
    readonly role?: 'img';
    readonly 'aria-label'?: string;
    readonly 'aria-hidden'?: ComponentProps<'svg'>['aria-hidden'];
    readonly focusable: 'false';
    readonly onMouseEnter: MouseEventHandler<SVGSVGElement>;
    readonly onMouseLeave: MouseEventHandler<SVGSVGElement>;
  };
} {
  const controls = useAnimationControls();
  const isReducedMotion = useRubricTransition(REDUCED_MOTION_SENTINEL) !== REDUCED_MOTION_SENTINEL;
  const effectiveTrigger = trigger ?? defaultTrigger;

  const startAnimation = useCallback((): void => {
    if (isReducedMotion) {
      return;
    }
    controls.stop();
    controls.set('normal');
    void controls.start('animate');
  }, [controls, isReducedMotion]);

  const stopAnimation = useCallback((): void => {
    controls.stop();
    controls.set('normal');
  }, [controls]);

  useImperativeHandle(
    ref,
    () => ({
      startAnimation,
      stopAnimation,
    }),
    [startAnimation, stopAnimation],
  );

  useEffect(() => {
    if (isReducedMotion) {
      controls.stop();
      controls.set('normal');
      return;
    }
    if (effectiveTrigger === 'ambient') {
      if (active !== false) {
        void controls.start('animate');
      } else {
        controls.stop();
        controls.set('normal');
      }
      return;
    }
    if (active === true) {
      controls.stop();
      controls.set('normal');
      void controls.start('animate');
      return;
    }
    if (active === false) {
      controls.stop();
      controls.set('normal');
      return;
    }
    if (effectiveTrigger === 'mount') {
      void controls.start('animate');
    }
  }, [effectiveTrigger, active, isReducedMotion, controls]);

  useEffect(
    () => () => {
      controls.stop();
    },
    [controls],
  );

  const handleMouseEnter = useCallback(
    (event: MouseEvent<SVGSVGElement>): void => {
      if (effectiveTrigger === 'hover' && active === undefined) {
        startAnimation();
      }
      onMouseEnter?.(event);
    },
    [effectiveTrigger, active, startAnimation, onMouseEnter],
  );

  const handleMouseLeave = useCallback(
    (event: MouseEvent<SVGSVGElement>): void => {
      onMouseLeave?.(event);
    },
    [onMouseLeave],
  );

  const resolvedLabel = label ?? ariaLabel;
  const hasLabel = typeof resolvedLabel === 'string' && resolvedLabel.trim().length > 0;

  const svgProps = hasLabel
    ? {
        role: 'img' as const,
        'aria-label': resolvedLabel,
        'aria-hidden': ariaHidden,
        focusable: 'false' as const,
        onMouseEnter: handleMouseEnter,
        onMouseLeave: handleMouseLeave,
      }
    : {
        'aria-hidden': ariaHidden ?? true,
        focusable: 'false' as const,
        onMouseEnter: handleMouseEnter,
        onMouseLeave: handleMouseLeave,
      };

  return {
    controls,
    isReducedMotion,
    svgProps,
  };
}
