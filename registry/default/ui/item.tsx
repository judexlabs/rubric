'use client';

import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps, ReactElement } from 'react';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';

export const itemVariants = cva(
  [
    'group/item flex w-full min-w-0 flex-wrap items-center rounded-lg border text-sm outline-none',
    'transition-[color,background-color,border-color] duration-[var(--duration-fast)] ease-[var(--ease-out)]',
    'focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/45',
    '[a]:hover:bg-accent/60 [button]:hover:bg-accent/60',
  ],
  {
    variants: {
      variant: {
        default: 'border-transparent bg-transparent',
        outline: 'border-border bg-background',
        muted: 'border-transparent bg-muted/60',
      },
      size: {
        default: 'gap-3.5 px-4 py-3',
        sm: 'gap-2.5 px-3 py-2.5',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

const itemMediaVariants = cva(
  'flex shrink-0 items-center justify-center gap-2 group-has-data-[slot=item-description]/item:translate-y-0.5 group-has-data-[slot=item-description]/item:self-start [&_svg]:pointer-events-none',
  {
    variants: {
      variant: {
        default: 'bg-transparent text-muted-foreground',
        icon: "size-8 rounded-md border border-border bg-muted text-foreground [&_svg:not([class*='size-'])]:size-4",
        image:
          'size-10 overflow-hidden rounded-md border border-border [&_img]:size-full [&_img]:object-cover',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export type ItemProps = useRender.ComponentProps<'div'> & VariantProps<typeof itemVariants>;

export function Item({
  className,
  variant = 'default',
  size = 'default',
  render,
  ...props
}: ItemProps): ReactElement {
  return useRender({
    defaultTagName: 'div',
    render,
    props: mergeProps<'div'>(
      {
        className: cn(itemVariants({ variant, size }), className),
      },
      props,
    ),
    state: {
      slot: 'item',
      variant,
      size,
    },
  });
}

export function ItemGroup({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      role="list"
      data-slot="item-group"
      className={cn('group/item-group flex w-full min-w-0 flex-col gap-1', className)}
      {...props}
    />
  );
}

export function ItemSeparator({
  className,
  ...props
}: ComponentProps<typeof Separator>): ReactElement {
  const resolvedClassName: ComponentProps<typeof Separator>['className'] =
    typeof className === 'function'
      ? (state) => cn('my-0', className(state))
      : cn('my-0', className);

  return (
    <Separator
      data-slot="item-separator"
      orientation="horizontal"
      className={resolvedClassName}
      {...props}
    />
  );
}

export type ItemMediaProps = ComponentProps<'div'> & VariantProps<typeof itemMediaVariants>;

export function ItemMedia({
  className,
  variant = 'default',
  ...props
}: ItemMediaProps): ReactElement {
  return (
    <div
      data-slot="item-media"
      data-variant={variant}
      className={cn(itemMediaVariants({ variant }), className)}
      {...props}
    />
  );
}

export function ItemContent({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="item-content"
      className={cn('flex min-w-0 flex-1 flex-col gap-0.5', className)}
      {...props}
    />
  );
}

export function ItemTitle({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="item-title"
      className={cn(
        'flex w-fit max-w-full items-center gap-2 text-sm leading-snug font-medium text-foreground',
        className,
      )}
      {...props}
    />
  );
}

export function ItemDescription({ className, ...props }: ComponentProps<'p'>): ReactElement {
  return (
    <p
      data-slot="item-description"
      className={cn(
        'line-clamp-2 text-sm leading-normal text-muted-foreground [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-foreground',
        className,
      )}
      {...props}
    />
  );
}

export function ItemActions({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="item-actions"
      className={cn('ml-auto flex shrink-0 items-center gap-2', className)}
      {...props}
    />
  );
}

export function ItemHeader({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="item-header"
      className={cn('flex basis-full items-center justify-between gap-2', className)}
      {...props}
    />
  );
}

export function ItemFooter({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="item-footer"
      className={cn('flex basis-full items-center justify-between gap-2', className)}
      {...props}
    />
  );
}
