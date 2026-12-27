import type { CatalogItemMeta } from '../../catalog-types.ts';

export const SELECT_META: CatalogItemMeta = {
  slug: 'select',
  title: 'Select',
  kind: 'component',
  group: 'form-controls',
  summary:
    'Motion-bridged custom dropdown selector built on Base UI Select with groups, scroll arrows, and density-bound trigger heights.',
  previewMode: 'iframe',
  examples: [
    {
      id: 'basic',
      title: 'Theme Preset Select',
      description: 'Controlled or uncontrolled selector bound to --control-h-md.',
      code: `import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export function SelectBasicExample() {
  return (
    <Select defaultValue="neutral">
      <SelectTrigger className="w-48" aria-label="Preset">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="neutral">Neutral</SelectItem>
        <SelectItem value="paper">Paper & Obsidian</SelectItem>
      </SelectContent>
    </Select>
  );
}`,
    },
    {
      id: 'grouped',
      title: 'Grouped & Small Size',
      description: 'Organize choices with SelectGroup, SelectLabel, and SelectSeparator.',
      code: `import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue } from '@/components/ui/select';

export function SelectGroupedExample() {
  return (
    <Select defaultValue="pnpm">
      <SelectTrigger size="sm" className="w-40" aria-label="Package manager">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Managers</SelectLabel>
          <SelectItem value="pnpm">pnpm</SelectItem>
          <SelectItem value="npm">npm</SelectItem>
        </SelectGroup>
        <SelectSeparator />
        <SelectItem value="bun">bun</SelectItem>
      </SelectContent>
    </Select>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Select',
      description: 'Root container built on @base-ui/react/select.',
      props: [
        { name: 'value', type: 'Value', description: 'Controlled value.' },
        { name: 'defaultValue', type: 'Value', description: 'Initial uncontrolled value.' },
        {
          name: 'onValueChange',
          type: '(value, eventDetails) => void',
          description: 'Called on selection.',
        },
      ],
    },
    {
      name: 'SelectTrigger',
      description: 'Trigger button opening the listbox popup.',
      props: [
        {
          name: 'size',
          type: "'sm' | 'default'",
          defaultValue: "'default'",
          description: 'Density-bound control height.',
        },
      ],
    },
    {
      name: 'SelectValue',
      description: 'Displays selected item text or placeholder.',
      props: [{ name: 'placeholder', type: 'ReactNode', description: 'Shown when empty.' }],
    },
    {
      name: 'SelectContent',
      description: 'Motion-bridged listbox popup constrained by --available-width/height.',
      props: [
        {
          name: 'side',
          type: "'top' | 'bottom' | 'left' | 'right'",
          defaultValue: "'bottom'",
          description: 'Preferred popup placement.',
        },
      ],
    },
    { name: 'SelectGroup', description: 'Groups related select options.', props: [] },
    { name: 'SelectLabel', description: 'Group heading label.', props: [] },
    {
      name: 'SelectItem',
      description: 'Selectable option with checkmark indicator.',
      props: [
        { name: 'value', type: 'Value', description: 'Option value.' },
        { name: 'disabled', type: 'boolean', description: 'Disables this option.' },
      ],
    },
    { name: 'SelectSeparator', description: 'Hairline separator inside menu.', props: [] },
    { name: 'SelectScrollUpButton', description: 'Scroll-up arrow cue.', props: [] },
    { name: 'SelectScrollDownButton', description: 'Scroll-down arrow cue.', props: [] },
  ],
  accessibility: {
    roles: ['combobox (trigger)', 'listbox (popup)', 'option (item)'],
    ariaNotes: ['Provides full ARIA labeling and avoids OS-native select inconsistencies.'],
    keyboard: [
      { key: 'ArrowUp / ArrowDown', behavior: 'Moves highlighted option.' },
      { key: 'Enter / Space', behavior: 'Selects highlighted option.' },
      { key: 'Escape', behavior: 'Closes popup.' },
    ],
    focusAndMotion: [
      'Uses side-aware RUBRIC_MOTION.snappy entrance/exit preserving coordinates mid-exit.',
    ],
    narrowScreenNotes: [
      'Constrains popup dimensions using Base UI --available-width and --available-height.',
    ],
  },
};
