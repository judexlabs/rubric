import type { CatalogItemMeta } from '../../catalog-types.ts';

export const CHECKBOX_META: CatalogItemMeta = {
  slug: 'checkbox',
  title: 'Checkbox',
  kind: 'component',
  group: 'form-controls',
  summary:
    'Accessible checkbox and checkbox group built on Base UI Checkbox with spring-animated check and indeterminate indicators.',
  previewMode: 'container',
  examples: [
    {
      id: 'basic',
      title: 'Checkbox Group',
      description: 'Controlled or uncontrolled multi-selection group with shared state.',
      code: `import { Checkbox, CheckboxGroup } from '@/components/ui/checkbox';

export function CheckboxGroupExample() {
  return (
    <CheckboxGroup defaultValue={['email']}>
      <label className="flex cursor-pointer items-center gap-2 text-sm">
        <Checkbox value="email" />
        Email updates
      </label>
      <label className="flex cursor-pointer items-center gap-2 text-sm">
        <Checkbox value="digest" />
        Weekly digest
      </label>
    </CheckboxGroup>
  );
}`,
    },
    {
      id: 'indeterminate',
      title: 'Indeterminate & Disabled',
      description: 'Supports mixed indeterminate and disabled states.',
      code: `import { Checkbox } from '@/components/ui/checkbox';

export function CheckboxStatesExample() {
  return (
    <div className="flex flex-wrap items-center gap-4 text-sm">
      <label className="flex items-center gap-2"><Checkbox indeterminate />Mixed</label>
      <label className="flex items-center gap-2"><Checkbox disabled defaultChecked />Locked</label>
    </div>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Checkbox',
      description: 'Single checkbox built on @base-ui/react/checkbox.',
      inherits: 'CheckboxPrimitive.Root.Props',
      props: [
        { name: 'checked', type: 'boolean', description: 'Controlled checked state.' },
        {
          name: 'defaultChecked',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Initial uncontrolled state.',
        },
        {
          name: 'indeterminate',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Displays minus icon for mixed states.',
        },
        { name: 'disabled', type: 'boolean', description: 'Disables interaction.' },
      ],
    },
    {
      name: 'CheckboxGroup',
      description: 'Shared multi-select container built on @base-ui/react/checkbox-group.',
      inherits: 'CheckboxGroupPrimitive.Props',
      props: [
        { name: 'value', type: 'string[]', description: 'Controlled selected values.' },
        { name: 'defaultValue', type: 'string[]', description: 'Initial selected values.' },
        {
          name: 'onValueChange',
          type: '(value: string[], eventDetails) => void',
          description: 'Called when selection changes.',
        },
      ],
    },
  ],
  accessibility: {
    roles: ['checkbox', 'group (CheckboxGroup)'],
    ariaNotes: ['Exposes aria-checked="true" | "false" | "mixed" automatically via Base UI.'],
    keyboard: [{ key: 'Space', behavior: 'Toggles the focused checkbox.' }],
    focusAndMotion: [
      'Indicator dot/check animates with RUBRIC_MOTION.tactile and honors prefers-reduced-motion.',
    ],
    narrowScreenNotes: ['Pair with flex-wrap labels so long descriptions wrap cleanly.'],
  },
};
