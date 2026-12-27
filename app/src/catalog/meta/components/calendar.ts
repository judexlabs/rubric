import type { CatalogItemMeta } from '../../catalog-types.ts';

export const CALENDAR_META: CatalogItemMeta = {
  slug: 'calendar',
  title: 'Calendar',
  kind: 'component',
  group: 'form-controls',
  summary:
    'Single, multiple, and range date selection calendar built on react-day-picker v10 with Rubric button tokens and tabular numerals.',
  previewMode: 'container',
  examples: [
    {
      id: 'default',
      title: 'Single Date',
      description: 'Controlled single-date selection using default styling.',
      code: `import { useState } from 'react';
import { Calendar } from '@/components/ui/calendar';

export function CalendarExample() {
  const [date, setDate] = useState<Date | undefined>(new Date(2026, 4, 14));
  return <Calendar mode="single" selected={date} onSelect={setDate} className="rounded-lg border border-border" />;
}`,
    },
    {
      id: 'range',
      title: 'Date Range',
      description: 'Select start and end dates with range middle highlighting.',
      code: `import { useState } from 'react';
import type { DateRange } from 'react-day-picker';
import { Calendar } from '@/components/ui/calendar';

export function CalendarRangeExample() {
  const [range, setRange] = useState<DateRange | undefined>({
    from: new Date(2026, 4, 10),
    to: new Date(2026, 4, 16),
  });
  return <Calendar mode="range" selected={range} onSelect={setRange} className="rounded-lg border border-border" />;
}`,
    },
  ],
  apis: [
    {
      name: 'Calendar',
      description: 'Styled react-day-picker v10 root component.',
      props: [
        {
          name: 'showOutsideDays',
          type: 'boolean',
          defaultValue: 'true',
          description: 'Displays leading and trailing days from adjacent months.',
        },
        {
          name: 'mode',
          type: "'single' | 'multiple' | 'range'",
          description: 'Selection mode passed to react-day-picker.',
        },
      ],
    },
    {
      name: 'CalendarDayButton',
      description: 'Custom day button applying buttonVariants and range data attributes.',
      props: [
        {
          name: 'modifiers',
          type: 'Modifiers',
          description: 'Day state modifiers supplied by react-day-picker.',
        },
      ],
    },
  ],
  accessibility: {
    roles: ['grid', 'gridcell', 'button'],
    ariaNotes: ['Uses react-day-picker grid semantics with localized day labels.'],
    keyboard: [
      { key: 'Arrow keys', behavior: 'Moves focus between calendar days.' },
      { key: 'PageUp / PageDown', behavior: 'Moves to the previous or next month.' },
      { key: 'Enter / Space', behavior: 'Selects the focused day.' },
    ],
    focusAndMotion: ['Applies visible focus ring via buttonVariants and instant state feedback.'],
    narrowScreenNotes: ['Stacks multiple months vertically below the sm breakpoint.'],
  },
};
