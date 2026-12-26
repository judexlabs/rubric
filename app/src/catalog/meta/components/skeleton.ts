import type { CatalogItemMeta } from '../../catalog-types.ts';

export const SKELETON_META: CatalogItemMeta = {
  slug: 'skeleton',
  title: 'Skeleton',
  kind: 'component',
  group: 'actions-feedback',
  summary:
    'Neutral loading placeholder primitive bound to bg-muted with automatic reduced-motion suppression.',
  previewMode: 'container',
  examples: [
    {
      id: 'card-placeholder',
      title: 'Card Placeholder',
      description: 'Compose multiple Skeleton blocks to mirror the geometry of loading content.',
      code: `import { Skeleton } from '@/components/ui/skeleton';

export function SkeletonCardExample() {
  return (
    <div className="flex items-center gap-3">
      <Skeleton className="size-10 shrink-0 rounded-full" />
      <div className="grid flex-1 gap-2">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-3 w-28" />
      </div>
    </div>
  );
}`,
    },
    {
      id: 'table-rows',
      title: 'List Rows',
      description:
        'Reserve vertical space for asynchronous rows to prevent cumulative layout shift.',
      code: `import { Skeleton } from '@/components/ui/skeleton';

export function SkeletonRowsExample() {
  return (
    <div className="grid gap-2.5">
      <Skeleton className="h-8 w-full" />
      <Skeleton className="h-8 w-full" />
      <Skeleton className="h-8 w-3/4" />
    </div>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Skeleton',
      description: 'Decorative loading placeholder rendered as an aria-hidden <div>.',
      inherits: "React.ComponentProps<'div'>",
      props: [
        {
          name: 'className',
          type: 'string',
          description:
            'Width, height, and border-radius classes matching the target content layout.',
        },
      ],
    },
  ],
  accessibility: {
    roles: ['Hidden decorative placeholder (aria-hidden="true")'],
    ariaNotes: [
      'Each Skeleton sets aria-hidden="true" so screen readers do not announce empty blocks.',
      'Place aria-busy="true" and a polite status label on the surrounding loading region.',
    ],
    keyboard: [
      {
        key: 'Tab',
        behavior: 'Non-focusable placeholder; excluded from keyboard navigation.',
      },
    ],
    focusAndMotion: [
      'Uses Tailwind animate-pulse; global @media (prefers-reduced-motion: reduce) collapses animation-duration to 0.01ms.',
    ],
    narrowScreenNotes: [
      'Prefer percentage widths (w-full, w-3/4) or max-w-full over fixed pixel widths wider than 320px.',
    ],
  },
};
