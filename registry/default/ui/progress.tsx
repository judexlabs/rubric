'use client';

import { Progress as ProgressPrimitive } from '@base-ui/react/progress';
import { motion } from 'motion/react';
import type { ReactElement } from 'react';
import { RUBRIC_MOTION, useRubricTransition } from '@/lib/motion';
import { cn } from '@/lib/utils';

export function Progress({
  className,
  children,
  ...props
}: ProgressPrimitive.Root.Props): ReactElement {
  const resolvedClassName: ProgressPrimitive.Root.Props['className'] =
    typeof className === 'function'
      ? (state) => cn('flex w-full flex-col gap-1.5', className(state))
      : cn('flex w-full flex-col gap-1.5', className);

  return (
    <ProgressPrimitive.Root data-slot="progress" className={resolvedClassName} {...props}>
      {children ?? (
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      )}
    </ProgressPrimitive.Root>
  );
}

export function ProgressTrack({
  className,
  ...props
}: ProgressPrimitive.Track.Props): ReactElement {
  const resolvedClassName: ProgressPrimitive.Track.Props['className'] =
    typeof className === 'function'
      ? (state) =>
          cn('relative h-1.5 w-full overflow-hidden rounded-full bg-muted', className(state))
      : cn('relative h-1.5 w-full overflow-hidden rounded-full bg-muted', className);

  return (
    <ProgressPrimitive.Track data-slot="progress-track" className={resolvedClassName} {...props} />
  );
}

export function ProgressIndicator({
  className,
  ...props
}: ProgressPrimitive.Indicator.Props): ReactElement {
  const transition = useRubricTransition(RUBRIC_MOTION.snappy);
  const resolvedClassName: ProgressPrimitive.Indicator.Props['className'] =
    typeof className === 'function'
      ? (state) =>
          cn(
            'h-full rounded-full bg-primary data-[indeterminate]:w-1/3 data-[indeterminate]:animate-pulse',
            className(state),
          )
      : cn(
          'h-full rounded-full bg-primary data-[indeterminate]:w-1/3 data-[indeterminate]:animate-pulse',
          className,
        );

  return (
    <ProgressPrimitive.Indicator
      data-slot="progress-indicator"
      className={resolvedClassName}
      render={(indicatorProps, state) => {
        const {
          onDrag: _onDrag,
          onDragStart: _onDragStart,
          onDragEnd: _onDragEnd,
          onAnimationStart: _onAnimationStart,
          style,
          ...rest
        } = indicatorProps;
        if (state.status === 'indeterminate') {
          return <div {...rest} style={style} />;
        }
        return (
          <motion.div
            {...rest}
            initial={false}
            animate={{ width: style?.width ?? '0%' }}
            transition={transition}
          />
        );
      }}
      {...props}
    />
  );
}

export function ProgressLabel({
  className,
  ...props
}: ProgressPrimitive.Label.Props): ReactElement {
  const resolvedClassName: ProgressPrimitive.Label.Props['className'] =
    typeof className === 'function'
      ? (state) => cn('text-sm font-medium text-foreground', className(state))
      : cn('text-sm font-medium text-foreground', className);

  return (
    <ProgressPrimitive.Label data-slot="progress-label" className={resolvedClassName} {...props} />
  );
}

export function ProgressValue({
  className,
  ...props
}: ProgressPrimitive.Value.Props): ReactElement {
  const resolvedClassName: ProgressPrimitive.Value.Props['className'] =
    typeof className === 'function'
      ? (state) =>
          cn('ml-auto font-mono text-xs text-muted-foreground rubric-numeric', className(state))
      : cn('ml-auto font-mono text-xs text-muted-foreground rubric-numeric', className);

  return (
    <ProgressPrimitive.Value data-slot="progress-value" className={resolvedClassName} {...props} />
  );
}
