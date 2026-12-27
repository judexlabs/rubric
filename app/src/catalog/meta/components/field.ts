import type { CatalogItemMeta } from '../../catalog-types.ts';

export const FIELD_META: CatalogItemMeta = {
  slug: 'field',
  title: 'Field',
  kind: 'component',
  group: 'form-controls',
  summary:
    'Composable form field and fieldset primitives built on Base UI Field and Fieldset with descriptions and validation alerts.',
  previewMode: 'container',
  examples: [
    {
      id: 'basic',
      title: 'Vertical Field Group',
      description: 'Pairs FieldLabel, Input, FieldDescription, and FieldSeparator.',
      code: `import { Field, FieldDescription, FieldGroup, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

export function FieldBasicExample() {
  return (
    <FieldSet className="w-full max-w-sm">
      <FieldLegend>Profile</FieldLegend>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="field-name">Display name</FieldLabel>
          <Input id="field-name" placeholder="Ada Lovelace" />
          <FieldDescription>Shown on public commits and reviews.</FieldDescription>
        </Field>
      </FieldGroup>
    </FieldSet>
  );
}`,
    },
    {
      id: 'invalid',
      title: 'Validation Error',
      description: 'Displays accessible error messages with role="alert".',
      code: `import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

export function FieldInvalidExample() {
  return (
    <Field invalid className="w-full max-w-sm">
      <FieldLabel htmlFor="field-err">Token</FieldLabel>
      <Input id="field-err" aria-invalid="true" defaultValue="bad" />
      <FieldError>Token must be at least 16 characters.</FieldError>
    </Field>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'FieldSet',
      description: 'Semantic fieldset grouping related fields.',
      props: [{ name: 'disabled', type: 'boolean', description: 'Disables nested fields.' }],
    },
    {
      name: 'FieldLegend',
      description: 'Fieldset legend heading.',
      props: [
        {
          name: 'variant',
          type: "'legend' | 'label'",
          defaultValue: "'legend'",
          description: 'Visual font size preset.',
        },
      ],
    },
    {
      name: 'FieldGroup',
      description: 'Vertical stack container for fields.',
      props: [{ name: 'className', type: 'string', description: 'Additional classes.' }],
    },
    {
      name: 'Field',
      description: 'Base UI Field.Root wrapper.',
      props: [
        {
          name: 'orientation',
          type: "'vertical' | 'horizontal' | 'responsive'",
          defaultValue: "'vertical'",
          description: 'Label/control layout axis.',
        },
        { name: 'invalid', type: 'boolean', description: 'Marks field as invalid.' },
      ],
    },
    {
      name: 'FieldContent',
      description: 'Flex wrapper for horizontal field copy.',
      props: [{ name: 'className', type: 'string', description: 'Additional classes.' }],
    },
    {
      name: 'FieldLabel',
      description: 'Rubric Label wired into Field.',
      props: [{ name: 'htmlFor', type: 'string', description: 'Associated control id.' }],
    },
    {
      name: 'FieldTitle',
      description: 'Non-label heading text for field rows.',
      props: [{ name: 'className', type: 'string', description: 'Additional classes.' }],
    },
    {
      name: 'FieldDescription',
      description: 'Helper text linked via aria-describedby.',
      props: [{ name: 'className', type: 'string | function', description: 'Additional classes.' }],
    },
    {
      name: 'FieldSeparator',
      description: 'Horizontal separator with optional centered text.',
      props: [{ name: 'children', type: 'ReactNode', description: 'Optional divider text.' }],
    },
    {
      name: 'FieldError',
      description: 'Accessible validation message with role="alert".',
      props: [
        {
          name: 'match',
          type: 'boolean | keyof ValidityState',
          description: 'Controls error visibility.',
        },
      ],
    },
  ],
  accessibility: {
    roles: ['group / fieldset', 'alert (FieldError)'],
    ariaNotes: [
      'Base UI Field automatically wires helper descriptions and errors via aria-describedby.',
    ],
    keyboard: [{ key: 'Tab', behavior: 'Moves focus between form controls.' }],
    focusAndMotion: ['Invalid fields apply semantic destructive ink and border tokens.'],
    narrowScreenNotes: [
      'Use orientation="responsive" to stack labels above inputs below sm breakpoint.',
    ],
  },
};
