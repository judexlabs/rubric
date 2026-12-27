import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

function SpinnerSizesDemo(): ReactElement {
  return (
    <div className="flex items-center gap-4 text-foreground">
      <Spinner size="sm" aria-label="Loading small" />
      <Spinner size="default" aria-label="Loading default" />
      <Spinner size="lg" aria-label="Loading large" />
    </div>
  );
}

function SpinnerButtonDemo(): ReactElement {
  return (
    <Button type="button" disabled>
      <Spinner size="sm" aria-hidden="true" />
      Saving…
    </Button>
  );
}

export const SPINNER_DEMO = {
  primary: SpinnerSizesDemo,
  examples: [SpinnerButtonDemo],
} as const;
