'use client';

import { format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import { useState, type ReactElement } from 'react';
import type { DateRange } from 'react-day-picker';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

export interface DatePickerPreset {
  readonly label: string;
  readonly value: Date;
}

export interface DatePickerProps {
  readonly value?: Date;
  readonly defaultValue?: Date;
  readonly onValueChange?: (date: Date | undefined) => void;
  readonly presets?: readonly DatePickerPreset[];
  readonly placeholder?: string;
  readonly disabled?: boolean;
  readonly className?: string;
}

const PRESET_LIST_CLASS =
  'flex flex-row flex-wrap gap-1 border-b border-border p-2 sm:flex-col sm:border-r sm:border-b-0';

export function DatePicker({
  value,
  defaultValue,
  onValueChange,
  presets,
  placeholder = 'Pick a date',
  disabled = false,
  className,
}: DatePickerProps): ReactElement {
  const [internalDate, setInternalDate] = useState<Date | undefined>(defaultValue);
  const [open, setOpen] = useState(false);
  const selected = value !== undefined ? value : internalDate;
  const hasPresets = presets !== undefined && presets.length > 0;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        disabled={disabled}
        render={
          <Button
            type="button"
            variant="outline"
            data-slot="date-picker-trigger"
            className={cn(
              'w-56 justify-start text-left font-normal rubric-numeric',
              selected === undefined && 'text-muted-foreground',
              className,
            )}
          />
        }
      >
        <CalendarIcon className="size-4 text-muted-foreground" aria-hidden="true" />
        {selected !== undefined ? format(selected, 'PPP') : <span>{placeholder}</span>}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto max-w-none p-0">
        <div className={cn('flex flex-col', hasPresets && 'sm:flex-row')}>
          {hasPresets ? (
            <div data-slot="date-picker-presets" className={PRESET_LIST_CLASS}>
              {presets.map((preset) => (
                <Button
                  key={preset.label}
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="justify-start font-normal"
                  onClick={() => {
                    if (value === undefined) {
                      setInternalDate(preset.value);
                    }
                    onValueChange?.(preset.value);
                    setOpen(false);
                  }}
                >
                  {preset.label}
                </Button>
              ))}
            </div>
          ) : null}
          <Calendar
            mode="single"
            defaultMonth={selected}
            selected={selected}
            onSelect={(next) => {
              if (value === undefined) {
                setInternalDate(next);
              }
              onValueChange?.(next);
              setOpen(false);
            }}
          />
        </div>
      </PopoverContent>
    </Popover>
  );
}

export interface DateRangePreset {
  readonly label: string;
  readonly value: DateRange;
}

export interface DateRangePickerProps {
  readonly value?: DateRange;
  readonly defaultValue?: DateRange;
  readonly onValueChange?: (range: DateRange | undefined) => void;
  readonly presets?: readonly DateRangePreset[];
  readonly placeholder?: string;
  readonly disabled?: boolean;
  readonly className?: string;
}

export function DateRangePicker({
  value,
  defaultValue,
  onValueChange,
  presets,
  placeholder = 'Pick a date range',
  disabled = false,
  className,
}: DateRangePickerProps): ReactElement {
  const [internalRange, setInternalRange] = useState<DateRange | undefined>(defaultValue);
  const selected = value !== undefined ? value : internalRange;
  const [month, setMonth] = useState<Date | undefined>(selected?.from);
  const hasPresets = presets !== undefined && presets.length > 0;

  const label =
    selected?.from !== undefined
      ? selected.to !== undefined
        ? `${format(selected.from, 'LLL dd, y')} – ${format(selected.to, 'LLL dd, y')}`
        : format(selected.from, 'LLL dd, y')
      : placeholder;

  return (
    <Popover>
      <PopoverTrigger
        disabled={disabled}
        render={
          <Button
            type="button"
            variant="outline"
            data-slot="date-range-picker-trigger"
            className={cn(
              'w-72 justify-start text-left font-normal rubric-numeric',
              selected?.from === undefined && 'text-muted-foreground',
              className,
            )}
          />
        }
      >
        <CalendarIcon className="size-4 text-muted-foreground" aria-hidden="true" />
        <span className="truncate">{label}</span>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto max-w-[var(--available-width)] p-0">
        <div className={cn('flex flex-col', hasPresets && 'sm:flex-row')}>
          {hasPresets ? (
            <div data-slot="date-range-picker-presets" className={PRESET_LIST_CLASS}>
              {presets.map((preset) => (
                <Button
                  key={preset.label}
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="justify-start font-normal"
                  onClick={() => {
                    if (value === undefined) {
                      setInternalRange(preset.value);
                    }
                    if (preset.value.from !== undefined) {
                      setMonth(preset.value.from);
                    }
                    onValueChange?.(preset.value);
                  }}
                >
                  {preset.label}
                </Button>
              ))}
            </div>
          ) : null}
          <Calendar
            mode="range"
            month={month}
            onMonthChange={setMonth}
            selected={selected}
            onSelect={(next) => {
              if (value === undefined) {
                setInternalRange(next);
              }
              onValueChange?.(next);
            }}
            numberOfMonths={2}
          />
        </div>
      </PopoverContent>
    </Popover>
  );
}
