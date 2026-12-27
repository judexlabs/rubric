'use client';

import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps, ReactElement } from 'react';
import { cn } from '@/lib/utils';

const bubbleContentVariants = cva(
  'relative w-fit max-w-full rounded-2xl px-3.5 py-2 text-sm leading-relaxed break-words',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground',
        muted: 'bg-muted text-foreground',
        outline: 'border border-border bg-card text-card-foreground',
      },
      side: {
        start: 'rounded-bl-sm',
        end: 'rounded-br-sm',
      },
    },
    defaultVariants: {
      variant: 'muted',
      side: 'start',
    },
  },
);

export type BubbleProps = useRender.ComponentProps<'div'> & {
  readonly side?: 'start' | 'end';
};

export function Bubble({ className, side = 'start', render, ...props }: BubbleProps): ReactElement {
  return useRender({
    defaultTagName: 'div',
    props: mergeProps<'div'>(
      {
        className: cn(
          'flex w-full min-w-0 flex-col gap-1',
          side === 'end' ? 'items-end' : 'items-start',
          className,
        ),
      },
      props,
    ),
    render,
    state: {
      slot: 'bubble',
      side,
    },
  });
}

export type BubbleGroupProps = ComponentProps<'div'> & {
  readonly side?: 'start' | 'end';
};

export function BubbleGroup({
  className,
  side = 'start',
  ...props
}: BubbleGroupProps): ReactElement {
  return (
    <div
      data-slot="bubble-group"
      data-side={side}
      className={cn(
        'flex w-full min-w-0 flex-col gap-1.5',
        side === 'end' ? 'items-end' : 'items-start',
        className,
      )}
      {...props}
    />
  );
}

export type BubbleContentProps = ComponentProps<'div'> & VariantProps<typeof bubbleContentVariants>;

export function BubbleContent({
  className,
  variant = 'muted',
  side = 'start',
  ...props
}: BubbleContentProps): ReactElement {
  return (
    <div
      data-slot="bubble-content"
      data-variant={variant}
      data-side={side}
      className={cn(bubbleContentVariants({ variant, side }), className)}
      {...props}
    />
  );
}

export function BubbleReactions({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      role="group"
      aria-label="Message reactions"
      data-slot="bubble-reactions"
      className={cn(
        'flex flex-wrap items-center gap-1 pt-0.5 text-xs text-muted-foreground',
        '[&>button]:inline-flex [&>button]:items-center [&>button]:gap-1 [&>button]:rounded-full [&>button]:border [&>button]:border-border [&>button]:bg-background [&>button]:px-2 [&>button]:py-0.5 [&>button]:rubric-numeric',
        className,
      )}
      {...props}
    />
  );
}
