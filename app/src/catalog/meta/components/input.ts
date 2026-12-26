import type { CatalogItemMeta } from '../../catalog-types.ts';

export const INPUT_META: CatalogItemMeta = {
  slug: 'input',
  title: 'Input',
  kind: 'component',
  group: 'form-controls',
  summary:
    'Density-bound single-line text input built on Base UI Input with consistent focus rings, file upload styling, and invalid states.',
  previewMode: 'container',
  examples: [
    {
      id: 'basic',
      title: 'Labeled Input',
      description:
        'Single-line field bound to --control-h-md so it aligns cleanly with default buttons.',
      code: `import { Input } from '@/components/ui/input';

export function InputBasicExample() {
  return (
    <div className="grid max-w-sm gap-1.5">
      <label htmlFor="registry-url" className="text-sm font-medium">
        Registry URL
      </label>
      <Input
        id="registry-url"
        type="url"
        placeholder="https://rubric.judexlabs.com/r/button.json"
      />
    </div>
  );
}`,
    },
    {
      id: 'states',
      title: 'Invalid & Disabled States',
      description:
        'aria-invalid activates destructive border and ring tokens; disabled dims the field.',
      code: `import { Input } from '@/components/ui/input';

export function InputStatesExample() {
  return (
    <div className="grid max-w-sm gap-3">
      <Input aria-invalid="true" defaultValue="invalid-slug!" />
      <Input disabled defaultValue="Read-only token" />
    </div>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Input',
      description:
        'Styled Base UI Input primitive with data-slot="input" and density-bound height.',
      inherits: 'InputPrimitive.Props (@base-ui/react/input)',
      props: [
        {
          name: 'type',
          type: 'string',
          defaultValue: "'text'",
          description:
            'Native HTML input type such as text, email, url, search, password, or file.',
        },
        {
          name: 'onValueChange',
          type: '(value: string, eventDetails: InputPrimitive.ChangeEventDetails) => void',
          description: 'Base UI callback receiving the updated string value directly.',
        },
        {
          name: 'className',
          type: 'string | ((state: InputPrimitive.State) => string | undefined)',
          description: 'Additional classes or Base UI state-driven className callback.',
        },
      ],
    },
  ],
  accessibility: {
    roles: ['Native HTML <input> textbox (or type-appropriate input role)'],
    ariaNotes: [
      'Always associate Input with a visible <label htmlFor="..."> or aria-label.',
      'Pair aria-invalid="true" with aria-describedby pointing to a validation message.',
    ],
    keyboard: [
      { key: 'Tab', behavior: 'Moves focus into and out of the input.' },
      { key: 'Enter', behavior: 'Submits the enclosing form when applicable.' },
    ],
    focusAndMotion: [
      'Uses explicit transition-[color,border-color,box-shadow] with focus-visible:ring-2 focus-visible:ring-ring/45.',
      'Respects global prefers-reduced-motion: reduce defaults.',
    ],
    narrowScreenNotes: [
      'Uses w-full and min-w-0 so inputs shrink gracefully inside flex and grid form rows without overflowing.',
    ],
  },
};
