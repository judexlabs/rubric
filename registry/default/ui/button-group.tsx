import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps, ReactElement } from 'react';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';

export const buttonGroupVariants = cva(
  [
    'flex w-fit items-stretch',
    '*:focus-visible:relative *:focus-visible:z-10',
    'has-[>[data-slot=button-group]]:gap-2',
  ],
  {
    variants: {
      orientation: {
        horizontal:
          '[&>*:not(:first-child)]:rounded-l-none [&>*:not(:first-child)]:border-l-0 [&>*:not(:last-child)]:rounded-r-none',
        vertical:
          'flex-col [&>*:not(:first-child)]:rounded-t-none [&>*:not(:first-child)]:border-t-0 [&>*:not(:last-child)]:rounded-b-none',
      },
    },
    defaultVariants: {
      orientation: 'horizontal',
    },
  },
);

export type ButtonGroupProps = ComponentProps<'div'> & VariantProps<typeof buttonGroupVariants>;

export function ButtonGroup({
  className,
  orientation = 'horizontal',
  ...props
}: ButtonGroupProps): ReactElement {
  return (
    <div
      role="group"
      data-slot="button-group"
      data-orientation={orientation}
      className={cn(buttonGroupVariants({ orientation }), className)}
      {...props}
    />
  );
}

export function ButtonGroupText({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="button-group-text"
      className={cn(
        'flex items-center gap-2 rounded-md border border-border bg-muted px-2.5 text-sm font-medium text-foreground [&_svg]:pointer-events-none [&_svg:not([class*="size-"])]:size-4',
        className,
      )}
      {...props}
    />
  );
}

export function ButtonGroupSeparator({
  className,
  orientation = 'vertical',
  ...props
}: ComponentProps<typeof Separator>): ReactElement {
  const resolvedClassName: ComponentProps<typeof Separator>['className'] =
    typeof className === 'function'
      ? (state) => cn('relative m-0! self-stretch bg-border', className(state))
      : cn('relative m-0! self-stretch bg-border', className);

  return (
    <Separator
      data-slot="button-group-separator"
      orientation={orientation}
      className={resolvedClassName}
      {...props}
    />
  );
}
