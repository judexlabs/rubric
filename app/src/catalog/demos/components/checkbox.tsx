import type { ReactElement } from 'react';
import { Checkbox, CheckboxGroup } from '@/components/ui/checkbox';

function CheckboxGroupDemo(): ReactElement {
  return (
    <CheckboxGroup defaultValue={['email']}>
      <label className="flex cursor-pointer items-center gap-2 text-sm">
        <Checkbox value="email" />
        Email updates
      </label>
      <label className="flex cursor-pointer items-center gap-2 text-sm">
        <Checkbox value="digest" />
        Weekly digest
      </label>
    </CheckboxGroup>
  );
}

function CheckboxStatesDemo(): ReactElement {
  return (
    <div className="flex flex-wrap items-center gap-4 text-sm">
      <label className="flex cursor-pointer items-center gap-2">
        <Checkbox indeterminate />
        Mixed
      </label>
      <label className="flex items-center gap-2 text-muted-foreground">
        <Checkbox disabled defaultChecked />
        Locked
      </label>
    </div>
  );
}

export const CHECKBOX_DEMO = {
  primary: CheckboxGroupDemo,
  examples: [CheckboxStatesDemo],
} as const;
