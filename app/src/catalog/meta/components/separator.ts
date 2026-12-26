import type { CatalogItemMeta } from '../../catalog-types.ts';

export const SEPARATOR_META: CatalogItemMeta = {
  slug: 'separator',
  title: 'Separator',
  kind: 'component',
  group: 'layout-data',
  summary:
    'Hairline horizontal or vertical structural divider built on Base UI Separator using the semantic --border token.',
  previewMode: 'container',
  examples: [
    {
      id: 'horizontal',
      title: 'Horizontal Divider',
      description: 'Default orientation spans the full width of its container as a 1px rule.',
      code: `import { Separator } from '@/components/ui/separator';

export function SeparatorHorizontalExample() {
  return (
    <div className="grid max-w-sm gap-3">
      <div>
        <p className="text-sm font-medium">Rubric Registry</p>
        <p className="text-xs text-muted-foreground">Pure OKLCH neutral tokens.</p>
      </div>
      <Separator />
      <p className="text-xs text-muted-foreground">Base UI + Motion primitives.</p>
    </div>
  );
}`,
    },
    {
      id: 'vertical',
      title: 'Vertical Toolbar Divider',
      description:
        'Set orientation="vertical" inside a flex row to separate inline metadata or actions.',
      code: `import { Separator } from '@/components/ui/separator';

export function SeparatorVerticalExample() {
  return (
    <div className="flex h-5 items-center gap-3 text-sm">
      <span>Components</span>
      <Separator orientation="vertical" />
      <span>Blocks</span>
      <Separator orientation="vertical" />
      <span>Tokens</span>
    </div>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Separator',
      description: 'Accessible hairline rule wrapping @base-ui/react/separator.',
      inherits: 'SeparatorPrimitive.Props (@base-ui/react/separator)',
      props: [
        {
          name: 'orientation',
          type: "'horizontal' | 'vertical'",
          defaultValue: "'horizontal'",
          description:
            'Controls whether the divider stretches horizontally (h-px w-full) or vertically (w-px self-stretch).',
        },
        {
          name: 'className',
          type: 'string | ((state: SeparatorPrimitive.State) => string | undefined)',
          description: 'Additional classes or Base UI state-driven className callback.',
        },
      ],
    },
  ],
  accessibility: {
    roles: ['role="separator" with aria-orientation matching the orientation prop'],
    ariaNotes: [
      'For purely decorative dividers that do not separate semantic sections, pass aria-hidden="true" or role="presentation".',
    ],
    keyboard: [
      {
        key: 'Tab',
        behavior: 'Non-interactive element; skipped in keyboard navigation.',
      },
    ],
    focusAndMotion: ['Static 1px structural divider with zero motion.'],
    narrowScreenNotes: [
      'Uses shrink-0 so vertical separators remain visible inside constrained flex toolbars.',
    ],
  },
};
