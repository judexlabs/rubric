import type { ReactElement } from 'react';
import { Separator } from '@/components/ui/separator';

function SeparatorHorizontalDemo(): ReactElement {
  return (
    <div className="w-full max-w-sm">
      <div className="space-y-1">
        <p className="text-sm font-medium text-foreground">Rubric Design System</p>
        <p className="text-xs text-muted-foreground">
          Standalone React 19 primitives powered by Base UI and Motion.
        </p>
      </div>
      <Separator className="my-3" />
      <p className="text-xs text-muted-foreground">Zero external font CDNs or runtime lock-in.</p>
    </div>
  );
}

function SeparatorVerticalToolbarDemo(): ReactElement {
  return (
    <div className="flex h-6 items-center gap-3 text-xs font-medium text-muted-foreground">
      <span>Components</span>
      <Separator orientation="vertical" />
      <span>Blocks</span>
      <Separator orientation="vertical" />
      <span>Design System</span>
    </div>
  );
}

export const SEPARATOR_DEMO = {
  primary: SeparatorHorizontalDemo,
  examples: [SeparatorVerticalToolbarDemo],
} as const;
