import type { ReactElement } from 'react';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';

function FieldBasicDemo(): ReactElement {
  return (
    <FieldSet className="w-full max-w-sm">
      <FieldLegend>Profile</FieldLegend>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="demo-field-name">Display name</FieldLabel>
          <Input id="demo-field-name" placeholder="Ada Lovelace" />
          <FieldDescription>Shown on public commits and reviews.</FieldDescription>
        </Field>
      </FieldGroup>
    </FieldSet>
  );
}

function FieldInvalidDemo(): ReactElement {
  return (
    <Field invalid className="w-full max-w-sm">
      <FieldLabel htmlFor="demo-field-err">Token</FieldLabel>
      <Input id="demo-field-err" aria-invalid="true" defaultValue="bad" />
      <FieldError>Token must be at least 16 characters.</FieldError>
    </Field>
  );
}

export const FIELD_DEMO = {
  primary: FieldBasicDemo,
  examples: [FieldInvalidDemo],
} as const;
