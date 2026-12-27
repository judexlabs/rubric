import type { CatalogItemMeta } from '../../catalog-types.ts';

export const SPINNER_META: CatalogItemMeta = {
  slug: 'spinner',
  title: 'Spinner',
  kind: 'component',
  group: 'actions-feedback',
  summary: 'Compact accessible loading spinner with status role semantics and three size presets.',
  previewMode: 'container',
  examples: [
    {
      id: 'sizes',
      title: 'Sizes',
      description: 'Small, default, and large spinners inheriting current text color.',
      code: `import { Spinner } from '@/components/ui/spinner';

export function SpinnerSizesExample() {
  return (
    <div className="flex items-center gap-4 text-foreground">
      <Spinner size="sm" aria-label="Loading small" />
      <Spinner size="default" aria-label="Loading default" />
      <Spinner size="lg" aria-label="Loading large" />
    </div>
  );
}`,
    },
    {
      id: 'in-button',
      title: 'Inside Button',
      description: 'Pair with a disabled Button to communicate in-flight async work.',
      code: `import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

export function SpinnerButtonExample() {
  return (
    <Button disabled>
      <Spinner size="sm" aria-hidden="true" />
      Saving…
    </Button>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Spinner',
      description: 'Animated loader icon with role="status" and localized aria-label.',
      inherits: "Omit<ComponentProps<'svg'>, 'children'>",
      props: [
        {
          name: 'size',
          type: "'sm' | 'default' | 'lg'",
          defaultValue: "'default'",
          description: 'Selects icon size preset (14px, 16px, or 24px).',
        },
        {
          name: 'aria-label',
          type: 'string',
          defaultValue: "'Loading'",
          description: 'Accessible status label announced to screen readers.',
        },
      ],
    },
  ],
  accessibility: {
    roles: ['status'],
    ariaNotes: [
      'Use aria-hidden="true" when paired with adjacent visible loading text such as "Saving…".',
    ],
    keyboard: [{ key: 'None', behavior: 'Non-interactive status indicator.' }],
    focusAndMotion: [
      'Global prefers-reduced-motion rule collapses spin animation duration to 0.01ms.',
    ],
    narrowScreenNotes: ['Uses shrink-0 so adjacent button or badge text stays aligned.'],
  },
};
