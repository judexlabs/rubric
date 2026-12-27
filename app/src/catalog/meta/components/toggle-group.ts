import type { CatalogItemMeta } from '../../catalog-types.ts';

export const TOGGLE_GROUP_META: CatalogItemMeta = {
  slug: 'toggle-group',
  title: 'Toggle Group',
  kind: 'component',
  group: 'actions-feedback',
  summary:
    'Segmented single or multiple toggle toolbar built on Base UI ToggleGroup with inherited variant and size context.',
  previewMode: 'container',
  examples: [
    {
      id: 'single',
      title: 'Single Selection',
      description: 'Outline segmented group acting as an alignment chooser.',
      code: `import { AlignCenterIcon, AlignLeftIcon, AlignRightIcon } from 'lucide-react';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

export function ToggleGroupSingleExample() {
  return (
    <ToggleGroup variant="outline" defaultValue={['left']}>
      <ToggleGroupItem value="left" aria-label="Align left"><AlignLeftIcon aria-hidden="true" /></ToggleGroupItem>
      <ToggleGroupItem value="center" aria-label="Align center"><AlignCenterIcon aria-hidden="true" /></ToggleGroupItem>
      <ToggleGroupItem value="right" aria-label="Align right"><AlignRightIcon aria-hidden="true" /></ToggleGroupItem>
    </ToggleGroup>
  );
}`,
    },
    {
      id: 'multiple',
      title: 'Multiple Selection',
      description: 'Enable multiple to allow simultaneous pressed states.',
      code: `import { BoldIcon, ItalicIcon, UnderlineIcon } from 'lucide-react';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

export function ToggleGroupMultipleExample() {
  return (
    <ToggleGroup multiple defaultValue={['bold']} size="sm">
      <ToggleGroupItem value="bold" aria-label="Bold"><BoldIcon aria-hidden="true" /></ToggleGroupItem>
      <ToggleGroupItem value="italic" aria-label="Italic"><ItalicIcon aria-hidden="true" /></ToggleGroupItem>
      <ToggleGroupItem value="underline" aria-label="Underline"><UnderlineIcon aria-hidden="true" /></ToggleGroupItem>
    </ToggleGroup>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'ToggleGroup',
      description: 'Shared toggle toolbar built on @base-ui/react/toggle-group.',
      props: [
        {
          name: 'variant',
          type: "'default' | 'outline'",
          defaultValue: "'default'",
          description: 'Variant propagated to items.',
        },
        {
          name: 'size',
          type: "'sm' | 'default' | 'lg'",
          defaultValue: "'default'",
          description: 'Size propagated to items.',
        },
        {
          name: 'multiple',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Allows multiple active toggles.',
        },
        { name: 'value', type: 'readonly string[]', description: 'Controlled active value array.' },
      ],
    },
    {
      name: 'ToggleGroupItem',
      description: 'Individual item inheriting parent group styling.',
      props: [
        { name: 'value', type: 'string', description: 'Unique item identifier.' },
        { name: 'disabled', type: 'boolean', description: 'Disables this item.' },
      ],
    },
  ],
  accessibility: {
    roles: ['group', 'button (aria-pressed)'],
    ariaNotes: ['Label icon-only ToggleGroupItems with explicit aria-label strings.'],
    keyboard: [
      { key: 'ArrowLeft / ArrowRight', behavior: 'Moves focus between toggle items.' },
      { key: 'Enter / Space', behavior: 'Toggles the focused item.' },
    ],
    focusAndMotion: [
      'Focused items raise z-index so focus rings never clip behind adjacent outline borders.',
    ],
    narrowScreenNotes: ['Keep item counts compact or wrap separate groups cleanly.'],
  },
};
