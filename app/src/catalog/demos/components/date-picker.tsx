import { useState, type ReactElement } from 'react';
import type { DateRange } from 'react-day-picker';
import { DatePicker, DateRangePicker } from '@/components/ui/date-picker';

function DatePickerDefaultDemo(): ReactElement {
  const [date, setDate] = useState<Date | undefined>(new Date(2026, 4, 14));
  return <DatePicker value={date} onValueChange={setDate} />;
}

function DatePickerRangeDemo(): ReactElement {
  const [range, setRange] = useState<DateRange | undefined>({
    from: new Date(2026, 4, 10),
    to: new Date(2026, 4, 16),
  });
  return <DateRangePicker value={range} onValueChange={setRange} />;
}

export const DATE_PICKER_DEMO = {
  primary: DatePickerDefaultDemo,
  examples: [DatePickerRangeDemo],
} as const;
