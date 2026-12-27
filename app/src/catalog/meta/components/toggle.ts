import type { CatalogItemMeta } from '../../catalog-types.ts';

export const TOGGLE_META: CatalogItemMeta = {
  slug: 'toggle',
  title: 'Toggle',
  kind: 'component',
  group: 'actions-feedback',
  summary:
    'Two-state pressed button built on Base UI Toggle with default and outline variants bound to density heights.',
  previewMode: 'container',
  examples: [
    {
      id: 'variants',
      title: 'Variants',
      description: 'Default ghost toggle and bordered outline toggle.',
      code: `import { BoldIcon, ItalicIcon } from 'lucide-react';
import { Toggle } from '@/components/ui/toggle';

export function ToggleVariantsExample() {
  return (
    <div className="flex items-center gap-2">
      <Toggle aria-label="Toggle bold"><BoldIcon aria-hidden="true" /></Toggle>
      <Toggle variant="outline" defaultPressed aria-label="Toggle italic"><ItalicIcon aria-hidden="true" /></Toggle>
    </div>
  );
}`,
    },
    {
      id: 'sizes',
      title: 'Sizes & Text',
      description: 'Compact sm, default, and lg density-bound sizes.',
      code: `import { Toggle } from '@/components/ui/toggle';

export function ToggleSizesExample() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Toggle variant="outline" size="sm">Wrap</Toggle>
      <Toggle variant="outline" size="default">Line numbers</Toggle>
      <Toggle variant="outline" size="lg">Diff view</Toggle>
    </div>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Toggle',
      description: 'Pressed-state button wrapping @base-ui/react/toggle.',
      inherits: 'TogglePrimitive.Props',
      props: [
        {
          name: 'variant',
          type: "'default' | 'outline'",
          defaultValue: "'default'",
          description: 'Visual surface style.',
        },
        {
          name: 'size',
          type: "'sm' | 'default' | 'lg'",
          defaultValue: "'default'",
          description: 'Control height preset.',
        },
        { name: 'pressed', type: 'boolean', description: 'Controlled pressed state.' },
        {
          name: 'defaultPressed',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Initial uncontrolled pressed state.',
        },
      ],
    },
    {
      name: 'toggleVariants',
      description: 'CVA variant helper for Toggle styling.',
      props: [
        { name: 'variant', type: "'default' | 'outline'", description: 'Visual variant.' },
        { name: 'size', type: "'sm' | 'default' | 'lg'", description: 'Control size.' },
      ],
    },
  ],
  accessibility: {
    roles: ['button (with aria-pressed)'],
    ariaNotes: ['Provide aria-label for icon-only toggles.'],
    keyboard: [{ key: 'Enter / Space', behavior: 'Toggles pressed state.' }],
    focusAndMotion: [
      'Uses explicit color/background/border/shadow transitions and focus-visible rings.',
    ],
    narrowScreenNotes: ['Wrap toolbars with flex-wrap so controls never overflow horizontally.'],
  },
};
