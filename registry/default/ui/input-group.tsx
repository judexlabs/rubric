'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps, MouseEvent, ReactElement } from 'react';
import { Button, type ButtonProps } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

const inputGroupAddonVariants = cva(
  [
    'flex h-auto cursor-text items-center justify-center gap-2 py-1.5 text-sm font-medium text-muted-foreground select-none',
    'group-data-[disabled=true]/input-group:opacity-50',
    '[&_kbd]:rounded-[calc(var(--radius)-2px)]',
    "[&_svg:not([class*='size-'])]:size-4",
  ],
  {
    variants: {
      align: {
        'inline-start': 'order-first pl-2.5 has-[>button]:-ml-1 has-[>kbd]:-ml-1',
        'inline-end': 'order-last pr-2.5 has-[>button]:-mr-1 has-[>kbd]:-mr-1',
        'block-start':
          'order-first w-full justify-start border-b border-border px-2.5 pt-2 pb-1.5 group-has-[>input]/input-group:pt-2',
        'block-end':
          'order-last w-full justify-start border-t border-border px-2.5 pt-1.5 pb-2 group-has-[>input]/input-group:pb-2',
      },
    },
    defaultVariants: {
      align: 'inline-start',
    },
  },
);

const inputGroupButtonVariants = cva('flex items-center gap-2 text-sm shadow-none', {
  variants: {
    size: {
      xs: "h-6 gap-1 rounded-[calc(var(--radius)-3px)] px-1.5 [&_svg:not([class*='size-'])]:size-3.5",
      sm: 'h-7 gap-1.5 rounded-[calc(var(--radius)-2px)] px-2',
      'icon-xs':
        "size-6 rounded-[calc(var(--radius)-3px)] p-0 [&_svg:not([class*='size-'])]:size-3.5",
      'icon-sm': 'size-7 rounded-[calc(var(--radius)-2px)] p-0',
    },
  },
  defaultVariants: {
    size: 'xs',
  },
});

export function InputGroup({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="input-group"
      role="group"
      className={cn(
        'group/input-group relative flex h-[var(--control-h-md)] w-full min-w-0 items-center rounded-md border border-input bg-transparent outline-none',
        'transition-[color,border-color,box-shadow] duration-[var(--duration-fast)] ease-[var(--ease-out)]',
        'has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col',
        'has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col',
        'has-[>textarea]:h-auto',
        'has-[[data-slot=input-group-control]:focus-visible]:border-ring has-[[data-slot=input-group-control]:focus-visible]:ring-2 has-[[data-slot=input-group-control]:focus-visible]:ring-ring/45',
        'has-[[data-slot][aria-invalid=true]]:border-destructive has-[[data-slot][aria-invalid=true]]:ring-2 has-[[data-slot][aria-invalid=true]]:ring-destructive/20',
        'has-[[data-slot=input-group-control]:disabled]:opacity-50',
        className,
      )}
      {...props}
    />
  );
}

export type InputGroupAddonProps = ComponentProps<'div'> &
  VariantProps<typeof inputGroupAddonVariants>;

export function InputGroupAddon({
  className,
  align = 'inline-start',
  onClick,
  ...props
}: InputGroupAddonProps): ReactElement {
  const handleClick = (event: MouseEvent<HTMLDivElement>): void => {
    onClick?.(event);
    if (event.defaultPrevented) {
      return;
    }
    if (event.target instanceof Element && event.target.closest('button') !== null) {
      return;
    }
    const control = event.currentTarget.parentElement?.querySelector<HTMLElement>(
      '[data-slot=input-group-control]',
    );
    control?.focus();
  };

  return (
    <div
      data-slot="input-group-addon"
      data-align={align}
      className={cn(inputGroupAddonVariants({ align }), className)}
      onClick={handleClick}
      {...props}
    />
  );
}

export type InputGroupButtonProps = Omit<ButtonProps, 'size'> &
  VariantProps<typeof inputGroupButtonVariants>;

export function InputGroupButton({
  className,
  type = 'button',
  variant = 'ghost',
  size = 'xs',
  ...props
}: InputGroupButtonProps): ReactElement {
  const resolvedClassName: ButtonProps['className'] =
    typeof className === 'function'
      ? (state) => cn(inputGroupButtonVariants({ size }), className(state))
      : cn(inputGroupButtonVariants({ size }), className);

  return (
    <Button
      type={type}
      variant={variant}
      size="xs"
      data-slot="input-group-button"
      data-size={size}
      className={resolvedClassName}
      {...props}
    />
  );
}

export function InputGroupText({ className, ...props }: ComponentProps<'span'>): ReactElement {
  return (
    <span
      data-slot="input-group-text"
      className={cn(
        "flex items-center gap-2 text-sm text-muted-foreground [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  );
}

export function InputGroupInput({
  className,
  ...props
}: ComponentProps<typeof Input>): ReactElement {
  const resolvedClassName: ComponentProps<typeof Input>['className'] =
    typeof className === 'function'
      ? (state) =>
          cn(
            'h-full flex-1 rounded-none border-0 bg-transparent shadow-none ring-0 focus-visible:ring-0 aria-invalid:ring-0',
            className(state),
          )
      : cn(
          'h-full flex-1 rounded-none border-0 bg-transparent shadow-none ring-0 focus-visible:ring-0 aria-invalid:ring-0',
          className,
        );

  return <Input data-slot="input-group-control" className={resolvedClassName} {...props} />;
}

export function InputGroupTextarea({
  className,
  ...props
}: ComponentProps<typeof Textarea>): ReactElement {
  return (
    <Textarea
      data-slot="input-group-control"
      className={cn(
        'flex-1 resize-none rounded-none border-0 bg-transparent py-2 shadow-none ring-0 focus-visible:ring-0 aria-invalid:ring-0',
        className,
      )}
      {...props}
    />
  );
}
