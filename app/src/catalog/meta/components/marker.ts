import type { CatalogItemMeta } from '../../catalog-types.ts';

export const MARKER_META: CatalogItemMeta = {
  slug: 'marker',
  title: 'Marker',
  kind: 'component',
  group: 'ai-conversation',
  summary:
    'Centered timestamp pill, system notice, or hairline divider separating turns inside a conversation stream.',
  previewMode: 'container',
  examples: [
    {
      id: 'default',
      title: 'Divider & Pill',
      description: 'Combine separator and muted variants to group messages by date.',
      code: `import { Marker, MarkerContent } from '@/components/ui/marker';

export function MarkerExample() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Marker variant="separator">
        <MarkerContent>Today</MarkerContent>
      </Marker>
      <Marker variant="muted">
        <MarkerContent>Context compacted · 42 KB saved</MarkerContent>
      </Marker>
    </div>
  );
}`,
    },
    {
      id: 'with-icon',
      title: 'Outline With Icon',
      description: 'Pair MarkerIcon with an outline pill for session events.',
      code: `import { ShieldCheckIcon } from 'lucide-react';
import { Marker, MarkerContent, MarkerIcon } from '@/components/ui/marker';

export function MarkerIconExample() {
  return (
    <Marker variant="outline">
      <MarkerIcon>
        <ShieldCheckIcon />
      </MarkerIcon>
      <MarkerContent>Sandbox verified</MarkerContent>
    </Marker>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Marker',
      description: 'Polymorphic timeline divider or status badge using Base UI useRender.',
      props: [
        {
          name: 'variant',
          type: "'default' | 'muted' | 'outline' | 'separator'",
          defaultValue: "'default'",
          description: 'Visual presentation and ARIA role (separator vs status).',
        },
      ],
    },
    { name: 'MarkerIcon', description: 'Decorative leading icon slot.', props: [] },
    { name: 'MarkerContent', description: 'Tabular-numeric label text.', props: [] },
    { name: 'markerVariants', description: 'CVA helper for marker surface styles.', props: [] },
  ],
  accessibility: {
    roles: ['status', 'separator'],
    ariaNotes: [
      'Uses role="separator" for the hairline divider variant and role="status" otherwise.',
    ],
    keyboard: [
      {
        key: 'Tab',
        behavior: 'Non-interactive landmark; skipped in keyboard focus order.',
      },
    ],
    focusAndMotion: ['Non-interactive timeline landmark with zero distracting motion.'],
    narrowScreenNotes: ['Shrinks smoothly across mobile and side-panel widths.'],
  },
};
