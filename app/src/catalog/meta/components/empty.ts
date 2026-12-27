import type { CatalogItemMeta } from '../../catalog-types.ts';

export const EMPTY_META: CatalogItemMeta = {
  slug: 'empty',
  title: 'Empty',
  kind: 'component',
  group: 'actions-feedback',
  summary:
    'Dashed empty-state layout container with icon media, heading, description, and action slots.',
  previewMode: 'container',
  examples: [
    {
      id: 'default',
      title: 'Empty State',
      description: 'Default empty state with icon container, copy, and primary action.',
      code: `import { FolderOpenIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';

export function EmptyDefaultExample() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <FolderOpenIcon aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>No projects yet</EmptyTitle>
        <EmptyDescription>Create your first project to begin indexing.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button>New project</Button>
      </EmptyContent>
    </Empty>
  );
}`,
    },
    {
      id: 'search-empty',
      title: 'No Search Matches',
      description: 'Compact empty state without the bordered icon box.',
      code: `import { SearchXIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';

export function EmptySearchExample() {
  return (
    <Empty className="py-6">
      <EmptyHeader>
        <EmptyMedia>
          <SearchXIcon className="size-6" aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>No matches found</EmptyTitle>
        <EmptyDescription>Try clearing filters or searching a different keyword.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="outline" size="sm">Clear filters</Button>
      </EmptyContent>
    </Empty>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Empty',
      description: 'Outer dashed container centering header and action content.',
      props: [{ name: 'className', type: 'string', description: 'Additional container classes.' }],
    },
    {
      name: 'EmptyHeader',
      description: 'Centered header grouping media, title, and description.',
      props: [{ name: 'className', type: 'string', description: 'Additional header classes.' }],
    },
    {
      name: 'EmptyMedia',
      description: 'Icon or illustration wrapper.',
      props: [
        {
          name: 'variant',
          type: "'default' | 'icon'",
          defaultValue: "'default'",
          description: 'Selects bare media or bordered muted icon frame.',
        },
      ],
    },
    {
      name: 'EmptyTitle',
      description: 'Primary empty-state heading text.',
      props: [{ name: 'className', type: 'string', description: 'Additional title classes.' }],
    },
    {
      name: 'EmptyDescription',
      description: 'Muted explanatory copy supporting underlined links.',
      props: [
        { name: 'className', type: 'string', description: 'Additional description classes.' },
      ],
    },
    {
      name: 'EmptyContent',
      description: 'Centered slot for buttons, inputs, or secondary links.',
      props: [{ name: 'className', type: 'string', description: 'Additional content classes.' }],
    },
  ],
  accessibility: {
    roles: [
      'Generic region / layout container; compose heading levels as appropriate for page hierarchy.',
    ],
    ariaNotes: ['Mark decorative icons inside EmptyMedia with aria-hidden="true".'],
    keyboard: [
      { key: 'Tab', behavior: 'Moves focus directly to interactive controls in EmptyContent.' },
    ],
    focusAndMotion: ['Static container with balanced text wrapping.'],
    narrowScreenNotes: [
      'Constrains inner copy to max-w-sm with min-w-0 flex safety and compact mobile padding.',
    ],
  },
};
