import type { CatalogItemMeta } from '../../catalog-types.ts';

export const CALLOUT_META: CatalogItemMeta = {
  slug: 'callout',
  title: 'Callout',
  kind: 'block',
  group: 'documentation',
  scope: 'module',
  summary:
    'Four-tone documentation callout built on Rubric Alert with note, tip, caution, and danger semantic icons and pure OKLCH surface tints.',
  previewMode: 'container',
  examples: [
    {
      id: 'callout-tones',
      title: 'Semantic Tones',
      description:
        'Four built-in tones map to Lucide icons and OKLCH border/background combinations.',
      code: `import { Callout } from '@/components/rubric/docs/callout';

export function CalloutTonesExample() {
  return (
    <div className="space-y-3">
      <Callout type="note">
        Install individual components or the full documentation kit via shadcn CLI.
      </Callout>
      <Callout type="tip" title="Pro tip">
        Pair compact density with dense data tables inside documentation sidebars.
      </Callout>
      <Callout type="caution">
        Keep overflow-x: clip on root containers so sticky elements remain anchored.
      </Callout>
      <Callout type="danger" title="Breaking change">
        Do not import tw-animate-css alongside Rubric standalone tokens.
      </Callout>
    </div>
  );
}`,
    },
    {
      id: 'custom-title',
      title: 'Custom Title & Rich Body',
      description:
        'Override the default tone title and compose inline code or links inside children.',
      code: `import { Callout } from '@/components/rubric/docs/callout';

export function CalloutCustomExample() {
  return (
    <Callout type="note" title="TypeScript 7.1 compatibility">
      Omit <code>baseUrl</code> in <code>tsconfig.json</code> and use explicit relative imports in
      pure-TS modules.
    </Callout>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Callout',
      description:
        'Documentation callout wrapping Rubric Alert with role="note", aria-label, and tone-specific Lucide icons.',
      inherits: "Omit<ComponentProps<'div'>, 'title'>",
      props: [
        {
          name: 'type',
          type: "'note' | 'tip' | 'caution' | 'danger'",
          defaultValue: "'note'",
          description: 'Selects icon, default title, Alert variant, and OKLCH surface tint.',
        },
        {
          name: 'title',
          type: 'string',
          description:
            'Custom heading text; defaults to Note, Tip, Caution, or Danger based on type.',
        },
        {
          name: 'children',
          type: 'ReactNode',
          description: 'Body content rendered inside AlertDescription when provided.',
        },
        {
          name: 'className',
          type: 'string',
          description: 'Additional classes merged onto the underlying Alert container.',
        },
      ],
    },
  ],
  accessibility: {
    roles: [
      'note (explicitly overrides Alert role to role="note" for non-interruptive docs prose)',
    ],
    ariaNotes: [
      'Sets aria-label to the resolved title so screen readers identify each callout landmark.',
      'Tone icons carry aria-hidden="true" so meaning is conveyed via the title rather than icon graphics alone.',
    ],
    keyboard: [
      {
        key: 'Tab',
        behavior: 'Moves focus to any links or interactive controls inside the callout body.',
      },
    ],
    focusAndMotion: [
      'Static surface without entrance animation to avoid reading disruption in long documentation articles.',
    ],
    narrowScreenNotes: [
      'Inherits Alert responsive grid layout so icon, title, and wrapped prose stay aligned on 375px viewports.',
    ],
  },
};
