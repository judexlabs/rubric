import type { CatalogItemMeta } from '../../catalog-types.ts';

export const DATE_PICKER_META: CatalogItemMeta = {
  slug: 'date-picker',
  title: 'Date Picker',
  kind: 'component',
  group: 'form-controls',
  summary:
    'Single-date and date-range picker triggers composing Rubric Popover, Button, and Calendar with date-fns formatting.',
  previewMode: 'container',
  examples: [
    {
      id: 'default',
      title: 'Single Date Picker',
      description: 'Popover calendar trigger formatting the chosen date with date-fns.',
      code: `import { useState } from 'react';
import { DatePicker } from '@/components/ui/date-picker';

export function DatePickerExample() {
  const [date, setDate] = useState<Date | undefined>(new Date(2026, 4, 14));
  return <DatePicker value={date} onValueChange={setDate} />;
}`,
    },
    {
      id: 'range',
      title: 'Date Range Picker',
      description: 'Two-month popover picker returning a DateRange object.',
      code: `import { useState } from 'react';
import type { DateRange } from 'react-day-picker';
import { DateRangePicker } from '@/components/ui/date-picker';

export function DateRangePickerExample() {
  const [range, setRange] = useState<DateRange | undefined>({
    from: new Date(2026, 4, 10),
    to: new Date(2026, 4, 16),
  });
  return <DateRangePicker value={range} onValueChange={setRange} />;
}`,
    },
    {
      id: 'presets',
      title: 'With Quick Presets',
      description: 'Optional preset shortcuts rendered beside the calendar on wider viewports.',
      code: `import { useState } from 'react';
import { DatePicker, type DatePickerPreset } from '@/components/ui/date-picker';

const PRESETS: readonly DatePickerPreset[] = [
  { label: 'Launch day', value: new Date(2026, 4, 14) },
  { label: 'Follow-up', value: new Date(2026, 4, 21) },
];

export function DatePickerPresetsExample() {
  const [date, setDate] = useState<Date | undefined>(new Date(2026, 4, 14));
  return <DatePicker value={date} onValueChange={setDate} presets={PRESETS} />;
}`,
    },
  ],
  apis: [
    {
      name: 'DatePicker',
      description: 'Single-date picker popover that closes automatically upon selection.',
      props: [
        { name: 'value', type: 'Date | undefined', description: 'Controlled date value.' },
        {
          name: 'defaultValue',
          type: 'Date | undefined',
          description: 'Initial uncontrolled date value.',
        },
        {
          name: 'onValueChange',
          type: '(date: Date | undefined) => void',
          description: 'Callback invoked when the selected date changes.',
        },
        {
          name: 'presets',
          type: 'readonly DatePickerPreset[]',
          description: 'Optional quick-select date buttons rendered beside or above the calendar.',
        },
        {
          name: 'placeholder',
          type: 'string',
          defaultValue: "'Pick a date'",
          description: 'Text displayed when no date is selected.',
        },
      ],
    },
    {
      name: 'DateRangePicker',
      description: 'Two-month date range picker popover.',
      props: [
        { name: 'value', type: 'DateRange | undefined', description: 'Controlled range value.' },
        {
          name: 'defaultValue',
          type: 'DateRange | undefined',
          description: 'Initial uncontrolled range value.',
        },
        {
          name: 'onValueChange',
          type: '(range: DateRange | undefined) => void',
          description: 'Callback invoked when the selected range changes.',
        },
        {
          name: 'presets',
          type: 'readonly DateRangePreset[]',
          description: 'Optional quick-select range buttons rendered beside or above the calendar.',
        },
        {
          name: 'placeholder',
          type: 'string',
          defaultValue: "'Pick a date range'",
          description: 'Text displayed when no range is selected.',
        },
      ],
    },
  ],
  accessibility: {
    roles: ['button', 'dialog', 'grid'],
    ariaNotes: ['Popover trigger announces expanded state and formatted date label.'],
    keyboard: [
      { key: 'Enter / Space', behavior: 'Opens the calendar popover from the trigger button.' },
      { key: 'Escape', behavior: 'Dismisses the popover and returns focus to the trigger.' },
    ],
    focusAndMotion: ['Inherits Rubric Popover motion presets and focus restoration.'],
    narrowScreenNotes: [
      'Constrains the range popover width with max-w-[var(--available-width)] and stacks months on small screens.',
    ],
  },
};
