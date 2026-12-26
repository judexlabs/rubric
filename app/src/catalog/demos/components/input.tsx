import { useId, useState, type ReactElement } from 'react';
import { Input } from '@/components/ui/input';

function InputLabeledDemo(): ReactElement {
  const id = useId();
  const [value, setValue] = useState('https://rubric.judexlabs.com/r/button.json');

  return (
    <div className="flex w-full max-w-md flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        Registry endpoint
      </label>
      <Input
        id={id}
        value={value}
        onChange={(event) => {
          setValue(event.target.value);
        }}
        placeholder="https://rubric.judexlabs.com/r/..."
      />
    </div>
  );
}

function InputInvalidAndDisabledDemo(): ReactElement {
  const invalidId = useId();
  const disabledId = useId();

  return (
    <div className="grid w-full max-w-md gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor={invalidId} className="text-sm font-medium text-foreground">
          Custom prefix
        </label>
        <Input id={invalidId} defaultValue="invalid prefix!" aria-invalid="true" />
        <p className="text-xs text-destructive">Use lowercase alphanumeric characters only.</p>
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={disabledId} className="text-sm font-medium text-muted-foreground">
          Locked namespace
        </label>
        <Input id={disabledId} defaultValue="@rubric" disabled />
      </div>
    </div>
  );
}

export const INPUT_DEMO = {
  primary: InputLabeledDemo,
  examples: [InputInvalidAndDisabledDemo],
} as const;
