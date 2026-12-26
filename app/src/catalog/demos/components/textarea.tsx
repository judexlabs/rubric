import { useId, useState, type ReactElement } from 'react';
import { Textarea } from '@/components/ui/textarea';

function TextareaLabeledDemo(): ReactElement {
  const id = useId();
  const [notes, setNotes] = useState(
    'Document accessibility expectations and keyboard shortcuts for every exported primitive.',
  );

  return (
    <div className="flex w-full max-w-md flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        Release summary
      </label>
      <Textarea
        id={id}
        value={notes}
        onChange={(event) => {
          setNotes(event.target.value);
        }}
        placeholder="Describe changes included in this registry snapshot..."
      />
    </div>
  );
}

function TextareaInvalidAndDisabledDemo(): ReactElement {
  const invalidId = useId();
  const disabledId = useId();

  return (
    <div className="grid w-full max-w-md gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor={invalidId} className="text-sm font-medium text-foreground">
          Changelog entry
        </label>
        <Textarea id={invalidId} defaultValue="TBD" aria-invalid="true" />
        <p className="text-xs text-destructive">Provide a complete description before tagging.</p>
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={disabledId} className="text-sm font-medium text-muted-foreground">
          Archived note
        </label>
        <Textarea id={disabledId} defaultValue="Read-only historical release note." disabled />
      </div>
    </div>
  );
}

export const TEXTAREA_DEMO = {
  primary: TextareaLabeledDemo,
  examples: [TextareaInvalidAndDisabledDemo],
} as const;
