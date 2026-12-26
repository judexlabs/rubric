import type { ReactElement } from 'react';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';

const REGISTRY_ENTRIES = [
  'alert',
  'badge',
  'button',
  'card',
  'collapsible',
  'dialog',
  'dropdown-menu',
  'input',
  'kbd',
  'popover',
  'radio-group',
  'scroll-area',
] as const;

function ScrollAreaVerticalListDemo(): ReactElement {
  return (
    <ScrollArea className="h-44 w-full max-w-xs rounded-lg border border-border bg-card">
      <div className="p-3">
        <p className="mb-2 text-xs font-medium text-muted-foreground">Layer 1 Primitives</p>
        {REGISTRY_ENTRIES.map((entry, index) => (
          <div key={entry}>
            <div className="py-1.5 font-mono text-xs text-foreground">{entry}</div>
            {index < REGISTRY_ENTRIES.length - 1 ? <Separator /> : null}
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}

function ScrollAreaHorizontalStripDemo(): ReactElement {
  return (
    <ScrollArea className="w-full max-w-md rounded-lg border border-border bg-card">
      <div className="flex w-max items-center gap-2 p-3">
        {REGISTRY_ENTRIES.map((entry) => (
          <Badge key={entry} variant="secondary" className="font-mono">
            {entry}
          </Badge>
        ))}
      </div>
    </ScrollArea>
  );
}

export const SCROLL_AREA_DEMO = {
  primary: ScrollAreaVerticalListDemo,
  examples: [ScrollAreaHorizontalStripDemo],
} as const;
