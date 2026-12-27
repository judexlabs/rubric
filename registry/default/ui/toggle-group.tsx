'use client';

import { Toggle as TogglePrimitive } from '@base-ui/react/toggle';
import { ToggleGroup as ToggleGroupPrimitive } from '@base-ui/react/toggle-group';
import type { VariantProps } from 'class-variance-authority';
import { createContext, useContext, useMemo, type ReactElement } from 'react';
import { toggleVariants } from '@/components/ui/toggle';
import { cn } from '@/lib/utils';

type ToggleGroupStyleContextValue = VariantProps<typeof toggleVariants>;

const ToggleGroupContext = createContext<ToggleGroupStyleContextValue>({
  size: 'default',
  variant: 'default',
});

export type ToggleGroupProps<Value extends string = string> = ToggleGroupPrimitive.Props<Value> &
  VariantProps<typeof toggleVariants>;

export function ToggleGroup<Value extends string = string>({
  className,
  variant = 'default',
  size = 'default',
  children,
  ...props
}: ToggleGroupProps<Value>): ReactElement {
  const contextValue = useMemo<ToggleGroupStyleContextValue>(
    () => ({ variant, size }),
    [variant, size],
  );
  const baseClass = cn(
    'group/toggle-group flex w-fit items-center rounded-md',
    variant === 'outline'
      ? 'gap-0 [&>*:not(:first-child)]:rounded-l-none [&>*:not(:first-child)]:border-l-0 [&>*:not(:last-child)]:rounded-r-none'
      : 'gap-1',
  );
  const resolvedClassName: ToggleGroupPrimitive.Props<Value>['className'] =
    typeof className === 'function'
      ? (state) => cn(baseClass, className(state))
      : cn(baseClass, className);

  return (
    <ToggleGroupContext.Provider value={contextValue}>
      <ToggleGroupPrimitive
        data-slot="toggle-group"
        data-variant={variant}
        data-size={size}
        className={resolvedClassName}
        {...props}
      >
        {children}
      </ToggleGroupPrimitive>
    </ToggleGroupContext.Provider>
  );
}

export type ToggleGroupItemProps = TogglePrimitive.Props & VariantProps<typeof toggleVariants>;

export function ToggleGroupItem({
  className,
  variant,
  size,
  ...props
}: ToggleGroupItemProps): ReactElement {
  const context = useContext(ToggleGroupContext);
  const resolvedVariant = variant ?? context.variant ?? 'default';
  const resolvedSize = size ?? context.size ?? 'default';
  const variantClasses = toggleVariants({ variant: resolvedVariant, size: resolvedSize });
  const resolvedClassName: TogglePrimitive.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(variantClasses, 'focus-visible:z-10', className(state))
      : cn(variantClasses, 'focus-visible:z-10', className);

  return (
    <TogglePrimitive
      data-slot="toggle-group-item"
      data-variant={resolvedVariant}
      data-size={resolvedSize}
      className={resolvedClassName}
      {...props}
    />
  );
}
