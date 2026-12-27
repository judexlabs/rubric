'use client';

import { NumberField as NumberFieldPrimitive } from '@base-ui/react/number-field';
import { MinusIcon, PlusIcon } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type NumberFieldSize = 'sm' | 'default' | 'lg';

const NUMBER_FIELD_ROOT_CLASS = 'flex flex-col gap-1.5 data-[disabled]:cursor-not-allowed';

const NUMBER_FIELD_GROUP_BASE_CLASS = [
  'group/number-field-group inline-flex w-full min-w-0 items-center overflow-hidden rounded-md border border-input bg-transparent text-sm text-foreground',
  'transition-[color,border-color,box-shadow] duration-[var(--duration-fast)] ease-[var(--ease-out)]',
  'focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/45',
  'aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20',
  'has-[[aria-invalid=true]]:border-destructive has-[[aria-invalid=true]]:ring-2 has-[[aria-invalid=true]]:ring-destructive/20',
  'data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 has-[[data-slot=number-field-input]:disabled]:opacity-50',
].join(' ');

const NUMBER_FIELD_GROUP_SIZE_CLASS: Readonly<Record<NumberFieldSize, string>> = {
  sm: 'h-[var(--control-h-sm)]',
  default: 'h-[var(--control-h-md)]',
  lg: 'h-[var(--control-h-lg)]',
};

const NUMBER_FIELD_STEPPER_CLASS = [
  'inline-flex h-full shrink-0 cursor-pointer items-center justify-center px-2.5 text-muted-foreground select-none',
  'transition-[color,background-color] duration-[var(--duration-fast)] ease-[var(--ease-out)]',
  'not-disabled:not-aria-disabled:hover:bg-accent not-disabled:not-aria-disabled:hover:text-accent-foreground',
  'outline-none focus-visible:bg-accent focus-visible:text-accent-foreground',
  'disabled:cursor-not-allowed disabled:opacity-40 aria-disabled:cursor-not-allowed aria-disabled:opacity-40',
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
].join(' ');

const NUMBER_FIELD_INPUT_CLASS = [
  'rubric-numeric h-full min-w-0 flex-1 bg-transparent px-2 text-center text-sm tabular-nums text-foreground outline-none',
  'placeholder:text-muted-foreground disabled:cursor-not-allowed',
].join(' ');

const NUMBER_FIELD_AFFIX_CLASS =
  'inline-flex shrink-0 items-center px-2 text-sm text-muted-foreground select-none';

export interface NumberFieldScrubAreaProps extends NumberFieldPrimitive.ScrubArea.Props {
  readonly cursor?: ReactNode;
}

export interface NumberFieldGroupProps extends Omit<NumberFieldPrimitive.Group.Props, 'prefix'> {
  readonly size?: NumberFieldSize;
  readonly prefix?: ReactNode;
  readonly suffix?: ReactNode;
}

export function NumberField({
  className,
  ...props
}: NumberFieldPrimitive.Root.Props): ReactElement {
  const resolvedClassName: NumberFieldPrimitive.Root.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(NUMBER_FIELD_ROOT_CLASS, className(state))
      : cn(NUMBER_FIELD_ROOT_CLASS, className);

  return (
    <NumberFieldPrimitive.Root data-slot="number-field" className={resolvedClassName} {...props} />
  );
}

export function NumberFieldScrubArea({
  className,
  direction = 'horizontal',
  cursor,
  children,
  ...props
}: NumberFieldScrubAreaProps): ReactElement {
  const cursorClass = direction === 'vertical' ? 'cursor-ns-resize' : 'cursor-ew-resize';
  const baseClass = cn(
    'inline-flex w-fit items-center gap-1 select-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50',
    cursorClass,
  );
  const resolvedClassName: NumberFieldPrimitive.ScrubArea.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(baseClass, className(state))
      : cn(baseClass, className);

  return (
    <NumberFieldPrimitive.ScrubArea
      data-slot="number-field-scrub-area"
      direction={direction}
      className={resolvedClassName}
      {...props}
    >
      {children}
      {cursor !== undefined && cursor !== null && cursor !== false ? (
        <NumberFieldPrimitive.ScrubAreaCursor data-slot="number-field-scrub-area-cursor">
          {cursor}
        </NumberFieldPrimitive.ScrubAreaCursor>
      ) : null}
    </NumberFieldPrimitive.ScrubArea>
  );
}

export function NumberFieldGroup({
  className,
  size = 'default',
  prefix,
  suffix,
  children,
  ...props
}: NumberFieldGroupProps): ReactElement {
  const baseClass = cn(NUMBER_FIELD_GROUP_BASE_CLASS, NUMBER_FIELD_GROUP_SIZE_CLASS[size]);
  const resolvedClassName: NumberFieldPrimitive.Group.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(baseClass, className(state))
      : cn(baseClass, className);

  return (
    <NumberFieldPrimitive.Group
      data-slot="number-field-group"
      data-size={size}
      className={resolvedClassName}
      {...props}
    >
      {prefix !== undefined && prefix !== null ? (
        <span data-slot="number-field-prefix" className={NUMBER_FIELD_AFFIX_CLASS}>
          {prefix}
        </span>
      ) : null}
      {children}
      {suffix !== undefined && suffix !== null ? (
        <span data-slot="number-field-suffix" className={NUMBER_FIELD_AFFIX_CLASS}>
          {suffix}
        </span>
      ) : null}
    </NumberFieldPrimitive.Group>
  );
}

export function NumberFieldDecrement({
  className,
  children,
  ...props
}: NumberFieldPrimitive.Decrement.Props): ReactElement {
  const baseClass = cn(NUMBER_FIELD_STEPPER_CLASS, 'border-r border-input');
  const resolvedClassName: NumberFieldPrimitive.Decrement.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(baseClass, className(state))
      : cn(baseClass, className);

  return (
    <NumberFieldPrimitive.Decrement
      data-slot="number-field-decrement"
      className={resolvedClassName}
      {...props}
    >
      {children ?? <MinusIcon aria-hidden="true" className="size-3.5" />}
    </NumberFieldPrimitive.Decrement>
  );
}

export function NumberFieldInput({
  className,
  ...props
}: NumberFieldPrimitive.Input.Props): ReactElement {
  const resolvedClassName: NumberFieldPrimitive.Input.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(NUMBER_FIELD_INPUT_CLASS, className(state))
      : cn(NUMBER_FIELD_INPUT_CLASS, className);

  return (
    <NumberFieldPrimitive.Input
      data-slot="number-field-input"
      className={resolvedClassName}
      {...props}
    />
  );
}

export function NumberFieldIncrement({
  className,
  children,
  ...props
}: NumberFieldPrimitive.Increment.Props): ReactElement {
  const baseClass = cn(NUMBER_FIELD_STEPPER_CLASS, 'border-l border-input');
  const resolvedClassName: NumberFieldPrimitive.Increment.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(baseClass, className(state))
      : cn(baseClass, className);

  return (
    <NumberFieldPrimitive.Increment
      data-slot="number-field-increment"
      className={resolvedClassName}
      {...props}
    >
      {children ?? <PlusIcon aria-hidden="true" className="size-3.5" />}
    </NumberFieldPrimitive.Increment>
  );
}
