import { useState, type ReactElement } from 'react';
import type { DateRange } from 'react-day-picker';
import { DatePicker, DateRangePicker, type DatePickerPreset } from '@/components/ui/date-picker';

const DATE_PRESETS: readonly DatePickerPreset[] = [
  { label: 'Launch day', value: new Date(2026, 4, 14) },
  { label: 'Follow-up', value: new Date(2026, 4, 21) },
];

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

function DatePickerPresetsDemo(): ReactElement {
  const [date, setDate] = useState<Date | undefined>(new Date(2026, 4, 14));
  return <DatePicker value={date} onValueChange={setDate} presets={DATE_PRESETS} />;
}

export const DATE_PICKER_DEMO = {
  primary: DatePickerDefaultDemo,
  examples: [DatePickerRangeDemo, DatePickerPresetsDemo],
} as const;
