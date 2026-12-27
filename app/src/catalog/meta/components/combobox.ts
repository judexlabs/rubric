import type { CatalogItemMeta } from '../../catalog-types.ts';

export const COMBOBOX_META: CatalogItemMeta = {
  slug: 'combobox',
  title: 'Combobox',
  kind: 'component',
  group: 'form-controls',
  summary:
    'Searchable single-select and multi-select chips combobox built on Base UI Combobox with Motion-bridged popups.',
  previewMode: 'iframe',
  examples: [
    {
      id: 'single',
      title: 'Filterable Select',
      description: 'Type to filter options with optional clear and trigger controls.',
      code: `import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from '@/components/ui/combobox';

const ITEMS = ['React', 'Tailwind CSS', 'Base UI', 'Motion'];

export function ComboboxSingleExample() {
  return (
    <Combobox items={ITEMS}>
      <ComboboxInput className="w-full max-w-xs" placeholder="Select framework…" showClear />
      <ComboboxContent>
        <ComboboxEmpty>No matches found.</ComboboxEmpty>
        <ComboboxList>
          {(item: string) => <ComboboxItem key={item} value={item}>{item}</ComboboxItem>}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}`,
    },
    {
      id: 'chips',
      title: 'Multiple Chips',
      description: 'Pair ComboboxChips, ComboboxChip, and useComboboxAnchor for multi-selection.',
      code: `import { Combobox, ComboboxChip, ComboboxChips, ComboboxChipsInput, ComboboxContent, ComboboxItem, ComboboxList, ComboboxValue, useComboboxAnchor } from '@/components/ui/combobox';

const TAGS = ['UI', 'A11y', 'Motion', 'OKLCH'];

export function ComboboxChipsExample() {
  const anchor = useComboboxAnchor();
  return (
    <Combobox multiple items={TAGS} defaultValue={['UI']}>
      <ComboboxChips ref={anchor} className="w-full max-w-sm">
        <ComboboxValue>
          {(values: string[]) => values.map((val) => <ComboboxChip key={val}>{val}</ComboboxChip>)}
        </ComboboxValue>
        <ComboboxChipsInput placeholder="Add tag…" />
      </ComboboxChips>
      <ComboboxContent anchor={anchor}>
        <ComboboxList>
          {(tag: string) => <ComboboxItem key={tag} value={tag}>{tag}</ComboboxItem>}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Combobox',
      description: 'Root container wrapping @base-ui/react/combobox.',
      props: [
        { name: 'items', type: 'readonly Value[]', description: 'Available option collection.' },
        {
          name: 'multiple',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Enables multi-select mode.',
        },
      ],
    },
    {
      name: 'ComboboxInput',
      description: 'InputGroup-backed search input with optional clear/toggle buttons.',
      props: [
        {
          name: 'showTrigger',
          type: 'boolean',
          defaultValue: 'true',
          description: 'Shows chevron button.',
        },
        {
          name: 'showClear',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Shows clear button.',
        },
      ],
    },
    {
      name: 'ComboboxContent',
      description: 'Motion-bridged dropdown listbox.',
      props: [
        {
          name: 'anchor',
          type: 'RefObject<Element | null>',
          description: 'Optional anchor element (e.g. chips bar).',
        },
      ],
    },
    { name: 'ComboboxList', description: 'Render-prop list container.', props: [] },
    {
      name: 'ComboboxItem',
      description: 'Selectable combobox option.',
      props: [{ name: 'value', type: 'Value', description: 'Option value.' }],
    },
    { name: 'ComboboxGroup', description: 'Group container.', props: [] },
    { name: 'ComboboxLabel', description: 'Group heading label.', props: [] },
    { name: 'ComboboxCollection', description: 'Grouped item renderer.', props: [] },
    { name: 'ComboboxEmpty', description: 'Shown when filter yields zero matches.', props: [] },
    { name: 'ComboboxSeparator', description: 'Horizontal divider.', props: [] },
    { name: 'ComboboxTrigger', description: 'Standalone trigger button.', props: [] },
    { name: 'ComboboxValue', description: 'Displays selected value(s).', props: [] },
    { name: 'ComboboxChips', description: 'Multi-select chip container.', props: [] },
    { name: 'ComboboxChip', description: 'Removable selected chip.', props: [] },
    { name: 'ComboboxChipsInput', description: 'Inline input inside chip bar.', props: [] },
    {
      name: 'useComboboxAnchor',
      description: 'Creates ref used to anchor ComboboxContent to ComboboxChips.',
      props: [],
    },
  ],
  accessibility: {
    roles: ['combobox', 'listbox', 'option'],
    ariaNotes: ['Manages aria-expanded, aria-activedescendant, and chip remove labels.'],
    keyboard: [
      { key: 'ArrowUp / ArrowDown', behavior: 'Moves highlighted option.' },
      { key: 'Enter', behavior: 'Selects highlighted option.' },
      { key: 'Escape', behavior: 'Closes popup.' },
    ],
    focusAndMotion: ['Uses side-aware RUBRIC_MOTION.snappy entrance/exit.'],
    narrowScreenNotes: [
      'Constrains popup to --available-width and --available-height with wrapping chip bar.',
    ],
  },
};
