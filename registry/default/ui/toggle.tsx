'use client';

import { Toggle as TogglePrimitive } from '@base-ui/react/toggle';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ReactElement } from 'react';
import { cn } from '@/lib/utils';

export const toggleVariants = cva(
  [
    'inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-transparent text-sm font-medium whitespace-nowrap select-none outline-none',
    'transition-[color,background-color,border-color,box-shadow] duration-[var(--duration-fast)] ease-[var(--ease-out)]',
    'hover:bg-muted hover:text-foreground',
    'aria-pressed:bg-accent aria-pressed:text-accent-foreground data-[pressed]:bg-accent data-[pressed]:text-accent-foreground',
    'focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/45',
    'disabled:cursor-not-allowed disabled:opacity-50',
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ],
  {
    variants: {
      variant: {
        default: 'bg-transparent text-foreground',
        outline:
          'border-input bg-transparent text-foreground hover:bg-accent hover:text-accent-foreground data-[pressed]:border-border data-[pressed]:bg-accent',
      },
      size: {
        sm: "h-[var(--control-h-sm)] min-w-[var(--control-h-sm)] px-2 text-xs [&_svg:not([class*='size-'])]:size-3.5",
        default: 'h-[var(--control-h-md)] min-w-[var(--control-h-md)] px-2.5 text-sm',
        lg: 'h-[var(--control-h-lg)] min-w-[var(--control-h-lg)] px-3 text-sm',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

export type ToggleProps = TogglePrimitive.Props & VariantProps<typeof toggleVariants>;

export function Toggle({
  className,
  variant = 'default',
  size = 'default',
  ...props
}: ToggleProps): ReactElement {
  const variantClasses = toggleVariants({ variant, size });
  const resolvedClassName: TogglePrimitive.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(variantClasses, className(state))
      : cn(variantClasses, className);

  return <TogglePrimitive data-slot="toggle" className={resolvedClassName} {...props} />;
}
