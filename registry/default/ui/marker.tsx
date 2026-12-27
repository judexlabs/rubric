'use client';

import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps, ReactElement } from 'react';
import { cn } from '@/lib/utils';

export const markerVariants = cva(
  'flex w-full items-center justify-center gap-2 text-xs text-muted-foreground',
  {
    variants: {
      variant: {
        default: 'py-2',
        muted: 'mx-auto w-fit rounded-full bg-muted px-3 py-1 text-muted-foreground',
        outline:
          'mx-auto w-fit rounded-full border border-border bg-background px-3 py-1 text-foreground',
        separator:
          'py-2 before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export type MarkerProps = useRender.ComponentProps<'div'> & VariantProps<typeof markerVariants>;

export function Marker({
  className,
  variant = 'default',
  render,
  ...props
}: MarkerProps): ReactElement {
  return useRender({
    defaultTagName: 'div',
    props: mergeProps<'div'>(
      {
        role: variant === 'separator' ? 'separator' : 'status',
        className: cn(markerVariants({ variant }), className),
      },
      props,
    ),
    render,
    state: {
      slot: 'marker',
      variant: variant ?? 'default',
    },
  });
}

export function MarkerIcon({ className, ...props }: ComponentProps<'span'>): ReactElement {
  return (
    <span
      data-slot="marker-icon"
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center [&_svg:not([class*='size-'])]:size-3.5",
        className,
      )}
      {...props}
    />
  );
}

export function MarkerContent({ className, ...props }: ComponentProps<'span'>): ReactElement {
  return (
    <span
      data-slot="marker-content"
      className={cn('min-w-0 leading-none rubric-numeric', className)}
      {...props}
    />
  );
}
