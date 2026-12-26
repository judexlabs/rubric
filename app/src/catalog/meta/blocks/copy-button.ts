import type { CatalogItemMeta } from '../../catalog-types.ts';

export const COPY_BUTTON_META: CatalogItemMeta = {
  slug: 'copy-button',
  title: 'Copy Button',
  kind: 'block',
  group: 'documentation',
  scope: 'module',
  summary:
    'Accessible clipboard button with tactile Copy/Check/Error icon morph, automatic 2-second reset, and re-announced polite live status.',
  previewMode: 'container',
  examples: [
    {
      id: 'default-copy-button',
      title: 'Inline Command Copy',
      description: 'Compact icon button that copies a CLI command and morphs into a checkmark.',
      code: `import { CopyButton } from '@/components/rubric/docs/copy-button';

export function CopyButtonBasicExample() {
  return (
    <div className="inline-flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-1.5 font-mono text-xs">
      <span>pnpm dlx shadcn@latest add @rubric/button</span>
      <CopyButton text="pnpm dlx shadcn@latest add @rubric/button" />
    </div>
  );
}`,
    },
    {
      id: 'custom-labels-and-handler',
      title: 'Custom Labels & Variant',
      description:
        'Customize accessible labels, button variant, or inject a custom async writeText handler for testing.',
      code: `import { CopyButton } from '@/components/rubric/docs/copy-button';

export function CopyButtonCustomExample() {
  return (
    <CopyButton
      text="https://rubric.judexlabs.com/r/docs.json"
      variant="outline"
      size="icon"
      label="Copy registry URL"
      copiedLabel="Registry URL copied"
      errorLabel="Clipboard unavailable"
    />
  );
}`,
    },
  ],
  apis: [
    {
      name: 'CopyButton',
      description:
        'Clipboard action button with Motion icon swap, mount-safe timeout cleanup, and screen-reader status announcements.',
      props: [
        {
          name: 'text',
          type: 'string',
          description: 'Plain text string written to the clipboard on click.',
        },
        {
          name: 'label',
          type: 'string',
          defaultValue: "'Copy code'",
          description: 'Accessible aria-label while in idle state.',
        },
        {
          name: 'copiedLabel',
          type: 'string',
          defaultValue: "'Copied'",
          description: 'Accessible label and live-region announcement after a successful copy.',
        },
        {
          name: 'errorLabel',
          type: 'string',
          defaultValue: "'Copy failed'",
          description: 'Accessible label and live-region announcement if clipboard writing fails.',
        },
        {
          name: 'size',
          type: "ButtonProps['size']",
          defaultValue: "'icon-sm'",
          description: 'Rubric Button size token.',
        },
        {
          name: 'variant',
          type: "ButtonProps['variant']",
          defaultValue: "'ghost'",
          description: 'Rubric Button visual variant.',
        },
        {
          name: 'writeText',
          type: '(value: string) => Promise<void>',
          description:
            'Optional clipboard writer override (defaults to navigator.clipboard.writeText).',
        },
        {
          name: 'className',
          type: 'string',
          description: 'Additional classes applied to the outer inline-flex wrapper.',
        },
      ],
    },
  ],
  accessibility: {
    roles: ['button (Rubric Button)', 'status (sr-only aria-live="polite" aria-atomic="true")'],
    ariaNotes: [
      'Updates aria-label dynamically between idle, copied, and error states.',
      'Alternates a trailing non-breaking space on consecutive copies so assistive technologies re-announce repeated clicks.',
    ],
    keyboard: [
      { key: 'Enter', behavior: 'Triggers clipboard copy and announces result.' },
      { key: 'Space', behavior: 'Triggers clipboard copy and announces result.' },
    ],
    focusAndMotion: [
      'Uses AnimatePresence mode="wait" with RUBRIC_MOTION.tactile to cross-scale Copy, Check, and AlertCircle icons.',
      'Under prefers-reduced-motion, icon state switches immediately.',
    ],
    narrowScreenNotes: [
      'Wrapped in inline-flex shrink-0 so buttons never compress inside scrollable code headers.',
    ],
  },
};
