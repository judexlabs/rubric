import type { CatalogItemMeta } from '../../catalog-types.ts';

export const RADIO_GROUP_META: CatalogItemMeta = {
  slug: 'radio-group',
  title: 'Radio Group',
  kind: 'component',
  group: 'form-controls',
  summary:
    'Mutually exclusive selection group built on Base UI RadioGroup and Radio with a spring-animated indicator dot.',
  previewMode: 'container',
  examples: [
    {
      id: 'basic',
      title: 'Theme Selection',
      description:
        'Combine RadioGroup and RadioGroupItem with labels for mutually exclusive options.',
      code: `import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

export function RadioGroupBasicExample() {
  return (
    <RadioGroup defaultValue="neutral" aria-label="Surface preset">
      <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
        <RadioGroupItem value="neutral" />
        <span>Neutral</span>
      </label>
      <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
        <RadioGroupItem value="paper" />
        <span>Paper & Obsidian</span>
      </label>
    </RadioGroup>
  );
}`,
    },
    {
      id: 'disabled-item',
      title: 'Disabled Option',
      description: 'Individual items or the entire group can be disabled while preserving layout.',
      code: `import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

export function RadioGroupDisabledExample() {
  return (
    <RadioGroup defaultValue="default" aria-label="Density mode">
      <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
        <RadioGroupItem value="default" />
        <span>Default density</span>
      </label>
      <label className="inline-flex items-center gap-2 text-sm text-muted-foreground">
        <RadioGroupItem value="compact" disabled />
        <span>Compact density (locked)</span>
      </label>
    </RadioGroup>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'RadioGroup',
      description: 'Group container managing roving selection and value state across radio items.',
      inherits: 'RadioGroupPrimitive.Props<Value> (@base-ui/react/radio-group)',
      props: [
        {
          name: 'value',
          type: 'Value',
          description: 'Controlled selected option value.',
        },
        {
          name: 'defaultValue',
          type: 'Value',
          description: 'Initial selected value for uncontrolled usage.',
        },
        {
          name: 'onValueChange',
          type: '(value: Value, eventDetails: RadioGroupPrimitive.ChangeEventDetails) => void',
          description: 'Callback fired when the selected radio item changes.',
        },
        {
          name: 'disabled',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Disables every RadioGroupItem inside the group.',
        },
        {
          name: 'className',
          type: 'string | ((state: RadioGroupPrimitive.State) => string | undefined)',
          description: 'Additional classes or Base UI state-driven className callback.',
        },
      ],
    },
    {
      name: 'RadioGroupItem',
      description: 'Individual radio button with keepMounted Indicator and Motion scale animation.',
      inherits: 'RadioPrimitive.Root.Props<Value> (@base-ui/react/radio)',
      props: [
        {
          name: 'value',
          type: 'Value',
          description: 'Unique option value matched against RadioGroup value.',
        },
        {
          name: 'disabled',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Prevents selecting this individual option.',
        },
        {
          name: 'className',
          type: 'string | ((state: RadioPrimitive.Root.State) => string | undefined)',
          description: 'Additional classes or Base UI state-driven className callback.',
        },
      ],
    },
  ],
  accessibility: {
    roles: ['role="radiogroup" on RadioGroup', 'role="radio" on each RadioGroupItem'],
    ariaNotes: [
      'Label the RadioGroup via aria-label or aria-labelledby and associate each RadioGroupItem with a descriptive label.',
      'Indicator stays keepMounted while AnimatePresence controls the visual dot so state attributes remain consistent.',
    ],
    keyboard: [
      {
        key: 'ArrowUp / ArrowLeft',
        behavior: 'Moves selection to the previous enabled radio item.',
      },
      {
        key: 'ArrowDown / ArrowRight',
        behavior: 'Moves selection to the next enabled radio item.',
      },
      { key: 'Space', behavior: 'Selects the focused radio item if not already selected.' },
      { key: 'Tab', behavior: 'Moves focus into and out of the radio group as a single tab stop.' },
    ],
    focusAndMotion: [
      'Inner dot animates scale and opacity with useRubricTransition(RUBRIC_MOTION.tactile).',
      'Respects prefers-reduced-motion: reduce via 0.01s fallback transition.',
      'Focus ring renders via focus-visible:ring-2 focus-visible:ring-ring/45 with ring-offset-background.',
    ],
    narrowScreenNotes: [
      'Vertical grid gap-2 layout wraps option labels cleanly on narrow screens while keeping the radio circle shrink-0.',
    ],
  },
};
