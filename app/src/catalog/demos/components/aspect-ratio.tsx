import type { ReactElement } from 'react';
import { AspectRatio } from '@/components/ui/aspect-ratio';

function AspectRatioWideDemo(): ReactElement {
  return (
    <div className="w-full max-w-sm">
      <AspectRatio ratio={16 / 9} className="rounded-lg border border-border bg-muted">
        <div className="flex size-full items-center justify-center font-mono text-xs text-muted-foreground">
          16 : 9
        </div>
      </AspectRatio>
    </div>
  );
}

function AspectRatioSquareDemo(): ReactElement {
  return (
    <div className="w-32">
      <AspectRatio ratio={1} className="rounded-lg border border-border bg-muted">
        <div className="flex size-full items-center justify-center font-mono text-xs text-muted-foreground">
          1 : 1
        </div>
      </AspectRatio>
    </div>
  );
}

export const ASPECT_RATIO_DEMO = {
  primary: AspectRatioWideDemo,
  examples: [AspectRatioSquareDemo],
} as const;
