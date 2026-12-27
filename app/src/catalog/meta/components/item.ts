import type { CatalogItemMeta } from '../../catalog-types.ts';

export const ITEM_META: CatalogItemMeta = {
  slug: 'item',
  title: 'Item',
  kind: 'component',
  group: 'layout-data',
  summary:
    'Flexible list row primitive combining media, title, description, actions, and Base UI polymorphic render.',
  previewMode: 'container',
  examples: [
    {
      id: 'settings-list',
      title: 'Item Group',
      description: 'Structured rows with icon media, descriptions, and trailing actions.',
      code: `import { ShieldCheckIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from '@/components/ui/item';

export function ItemGroupExample() {
  return (
    <ItemGroup className="max-w-md rounded-xl border border-border p-1">
      <Item size="sm">
        <ItemMedia variant="icon">
          <ShieldCheckIcon aria-hidden="true" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Two-factor auth</ItemTitle>
          <ItemDescription>Require a verification code at sign in.</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button variant="outline" size="xs">Manage</Button>
        </ItemActions>
      </Item>
      <ItemSeparator />
      <Item size="sm" variant="muted">
        <ItemContent>
          <ItemTitle>Audit exports</ItemTitle>
          <ItemDescription>Download JSON snapshots of recent activity.</ItemDescription>
        </ItemContent>
      </Item>
    </ItemGroup>
  );
}`,
    },
    {
      id: 'outline-link',
      title: 'Interactive Outline Item',
      description: 'Render as an anchor element using Base UI polymorphic render.',
      code: `import { ChevronRightIcon } from 'lucide-react';
import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle } from '@/components/ui/item';

export function ItemLinkExample() {
  return (
    <Item variant="outline" render={<a href="#item-demo" />} className="max-w-md">
      <ItemContent>
        <ItemTitle>Documentation</ItemTitle>
        <ItemDescription>Read installation steps and token specs.</ItemDescription>
      </ItemContent>
      <ItemActions>
        <ChevronRightIcon className="size-4 text-muted-foreground" aria-hidden="true" />
      </ItemActions>
    </Item>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Item',
      description: 'Polymorphic row container.',
      props: [
        {
          name: 'variant',
          type: "'default' | 'outline' | 'muted'",
          defaultValue: "'default'",
          description: 'Visual surface variant.',
        },
        {
          name: 'size',
          type: "'default' | 'sm'",
          defaultValue: "'default'",
          description: 'Padding and gap density.',
        },
        {
          name: 'render',
          type: 'ReactElement | function',
          description: 'Override default div element.',
        },
      ],
    },
    {
      name: 'ItemGroup',
      description: 'Vertical list wrapper with role="list".',
      props: [{ name: 'className', type: 'string', description: 'Additional list classes.' }],
    },
    {
      name: 'ItemSeparator',
      description: 'Horizontal divider between items.',
      props: [{ name: 'className', type: 'string | function', description: 'Additional classes.' }],
    },
    {
      name: 'ItemMedia',
      description: 'Leading icon or thumbnail slot.',
      props: [
        {
          name: 'variant',
          type: "'default' | 'icon' | 'image'",
          defaultValue: "'default'",
          description: 'Media framing style.',
        },
      ],
    },
    {
      name: 'ItemContent',
      description: 'Flexible column for title and description.',
      props: [{ name: 'className', type: 'string', description: 'Additional classes.' }],
    },
    {
      name: 'ItemTitle',
      description: 'Primary row title.',
      props: [{ name: 'className', type: 'string', description: 'Additional classes.' }],
    },
    {
      name: 'ItemDescription',
      description: 'Clamped secondary text.',
      props: [{ name: 'className', type: 'string', description: 'Additional classes.' }],
    },
    {
      name: 'ItemActions',
      description: 'Trailing action cluster.',
      props: [{ name: 'className', type: 'string', description: 'Additional classes.' }],
    },
    {
      name: 'ItemHeader',
      description: 'Full-width top row slot.',
      props: [{ name: 'className', type: 'string', description: 'Additional classes.' }],
    },
    {
      name: 'ItemFooter',
      description: 'Full-width bottom row slot.',
      props: [{ name: 'className', type: 'string', description: 'Additional classes.' }],
    },
    {
      name: 'itemVariants',
      description: 'CVA variant helper for Item styles.',
      props: [
        {
          name: 'variant',
          type: "'default' | 'outline' | 'muted'",
          description: 'Visual surface variant.',
        },
        { name: 'size', type: "'default' | 'sm'", description: 'Row density.' },
      ],
    },
  ],
  accessibility: {
    roles: ['list on ItemGroup; semantic anchor or button when using render.'],
    ariaNotes: [
      'Use role="listitem" on children inside ItemGroup when strictly representing list items.',
    ],
    keyboard: [{ key: 'Enter', behavior: 'Activates interactive link/button Items.' }],
    focusAndMotion: ['Uses explicit color/border transitions and focus-visible rings.'],
    narrowScreenNotes: ['Wraps cleanly with flex-wrap and min-w-0 content column.'],
  },
};
