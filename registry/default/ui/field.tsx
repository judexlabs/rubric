'use client';

import { Field as FieldPrimitive } from '@base-ui/react/field';
import { Fieldset as FieldsetPrimitive } from '@base-ui/react/fieldset';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps, ReactElement } from 'react';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';

const fieldVariants = cva('group/field flex w-full gap-2.5 data-[invalid=true]:text-destructive', {
  variants: {
    orientation: {
      vertical: 'flex-col [&>*]:w-full [&>.sr-only]:w-auto',
      horizontal:
        'flex-row items-center [&>[data-slot=field-label]]:flex-auto has-[>[data-slot=field-content]]:items-start',
      responsive:
        'flex-col sm:flex-row sm:items-center [&>*]:w-full sm:[&>*]:w-auto [&>.sr-only]:w-auto sm:[&>[data-slot=field-label]]:flex-auto',
    },
  },
  defaultVariants: {
    orientation: 'vertical',
  },
});

export function FieldSet({ className, ...props }: FieldsetPrimitive.Root.Props): ReactElement {
  const resolvedClassName: FieldsetPrimitive.Root.Props['className'] =
    typeof className === 'function'
      ? (state) =>
          cn(
            'flex flex-col gap-5 has-[>[data-slot=checkbox-group]]:gap-3 has-[>[data-slot=radio-group]]:gap-3',
            className(state),
          )
      : cn(
          'flex flex-col gap-5 has-[>[data-slot=checkbox-group]]:gap-3 has-[>[data-slot=radio-group]]:gap-3',
          className,
        );

  return <FieldsetPrimitive.Root data-slot="field-set" className={resolvedClassName} {...props} />;
}

export type FieldLegendProps = FieldsetPrimitive.Legend.Props & {
  readonly variant?: 'legend' | 'label';
};

export function FieldLegend({
  className,
  variant = 'legend',
  ...props
}: FieldLegendProps): ReactElement {
  const baseClass = cn(
    'mb-1.5 font-medium text-foreground',
    variant === 'legend' ? 'text-base' : 'text-sm',
  );
  const resolvedClassName: FieldsetPrimitive.Legend.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(baseClass, className(state))
      : cn(baseClass, className);

  return (
    <FieldsetPrimitive.Legend
      data-slot="field-legend"
      data-variant={variant}
      className={resolvedClassName}
      {...props}
    />
  );
}

export function FieldGroup({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="field-group"
      className={cn(
        'group/field-group flex w-full flex-col gap-5 data-[slot=checkbox-group]:gap-3',
        className,
      )}
      {...props}
    />
  );
}

export type FieldProps = FieldPrimitive.Root.Props & VariantProps<typeof fieldVariants>;

export function Field({ className, orientation = 'vertical', ...props }: FieldProps): ReactElement {
  const variantClasses = fieldVariants({ orientation });
  const resolvedClassName: FieldPrimitive.Root.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(variantClasses, className(state))
      : cn(variantClasses, className);

  return (
    <FieldPrimitive.Root
      data-slot="field"
      data-orientation={orientation}
      className={resolvedClassName}
      {...props}
    />
  );
}

export function FieldContent({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="field-content"
      className={cn('flex flex-1 flex-col gap-1 leading-snug', className)}
      {...props}
    />
  );
}

export function FieldLabel({ className, ...props }: ComponentProps<typeof Label>): ReactElement {
  return (
    <Label
      data-slot="field-label"
      className={cn(
        'group/field-label flex w-fit gap-2 leading-snug text-foreground group-data-[disabled=true]/field:opacity-50',
        'has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:flex-col has-[>[data-slot=field]]:rounded-md has-[>[data-slot=field]]:border has-[>[data-slot=field]]:border-border',
        className,
      )}
      {...props}
    />
  );
}

export function FieldTitle({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="field-label"
      className={cn(
        'flex w-fit items-center gap-2 text-sm leading-snug font-medium text-foreground group-data-[disabled=true]/field:opacity-50',
        className,
      )}
      {...props}
    />
  );
}

export function FieldDescription({
  className,
  ...props
}: FieldPrimitive.Description.Props): ReactElement {
  const baseClass =
    'text-sm leading-normal text-muted-foreground [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-foreground';
  const resolvedClassName: FieldPrimitive.Description.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(baseClass, className(state))
      : cn(baseClass, className);

  return (
    <FieldPrimitive.Description
      data-slot="field-description"
      className={resolvedClassName}
      {...props}
    />
  );
}

export function FieldSeparator({
  children,
  className,
  ...props
}: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="field-separator"
      data-content={children !== undefined ? 'true' : undefined}
      className={cn('relative -my-2 h-5 text-sm', className)}
      {...props}
    >
      <Separator className="absolute inset-0 top-1/2" />
      {children !== undefined ? (
        <span
          data-slot="field-separator-content"
          className="relative mx-auto block w-fit bg-background px-2 text-xs text-muted-foreground"
        >
          {children}
        </span>
      ) : null}
    </div>
  );
}

export function FieldError({
  className,
  children,
  match,
  ...props
}: FieldPrimitive.Error.Props): ReactElement {
  const resolvedClassName: FieldPrimitive.Error.Props['className'] =
    typeof className === 'function'
      ? (state) => cn('text-xs font-medium text-destructive', className(state))
      : cn('text-xs font-medium text-destructive', className);

  return (
    <FieldPrimitive.Error
      data-slot="field-error"
      role="alert"
      match={match ?? (children !== undefined ? true : undefined)}
      className={resolvedClassName}
      {...props}
    >
      {children}
    </FieldPrimitive.Error>
  );
}
