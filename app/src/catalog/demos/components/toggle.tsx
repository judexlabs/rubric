import { BoldIcon, ItalicIcon } from 'lucide-react';
import type { ReactElement } from 'react';
import { Toggle } from '@/components/ui/toggle';

function ToggleVariantsDemo(): ReactElement {
  return (
    <div className="flex items-center gap-2">
      <Toggle aria-label="Toggle bold">
        <BoldIcon aria-hidden="true" />
      </Toggle>
      <Toggle variant="outline" defaultPressed aria-label="Toggle italic">
        <ItalicIcon aria-hidden="true" />
      </Toggle>
    </div>
  );
}

function ToggleSizesDemo(): ReactElement {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Toggle variant="outline" size="sm">
        Wrap
      </Toggle>
      <Toggle variant="outline" size="default">
        Line numbers
      </Toggle>
      <Toggle variant="outline" size="lg">
        Diff view
      </Toggle>
    </div>
  );
}

export const TOGGLE_DEMO = {
  primary: ToggleVariantsDemo,
  examples: [ToggleSizesDemo],
} as const;
