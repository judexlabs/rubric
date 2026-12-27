import type { ReactElement } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

function LabelBasicDemo(): ReactElement {
  return (
    <div className="grid w-full max-w-xs gap-1.5">
      <Label htmlFor="demo-label-email">Email</Label>
      <Input id="demo-label-email" type="email" placeholder="you@example.com" />
    </div>
  );
}

function LabelDisabledDemo(): ReactElement {
  return (
    <div data-disabled="true" className="group grid w-full max-w-xs gap-1.5">
      <Label htmlFor="demo-label-disabled">API Endpoint</Label>
      <Input id="demo-label-disabled" disabled value="https://rubric.judexlabs.com" readOnly />
    </div>
  );
}

export const LABEL_DEMO = {
  primary: LabelBasicDemo,
  examples: [LabelDisabledDemo],
} as const;
