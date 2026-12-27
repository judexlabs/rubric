import type { CatalogItemMeta } from '../../catalog-types.ts';

export const LABEL_META: CatalogItemMeta = {
  slug: 'label',
  title: 'Label',
  kind: 'component',
  group: 'form-controls',
  summary: 'Accessible native form label with peer-disabled and group-disabled state styling.',
  previewMode: 'container',
  examples: [
    {
      id: 'basic',
      title: 'Form Label',
      description: 'Associates a label with a text input using htmlFor and id.',
      code: `import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function LabelBasicExample() {
  return (
    <div className="grid w-full max-w-xs gap-1.5">
      <Label htmlFor="label-email">Email</Label>
      <Input id="label-email" type="email" placeholder="you@example.com" />
    </div>
  );
}`,
    },
    {
      id: 'disabled',
      title: 'Disabled Peer State',
      description: 'Dims automatically when paired with a disabled control inside a group.',
      code: `import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function LabelDisabledExample() {
  return (
    <div data-disabled="true" className="group grid w-full max-w-xs gap-1.5">
      <Label htmlFor="label-disabled">API Endpoint</Label>
      <Input id="label-disabled" disabled value="https://rubric.judexlabs.com" readOnly />
    </div>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Label',
      description: 'Styled HTML <label> element supporting disabled peer and group states.',
      inherits: "ComponentProps<'label'>",
      props: [
        {
          name: 'htmlFor',
          type: 'string',
          description: 'Associates the label with the matching form control id.',
        },
        {
          name: 'className',
          type: 'string',
          description: 'Additional utility classes merged with base label styling.',
        },
      ],
    },
  ],
  accessibility: {
    roles: ['Native <label> element linked to form controls.'],
    ariaNotes: ['Always pair htmlFor with a unique control id, or wrap the control directly.'],
    keyboard: [
      { key: 'Click / Focus', behavior: 'Clicking the label focuses its associated control.' },
    ],
    focusAndMotion: ['Static element; no motion transitions.'],
    narrowScreenNotes: ['Wraps cleanly inside stacked vertical form groups.'],
  },
};
