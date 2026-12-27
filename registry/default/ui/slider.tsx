'use client';

import { Slider as SliderPrimitive } from '@base-ui/react/slider';
import type { ReactElement } from 'react';
import { cn } from '@/lib/utils';

const SLIDER_ROOT_CLASS =
  'relative flex w-full touch-none items-center select-none data-[disabled]:opacity-50 data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-40 data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-col';

function resolveThumbCount(
  value: number | readonly number[] | undefined,
  defaultValue: number | readonly number[] | undefined,
): number {
  if (Array.isArray(value)) {
    return value.length;
  }
  if (Array.isArray(defaultValue)) {
    return defaultValue.length;
  }
  return 1;
}

export function Slider<Value extends number | readonly number[] = number | readonly number[]>({
  className,
  value,
  defaultValue,
  orientation = 'horizontal',
  ...props
}: SliderPrimitive.Root.Props<Value>): ReactElement {
  const thumbCount = resolveThumbCount(value, defaultValue);
  const resolvedClassName: SliderPrimitive.Root.Props<Value>['className'] =
    typeof className === 'function'
      ? (state) => cn(SLIDER_ROOT_CLASS, className(state))
      : cn(SLIDER_ROOT_CLASS, className);

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      value={value}
      defaultValue={defaultValue}
      orientation={orientation}
      className={resolvedClassName}
      {...props}
    >
      <SliderPrimitive.Control
        data-slot="slider-control"
        className="flex w-full cursor-pointer items-center py-2 data-[disabled]:cursor-not-allowed data-[orientation=vertical]:h-full data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-col data-[orientation=vertical]:px-2 data-[orientation=vertical]:py-0"
      >
        <SliderPrimitive.Track
          data-slot="slider-track"
          className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-muted select-none data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1.5"
        >
          <SliderPrimitive.Indicator
            data-slot="slider-range"
            className="bg-primary select-none data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full"
          />
        </SliderPrimitive.Track>
        {Array.from({ length: thumbCount }, (_, index) => (
          <SliderPrimitive.Thumb
            key={index}
            index={index}
            data-slot="slider-thumb"
            className={cn(
              'block size-4 shrink-0 cursor-grab rounded-full border border-primary bg-background shadow-xs outline-none active:cursor-grabbing',
              'transition-[box-shadow,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)]',
              'hover:ring-4 hover:ring-ring/25',
              'focus-visible:ring-4 focus-visible:ring-ring/40',
              'disabled:cursor-not-allowed disabled:opacity-50',
            )}
          />
        ))}
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  );
}
