import type { CatalogItemMeta } from '../../catalog-types.ts';

export const SWITCH_META: CatalogItemMeta = {
  slug: 'switch',
  title: 'Switch',
  kind: 'component',
  group: 'form-controls',
  summary:
    'Accessible binary toggle built on Base UI Switch with a Motion layout spring thumb that respects reduced-motion preferences.',
  previewMode: 'container',
  examples: [
    {
      id: 'basic',
      title: 'Labeled Switch',
      description: 'Pair Switch with a clickable label for toggling binary settings.',
      code: `import { Switch } from '@/components/ui/switch';

export function SwitchBasicExample() {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm">
      <Switch defaultChecked />
      <span>Compact density</span>
    </label>
  );
}`,
    },
    {
      id: 'disabled',
      title: 'Disabled States',
      description:
        'Both unchecked and checked disabled switches preserve track and thumb contrast.',
      code: `import { Switch } from '@/components/ui/switch';

export function SwitchDisabledExample() {
  return (
    <div className="flex items-center gap-4">
      <Switch disabled aria-label="Disabled off switch" />
      <Switch disabled defaultChecked aria-label="Disabled on switch" />
    </div>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Switch',
      description: 'Binary toggle control wrapping @base-ui/react/switch Root and animated Thumb.',
      inherits: 'SwitchPrimitive.Root.Props (@base-ui/react/switch)',
      props: [
        {
          name: 'checked',
          type: 'boolean',
          description: 'Controlled checked state.',
        },
        {
          name: 'defaultChecked',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Initial unchecked/checked state for uncontrolled usage.',
        },
        {
          name: 'onCheckedChange',
          type: '(checked: boolean, eventDetails: SwitchPrimitive.Root.ChangeEventDetails) => void',
          description: 'Callback fired when the switch toggles.',
        },
        {
          name: 'disabled',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Prevents user interaction and applies disabled cursor and opacity styles.',
        },
        {
          name: 'className',
          type: 'string | ((state: SwitchPrimitive.Root.State) => string | undefined)',
          description: 'Additional classes or Base UI state-driven className callback.',
        },
      ],
    },
  ],
  accessibility: {
    roles: ['role="switch" with managed aria-checked state'],
    ariaNotes: [
      'Always provide a visible <label> or aria-label describing the setting being toggled.',
      'Base UI renders a hidden checkbox input for native form submission when name is provided.',
    ],
    keyboard: [
      { key: 'Space', behavior: 'Toggles the switch checked state.' },
      { key: 'Enter', behavior: 'Toggles the switch checked state.' },
      { key: 'Tab', behavior: 'Moves focus into and out of the switch.' },
    ],
    focusAndMotion: [
      'Thumb translates with Motion layout using useRubricTransition(RUBRIC_MOTION.tactile).',
      'Collapses to a 0.01s transition when prefers-reduced-motion: reduce is active.',
      'Focus ring renders via focus-visible:ring-2 focus-visible:ring-ring/45 with ring-offset-background.',
    ],
    narrowScreenNotes: [
      'Uses shrink-0 (h-5 w-9) so the track never distorts inside narrow flex setting rows.',
    ],
  },
};
