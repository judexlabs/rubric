import { useState, type ReactElement } from 'react';
import type { DateRange } from 'react-day-picker';
import { Calendar } from '@/components/ui/calendar';

function CalendarDefaultDemo(): ReactElement {
  const [date, setDate] = useState<Date | undefined>(new Date(2026, 4, 14));
  return (
    <Calendar
      mode="single"
      selected={date}
      onSelect={setDate}
      defaultMonth={new Date(2026, 4, 1)}
      className="rounded-lg border border-border"
    />
  );
}

function CalendarRangeDemo(): ReactElement {
  const [range, setRange] = useState<DateRange | undefined>({
    from: new Date(2026, 4, 10),
    to: new Date(2026, 4, 16),
  });
  return (
    <Calendar
      mode="range"
      selected={range}
      onSelect={setRange}
      defaultMonth={new Date(2026, 4, 1)}
      className="rounded-lg border border-border"
    />
  );
}

export const CALENDAR_DEMO = {
  primary: CalendarDefaultDemo,
  examples: [CalendarRangeDemo],
} as const;
