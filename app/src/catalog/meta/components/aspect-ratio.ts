import type { CatalogItemMeta } from '../../catalog-types.ts';

export const ASPECT_RATIO_META: CatalogItemMeta = {
  slug: 'aspect-ratio',
  title: 'Aspect Ratio',
  kind: 'component',
  group: 'layout-data',
  summary:
    'Lightweight pure-CSS container that constrains images, previews, or embeds to a consistent aspect ratio.',
  previewMode: 'container',
  examples: [
    {
      id: 'widescreen',
      title: '16:9 Container',
      description: 'Default widescreen framing for cards and media previews.',
      code: `import { AspectRatio } from '@/components/ui/aspect-ratio';

export function AspectRatioWideExample() {
  return (
    <div className="w-full max-w-sm">
      <AspectRatio ratio={16 / 9} className="rounded-lg border border-border bg-muted">
        <div className="flex size-full items-center justify-center font-mono text-xs text-muted-foreground">
          16 : 9
        </div>
      </AspectRatio>
    </div>
  );
}`,
    },
    {
      id: 'square',
      title: 'Square 1:1',
      description: 'Override the ratio prop for thumbnails or avatar cards.',
      code: `import { AspectRatio } from '@/components/ui/aspect-ratio';

export function AspectRatioSquareExample() {
  return (
    <div className="w-32">
      <AspectRatio ratio={1} className="rounded-lg border border-border bg-muted">
        <div className="flex size-full items-center justify-center font-mono text-xs text-muted-foreground">
          1 : 1
        </div>
      </AspectRatio>
    </div>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'AspectRatio',
      description: 'Div container applying native CSS aspect-ratio and overflow clipping.',
      inherits: "ComponentProps<'div'>",
      props: [
        {
          name: 'ratio',
          type: 'number',
          defaultValue: '16 / 9',
          description: 'Desired width-to-height ratio.',
        },
      ],
    },
  ],
  accessibility: {
    roles: ['Generic layout wrapper (div).'],
    ariaNotes: [
      'Provide descriptive alt text on images or title attributes on embedded iframes inside AspectRatio.',
    ],
    keyboard: [{ key: 'None', behavior: 'Non-interactive wrapper.' }],
    focusAndMotion: [
      'Prevents cumulative layout shift by reserving vertical space before media loads.',
    ],
    narrowScreenNotes: [
      'Uses w-full and overflow-hidden so media scales cleanly inside fluid columns.',
    ],
  },
};
