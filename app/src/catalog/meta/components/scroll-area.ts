import type { CatalogItemMeta } from '../../catalog-types.ts';

export const SCROLL_AREA_META: CatalogItemMeta = {
  slug: 'scroll-area',
  title: 'Scroll Area',
  kind: 'component',
  group: 'layout-data',
  summary:
    'Custom scroll container built on Base UI ScrollArea with hover- and scroll-revealed thin scrollbars and focusable viewport support.',
  previewMode: 'container',
  examples: [
    {
      id: 'vertical',
      title: 'Vertical Scroll List',
      description:
        'Constrain height on ScrollArea to reveal thin vertical scrollbars on hover or scroll.',
      code: `import { ScrollArea } from '@/components/ui/scroll-area';

const ITEMS = ['button', 'badge', 'alert', 'skeleton', 'kbd', 'input', 'textarea', 'switch'];

export function ScrollAreaVerticalExample() {
  return (
    <ScrollArea className="h-40 w-64 rounded-lg border border-border">
      <div className="grid gap-1 p-3">
        {ITEMS.map((item) => (
          <div key={item} className="rounded-md px-2 py-1.5 text-sm hover:bg-accent">
            {item}
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}`,
    },
    {
      id: 'horizontal',
      title: 'Horizontal Strip',
      description: 'ScrollArea includes both vertical and horizontal ScrollBar tracks by default.',
      code: `import { ScrollArea } from '@/components/ui/scroll-area';

export function ScrollAreaHorizontalExample() {
  return (
    <ScrollArea className="w-full max-w-sm rounded-lg border border-border">
      <div className="flex w-max gap-2 p-3">
        {Array.from({ length: 8 }, (_, index) => (
          <div
            key={index}
            className="flex h-16 w-24 shrink-0 items-center justify-center rounded-md border border-border bg-muted text-xs font-mono"
          >
            Item {index + 1}
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'ScrollArea',
      description:
        'Root scroll container rendering Viewport, vertical and horizontal ScrollBars, and Corner.',
      inherits: 'ScrollAreaPrimitive.Root.Props (@base-ui/react/scroll-area)',
      props: [
        {
          name: 'className',
          type: 'string | ((state: ScrollAreaPrimitive.Root.State) => string | undefined)',
          description:
            'Container sizing classes (such as h-64 or max-h-80) or Base UI state callback.',
        },
        {
          name: 'children',
          type: 'ReactNode',
          description: 'Scrollable content rendered inside ScrollAreaPrimitive.Viewport.',
        },
      ],
    },
    {
      name: 'ScrollBar',
      description:
        'Hover- and scroll-revealed scrollbar track and thumb built on Base UI Scrollbar.',
      inherits: 'ScrollAreaPrimitive.Scrollbar.Props (@base-ui/react/scroll-area)',
      props: [
        {
          name: 'orientation',
          type: "'vertical' | 'horizontal'",
          defaultValue: "'vertical'",
          description: 'Track axis; sets w-2.5 for vertical or h-2.5 for horizontal.',
        },
        {
          name: 'className',
          type: 'string | ((state: ScrollAreaPrimitive.Scrollbar.State) => string | undefined)',
          description: 'Additional classes or Base UI state-driven className callback.',
        },
      ],
    },
  ],
  accessibility: {
    roles: ['Native scrollable viewport region with keyboard focus styling'],
    ariaNotes: [
      'ScrollAreaPrimitive.Viewport uses focus-visible:ring-2 focus-visible:ring-ring/45 so keyboard users can identify when the scroll region is focused.',
      'Add aria-label to ScrollArea when it contains a standalone scrollable navigation list.',
    ],
    keyboard: [
      { key: 'ArrowUp / ArrowDown', behavior: 'Scrolls vertically when the viewport has focus.' },
      {
        key: 'ArrowLeft / ArrowRight',
        behavior: 'Scrolls horizontally when horizontal overflow is present.',
      },
      { key: 'PageUp / PageDown', behavior: 'Scrolls by one viewport height.' },
      { key: 'Home / End', behavior: 'Jumps to the start or end of the scrollable region.' },
    ],
    focusAndMotion: [
      'ScrollBar fades opacity via transition-opacity on data-[hovering] and data-[scrolling].',
      'Respects prefers-reduced-motion: reduce via global transition collapse.',
    ],
    narrowScreenNotes: [
      'Use w-full and max-w-full alongside explicit max-h-* constraints so scroll regions stay bounded inside mobile layouts.',
    ],
  },
};
