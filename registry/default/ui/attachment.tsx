'use client';

import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps, ReactElement } from 'react';
import { Button, type ButtonProps } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const attachmentVariants = cva(
  [
    'group/attachment relative flex min-w-0 items-center gap-2.5 rounded-lg border border-border bg-card text-card-foreground',
    'transition-[background-color,border-color,box-shadow] duration-[var(--duration-fast)] ease-[var(--ease-out)]',
    'data-[status=error]:border-destructive/45 data-[status=error]:bg-destructive/5',
  ],
  {
    variants: {
      variant: {
        default: 'p-2.5',
        compact: 'px-2.5 py-1.5',
      },
      size: {
        default: 'text-sm',
        sm: 'text-xs',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

export type AttachmentProps = ComponentProps<'div'> &
  VariantProps<typeof attachmentVariants> & {
    readonly status?: 'idle' | 'uploading' | 'error';
  };

export function Attachment({
  className,
  variant = 'default',
  size = 'default',
  status = 'idle',
  ...props
}: AttachmentProps): ReactElement {
  return (
    <div
      data-slot="attachment"
      data-variant={variant}
      data-status={status}
      className={cn(attachmentVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export function AttachmentGroup({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      role="list"
      data-slot="attachment-group"
      className={cn('flex flex-wrap gap-2', className)}
      {...props}
    />
  );
}

const attachmentMediaVariants = cva(
  'flex shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted text-muted-foreground',
  {
    variants: {
      variant: {
        icon: "size-9 border border-border/60 [&_svg:not([class*='size-'])]:size-4",
        image: 'size-10 [&_img]:size-full [&_img]:object-cover',
      },
    },
    defaultVariants: {
      variant: 'icon',
    },
  },
);

export type AttachmentMediaProps = ComponentProps<'div'> &
  VariantProps<typeof attachmentMediaVariants>;

export function AttachmentMedia({
  className,
  variant = 'icon',
  ...props
}: AttachmentMediaProps): ReactElement {
  return (
    <div
      data-slot="attachment-media"
      data-variant={variant}
      className={cn(attachmentMediaVariants({ variant }), className)}
      {...props}
    />
  );
}

export function AttachmentContent({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="attachment-content"
      className={cn('flex min-w-0 flex-1 flex-col gap-0.5', className)}
      {...props}
    />
  );
}

export function AttachmentTitle({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="attachment-title"
      className={cn('truncate font-medium leading-tight text-foreground', className)}
      {...props}
    />
  );
}

export function AttachmentDescription({
  className,
  ...props
}: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="attachment-description"
      className={cn(
        'truncate text-xs leading-tight text-muted-foreground rubric-numeric',
        className,
      )}
      {...props}
    />
  );
}

export function AttachmentActions({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="attachment-actions"
      className={cn('ml-auto flex shrink-0 items-center gap-1', className)}
      {...props}
    />
  );
}

export function AttachmentAction({
  className,
  variant = 'ghost',
  size = 'icon-xs',
  ...props
}: ButtonProps): ReactElement {
  const resolvedClassName: ButtonProps['className'] =
    typeof className === 'function'
      ? (state) => cn('text-muted-foreground hover:text-foreground', className(state))
      : cn('text-muted-foreground hover:text-foreground', className);

  return (
    <Button
      type="button"
      data-slot="attachment-action"
      variant={variant}
      size={size}
      className={resolvedClassName}
      {...props}
    />
  );
}

export type AttachmentTriggerProps = useRender.ComponentProps<'button'>;

export function AttachmentTrigger({
  className,
  render,
  ...props
}: AttachmentTriggerProps): ReactElement {
  return useRender({
    defaultTagName: 'button',
    props: mergeProps<'button'>(
      {
        type: render === undefined ? 'button' : undefined,
        className: cn(
          'flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-md text-left outline-none',
          'focus-visible:ring-2 focus-visible:ring-ring/45 focus-visible:ring-offset-1 focus-visible:ring-offset-background',
          className,
        ),
      },
      props,
    ),
    render,
    state: {
      slot: 'attachment-trigger',
    },
  });
}
