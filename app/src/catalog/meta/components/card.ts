import type { CatalogItemMeta } from '../../catalog-types.ts';

export const CARD_META: CatalogItemMeta = {
  slug: 'card',
  title: 'Card',
  kind: 'component',
  group: 'layout-data',
  summary:
    'Structured surface container with automatic two-column header action alignment, clean clip boundaries, and composable content slots.',
  previewMode: 'container',
  examples: [
    {
      id: 'with-action',
      title: 'Card with Header Action',
      description:
        'Adding CardAction inside CardHeader automatically activates a two-column grid with the action pinned top-right.',
      code: `import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export function CardActionExample() {
  return (
    <Card className="max-w-md">
      <CardHeader>
        <CardTitle>Registry Manifest</CardTitle>
        <CardDescription>Compiled static JSON served at /r/registry.json.</CardDescription>
        <CardAction>
          <Badge variant="success">Synced</Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        All 20 UI primitives and documentation blocks verified against source files.
      </CardContent>
      <CardFooter className="border-t">
        <Button size="sm">Inspect manifest</Button>
      </CardFooter>
    </Card>
  );
}`,
    },
    {
      id: 'compact-summary',
      title: 'Minimal Summary Card',
      description: 'Omit CardAction and CardFooter for lightweight metadata panels.',
      code: `import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function CardMinimalExample() {
  return (
    <Card className="max-w-sm">
      <CardHeader>
        <CardTitle>Zero external style dependencies</CardTitle>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        Every surface color resolves from semantic OKLCH CSS variables.
      </CardContent>
    </Card>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Card',
      description: 'Outer bordered surface container with overflow-clip and min-w-0.',
      inherits: "React.ComponentProps<'div'>",
      props: [
        {
          name: 'className',
          type: 'string',
          description: 'Additional utility classes merged via cn().',
        },
      ],
    },
    {
      name: 'CardHeader',
      description:
        'Grid header container that switches to a 2-column layout when CardAction is present.',
      inherits: "React.ComponentProps<'div'>",
      props: [
        {
          name: 'className',
          type: 'string',
          description: 'Additional utility classes; adding border-b automatically applies pb-4.',
        },
      ],
    },
    {
      name: 'CardTitle',
      description: 'Primary card heading slot.',
      inherits: "React.ComponentProps<'div'>",
      props: [
        {
          name: 'className',
          type: 'string',
          description: 'Additional utility classes merged via cn().',
        },
      ],
    },
    {
      name: 'CardDescription',
      description: 'Muted supporting subtitle placed under CardTitle.',
      inherits: "React.ComponentProps<'div'>",
      props: [
        {
          name: 'className',
          type: 'string',
          description: 'Additional utility classes merged via cn().',
        },
      ],
    },
    {
      name: 'CardAction',
      description: 'Right-aligned header slot spanning title and description rows.',
      inherits: "React.ComponentProps<'div'>",
      props: [
        {
          name: 'className',
          type: 'string',
          description: 'Additional utility classes merged via cn().',
        },
      ],
    },
    {
      name: 'CardContent',
      description: 'Main body region with consistent horizontal padding.',
      inherits: "React.ComponentProps<'div'>",
      props: [
        {
          name: 'className',
          type: 'string',
          description: 'Additional utility classes merged via cn().',
        },
      ],
    },
    {
      name: 'CardFooter',
      description: 'Wrapping action row at the bottom of the card.',
      inherits: "React.ComponentProps<'div'>",
      props: [
        {
          name: 'className',
          type: 'string',
          description: 'Additional utility classes; adding border-t automatically applies pt-4.',
        },
      ],
    },
  ],
  accessibility: {
    roles: [
      'Generic sectioning containers (<div>); wrap with <article> or <section> when landmark semantics are needed',
    ],
    ariaNotes: [
      'CardTitle renders a <div> so it does not disrupt document heading hierarchy; nest a semantic heading (<h2>/<h3>) inside when appropriate.',
    ],
    keyboard: [
      {
        key: 'Tab',
        behavior:
          'Card slots are non-focusable; interactive controls in CardAction or CardFooter remain in natural tab order.',
      },
    ],
    focusAndMotion: ['Static surface container with zero built-in motion.'],
    narrowScreenNotes: [
      'Uses min-w-0 and overflow-clip on Card plus flex-wrap on CardFooter so long titles and action buttons stay within narrow viewports.',
    ],
  },
};
