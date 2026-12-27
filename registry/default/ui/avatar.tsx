'use client';

import { Avatar as AvatarPrimitive } from '@base-ui/react/avatar';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps, ReactElement } from 'react';
import { cn } from '@/lib/utils';

const avatarVariants = cva(
  'group/avatar relative flex shrink-0 rounded-full border border-border bg-muted select-none',
  {
    variants: {
      size: {
        sm: 'size-6 text-[10px]',
        default: 'size-8 text-xs',
        lg: 'size-10 text-sm',
      },
    },
    defaultVariants: {
      size: 'default',
    },
  },
);

export type AvatarProps = AvatarPrimitive.Root.Props & VariantProps<typeof avatarVariants>;

export function Avatar({ className, size = 'default', ...props }: AvatarProps): ReactElement {
  const variantClasses = avatarVariants({ size });
  const resolvedClassName: AvatarPrimitive.Root.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(variantClasses, className(state))
      : cn(variantClasses, className);

  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      data-size={size}
      className={resolvedClassName}
      {...props}
    />
  );
}

export function AvatarImage({ className, ...props }: AvatarPrimitive.Image.Props): ReactElement {
  const resolvedClassName: AvatarPrimitive.Image.Props['className'] =
    typeof className === 'function'
      ? (state) => cn('aspect-square size-full rounded-full object-cover', className(state))
      : cn('aspect-square size-full rounded-full object-cover', className);

  return (
    <AvatarPrimitive.Image data-slot="avatar-image" className={resolvedClassName} {...props} />
  );
}

export function AvatarFallback({
  className,
  ...props
}: AvatarPrimitive.Fallback.Props): ReactElement {
  const baseClass =
    'flex size-full items-center justify-center rounded-full bg-muted font-medium text-muted-foreground';
  const resolvedClassName: AvatarPrimitive.Fallback.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(baseClass, className(state))
      : cn(baseClass, className);

  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={resolvedClassName}
      {...props}
    />
  );
}

export function AvatarBadge({ className, ...props }: ComponentProps<'span'>): ReactElement {
  return (
    <span
      data-slot="avatar-badge"
      className={cn(
        'absolute right-0 bottom-0 z-10 inline-flex items-center justify-center rounded-full bg-primary text-primary-foreground ring-2 ring-background select-none',
        'group-data-[size=sm]/avatar:size-2 group-data-[size=default]/avatar:size-2.5 group-data-[size=lg]/avatar:size-3',
        className,
      )}
      {...props}
    />
  );
}

export function AvatarGroup({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="avatar-group"
      className={cn(
        'group/avatar-group flex -space-x-2 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-background',
        className,
      )}
      {...props}
    />
  );
}

export function AvatarGroupCount({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="avatar-group-count"
      className={cn(
        'relative flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-muted font-mono text-xs font-medium text-muted-foreground ring-2 ring-background rubric-numeric',
        className,
      )}
      {...props}
    />
  );
}
