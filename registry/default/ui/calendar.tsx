'use client';

import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import type { ComponentProps, ReactElement } from 'react';
import { DayPicker, type DayButtonProps } from 'react-day-picker';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function CalendarDayButton({
  className,
  day: _day,
  modifiers,
  ...props
}: DayButtonProps): ReactElement {
  return (
    <button
      type="button"
      data-slot="calendar-day-button"
      data-selected={modifiers.selected ? 'true' : undefined}
      data-range-start={modifiers.range_start ? 'true' : undefined}
      data-range-end={modifiers.range_end ? 'true' : undefined}
      data-range-middle={modifiers.range_middle ? 'true' : undefined}
      className={cn(
        buttonVariants({ variant: 'ghost', size: 'icon-sm' }),
        'size-8 p-0 font-normal rubric-numeric',
        'data-[selected=true]:bg-primary data-[selected=true]:text-primary-foreground data-[selected=true]:hover:bg-primary/90',
        'data-[range-middle=true]:rounded-none data-[range-middle=true]:bg-accent data-[range-middle=true]:text-accent-foreground',
        'data-[range-start=true]:rounded-r-none data-[range-end=true]:rounded-l-none',
        className,
      )}
      {...props}
    />
  );
}

export type CalendarProps = ComponentProps<typeof DayPicker>;

export function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: CalendarProps): ReactElement {
  return (
    <DayPicker
      data-slot="calendar"
      showOutsideDays={showOutsideDays}
      className={cn('w-fit bg-background p-3 text-foreground select-none', className)}
      classNames={{
        months: 'relative flex flex-col gap-4 sm:flex-row',
        month: 'flex flex-col gap-3',
        month_caption: 'relative flex h-8 items-center justify-center px-8',
        caption_label: 'text-sm font-medium',
        nav: 'absolute inset-x-0 top-0 flex h-8 items-center justify-between',
        button_previous: cn(buttonVariants({ variant: 'outline', size: 'icon-xs' }), 'size-7 p-0'),
        button_next: cn(buttonVariants({ variant: 'outline', size: 'icon-xs' }), 'size-7 p-0'),
        month_grid: 'w-full border-collapse',
        weekdays: 'flex',
        weekday: 'w-8 text-center text-xs font-normal text-muted-foreground',
        weeks: 'flex flex-col gap-1 mt-1',
        week: 'flex w-full',
        day: 'relative size-8 p-0 text-center text-sm',
        today: 'font-semibold text-foreground underline underline-offset-4',
        outside: 'text-muted-foreground/50',
        disabled: 'opacity-40 pointer-events-none',
        hidden: 'invisible',
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation, ...chevronProps }) =>
          orientation === 'left' ? (
            <ChevronLeftIcon className="size-4" aria-hidden="true" {...chevronProps} />
          ) : (
            <ChevronRightIcon className="size-4" aria-hidden="true" {...chevronProps} />
          ),
        DayButton: CalendarDayButton,
      }}
      {...props}
    />
  );
}
