import type { CatalogItemMeta } from '../../catalog-types.ts';

export const NUMBER_FIELD_META: CatalogItemMeta = {
  slug: 'number-field',
  title: 'Number Field',
  kind: 'component',
  group: 'form-controls',
  summary:
    'Scrubbable numeric input with increment/decrement steppers, prefix/suffix slots, and tabular numerals built on Base UI NumberField.',
  previewMode: 'container',
  examples: [
    {
      id: 'default',
      title: 'Quantity Stepper',
      description: 'Numeric field with decrement/increment buttons and a pointer-scrubbable label.',
      code: `import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
  NumberFieldScrubArea,
} from '@/components/ui/number-field';

export function NumberFieldExample() {
  return (
    <NumberField defaultValue={4} min={0} max={24} className="w-48">
      <NumberFieldScrubArea>
        <label className="text-xs font-medium text-muted-foreground">Seats</label>
      </NumberFieldScrubArea>
      <NumberFieldGroup>
        <NumberFieldDecrement />
        <NumberFieldInput aria-label="Seats" />
        <NumberFieldIncrement />
      </NumberFieldGroup>
    </NumberField>
  );
}`,
    },
    {
      id: 'affix-sizes',
      title: 'Prefix, Suffix & Vertical Scrub',
      description: 'Attach unit affixes and switch scrub direction for compact numeric controls.',
      code: `import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
  NumberFieldScrubArea,
} from '@/components/ui/number-field';

export function NumberFieldAffixExample() {
  return (
    <NumberField defaultValue={250} min={50} max={1000} step={25} className="w-56">
      <NumberFieldScrubArea direction="vertical">
        <label className="text-xs font-medium text-muted-foreground">Timeout</label>
      </NumberFieldScrubArea>
      <NumberFieldGroup size="sm" prefix="~" suffix="ms">
        <NumberFieldDecrement />
        <NumberFieldInput aria-label="Timeout in milliseconds" />
        <NumberFieldIncrement />
      </NumberFieldGroup>
    </NumberField>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'NumberField',
      description: 'Root state container wrapping Base UI NumberField.Root.',
      inherits: 'NumberFieldPrimitive.Root.Props',
      props: [],
    },
    {
      name: 'NumberFieldScrubArea',
      description:
        'Pointer-draggable label surface that adjusts the value horizontally or vertically.',
      inherits: 'NumberFieldPrimitive.ScrubArea.Props',
      props: [
        {
          name: 'direction',
          type: "'horizontal' | 'vertical'",
          defaultValue: "'horizontal'",
          description: 'Axis used for pointer scrubbing and resize cursor feedback.',
        },
        {
          name: 'cursor',
          type: 'ReactNode',
          description: 'Optional custom cursor element rendered inside ScrubAreaCursor.',
        },
      ],
    },
    {
      name: 'NumberFieldGroup',
      description: 'Bordered flex wrapper uniting steppers, affixes, and the numeric input.',
      inherits: "Omit<NumberFieldPrimitive.Group.Props, 'prefix'>",
      props: [
        {
          name: 'size',
          type: "'sm' | 'default' | 'lg'",
          defaultValue: "'default'",
          description: 'Binds control height to --control-h-sm, --control-h-md, or --control-h-lg.',
        },
        {
          name: 'prefix',
          type: 'ReactNode',
          description: 'Leading non-interactive unit or symbol slot.',
        },
        {
          name: 'suffix',
          type: 'ReactNode',
          description: 'Trailing non-interactive unit or symbol slot.',
        },
      ],
    },
    {
      name: 'NumberFieldDecrement',
      description: 'Stepper button that subtracts one step from the current value.',
      inherits: 'NumberFieldPrimitive.Decrement.Props',
      props: [],
    },
    {
      name: 'NumberFieldInput',
      description: 'Centered tabular-nums input backed by Base UI NumberField.Input.',
      inherits: 'NumberFieldPrimitive.Input.Props',
      props: [],
    },
    {
      name: 'NumberFieldIncrement',
      description: 'Stepper button that adds one step to the current value.',
      inherits: 'NumberFieldPrimitive.Increment.Props',
      props: [],
    },
  ],
  accessibility: {
    roles: ['spinbutton', 'button', 'group'],
    ariaNotes: [
      'Base UI wires spinbutton semantics, aria-valuenow/min/max, and disabled states.',
      'Provide an accessible label via NumberFieldScrubArea or aria-label on NumberFieldInput.',
    ],
    keyboard: [
      { key: 'ArrowUp / ArrowDown', behavior: 'Increments or decrements by the configured step.' },
      { key: 'PageUp / PageDown', behavior: 'Steps by larger increments when supported.' },
      { key: 'Home / End', behavior: 'Jumps to min or max bounds when defined.' },
    ],
    focusAndMotion: [
      'Shows a semantic focus-within ring on the outer group and uses explicit CSS transitions only.',
    ],
    narrowScreenNotes: [
      'Input uses min-w-0 flex-1 so prefix, suffix, and stepper buttons remain visible inside narrow containers.',
    ],
  },
};
