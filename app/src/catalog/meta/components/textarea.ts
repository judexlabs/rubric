import type { CatalogItemMeta } from '../../catalog-types.ts';

export const TEXTAREA_META: CatalogItemMeta = {
  slug: 'textarea',
  title: 'Textarea',
  kind: 'component',
  group: 'form-controls',
  summary:
    'Auto-sizing multi-line text field matching Input border, focus-visible ring, and validation tokens.',
  previewMode: 'container',
  examples: [
    {
      id: 'basic',
      title: 'Labeled Textarea',
      description:
        'Uses field-sizing-content with min-h-20 so height grows naturally with content.',
      code: `import { Textarea } from '@/components/ui/textarea';

export function TextareaBasicExample() {
  return (
    <div className="grid max-w-md gap-1.5">
      <label htmlFor="release-notes" className="text-sm font-medium">
        Release summary
      </label>
      <Textarea
        id="release-notes"
        placeholder="Describe token updates or breaking changes..."
      />
    </div>
  );
}`,
    },
    {
      id: 'validation',
      title: 'Invalid & Disabled',
      description: 'Matches Input validation and disabled contrast treatments.',
      code: `import { Textarea } from '@/components/ui/textarea';

export function TextareaValidationExample() {
  return (
    <div className="grid max-w-md gap-3">
      <Textarea
        aria-invalid="true"
        defaultValue="Missing changelog entry."
      />
      <Textarea disabled defaultValue="Locked audit log note." />
    </div>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Textarea',
      description: 'Multi-line native <textarea> element with data-slot="textarea".',
      inherits: "React.ComponentProps<'textarea'>",
      props: [
        {
          name: 'className',
          type: 'string',
          description: 'Additional utility classes merged via cn().',
        },
        {
          name: 'rows',
          type: 'number',
          description:
            'Optional fallback visible row count for browsers without field-sizing support.',
        },
      ],
    },
  ],
  accessibility: {
    roles: ['Native HTML <textarea> multiline textbox'],
    ariaNotes: [
      'Associate Textarea with a <label htmlFor="..."> and connect helper or error copy via aria-describedby.',
      'Set aria-invalid="true" when validation fails to expose both programmatic and visual error states.',
    ],
    keyboard: [
      { key: 'Tab', behavior: 'Moves focus into and out of the textarea.' },
      { key: 'Enter', behavior: 'Inserts a newline inside the field.' },
    ],
    focusAndMotion: [
      'Uses explicit transition-[color,border-color,box-shadow] and focus-visible:ring-2 focus-visible:ring-ring/45.',
      'Respects global prefers-reduced-motion: reduce defaults.',
    ],
    narrowScreenNotes: [
      'Uses w-full so the textarea fills available container width cleanly across mobile and desktop layouts.',
    ],
  },
};
