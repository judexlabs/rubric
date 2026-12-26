import type { CatalogItemMeta } from '../../catalog-types.ts';

export const KBD_META: CatalogItemMeta = {
  slug: 'kbd',
  title: 'Kbd',
  kind: 'component',
  group: 'actions-feedback',
  summary:
    'Monospace keyboard shortcut cap primitive rendered with native <kbd> semantics and hairline borders.',
  previewMode: 'container',
  examples: [
    {
      id: 'shortcut-combo',
      title: 'Shortcut Combinations',
      description:
        'Pair multiple Kbd primitives inside an inline flex group to document key chords.',
      code: `import { Kbd } from '@/components/ui/kbd';

export function KbdComboExample() {
  return (
    <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
      <span className="inline-flex items-center gap-1">
        Search <Kbd>⌘</Kbd> <Kbd>K</Kbd>
      </span>
      <span className="inline-flex items-center gap-1">
        Close <Kbd>Esc</Kbd>
      </span>
    </div>
  );
}`,
    },
    {
      id: 'inline-prose',
      title: 'Inline Guidance',
      description:
        'Embed Kbd inline inside helper copy or command menus without disturbing line height.',
      code: `import { Kbd } from '@/components/ui/kbd';

export function KbdInlineExample() {
  return (
    <p className="text-sm text-muted-foreground">
      Press <Kbd>Tab</Kbd> to move focus and <Kbd>Enter</Kbd> to confirm.
    </p>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Kbd',
      description: 'Styled native <kbd> element with data-slot="kbd" and monospace sizing.',
      inherits: "React.ComponentProps<'kbd'>",
      props: [
        {
          name: 'className',
          type: 'string',
          description: 'Additional utility classes merged via cn().',
        },
      ],
    },
  ],
  accessibility: {
    roles: ['Native HTML <kbd> element indicating keyboard input'],
    ariaNotes: [
      'When rendering symbol-only glyphs such as ⌘ or ⇧, provide clear surrounding text or an aria-label for screen readers.',
    ],
    keyboard: [
      {
        key: 'Tab',
        behavior: 'Non-interactive text element; skipped in keyboard tab order.',
      },
    ],
    focusAndMotion: ['Static inline primitive with select-none and zero motion overhead.'],
    narrowScreenNotes: [
      'Uses shrink-0 and compact min-w-5 height (h-5) so shortcut hints remain readable inside dense mobile rows.',
    ],
  },
};
