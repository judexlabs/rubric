import { ChevronDownIcon } from 'lucide-react';
import { useState, type ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Input } from '@/components/ui/input';

function CollapsibleBasicDemo(): ReactElement {
  const [open, setOpen] = useState(false);

  return (
    <Collapsible
      open={open}
      onOpenChange={setOpen}
      className="w-full max-w-md rounded-lg border border-border bg-card"
    >
      <CollapsibleTrigger className="flex min-h-10 w-full cursor-pointer items-center justify-between px-4 py-2 text-sm font-medium text-foreground">
        <span>View spring physics configuration</span>
        <ChevronDownIcon
          className={
            open
              ? 'size-4 rotate-180 transition-transform duration-[var(--duration-fast)]'
              : 'size-4 transition-transform duration-[var(--duration-fast)]'
          }
          aria-hidden="true"
        />
      </CollapsibleTrigger>
      <CollapsibleContent className="border-t border-border px-4 py-3 text-sm text-muted-foreground">
        Collapsible uses RUBRIC_MOTION.snappy springs with automatic reduced-motion fallbacks.
      </CollapsibleContent>
    </Collapsible>
  );
}

function CollapsibleControlledKeepMountedDemo(): ReactElement {
  const [open, setOpen] = useState(true);
  const [draft, setDraft] = useState('Preserve form state while collapsed');

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-foreground">Keep-mounted note panel</span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            setOpen((prev) => !prev);
          }}
        >
          {open ? 'Collapse' : 'Expand'}
        </Button>
      </div>
      <Collapsible
        open={open}
        onOpenChange={setOpen}
        className="rounded-lg border border-border bg-card"
      >
        <CollapsibleContent keepMounted className="p-3">
          <Input
            aria-label="Draft note"
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
            }}
          />
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}

export const COLLAPSIBLE_DEMO = {
  primary: CollapsibleBasicDemo,
  examples: [CollapsibleControlledKeepMountedDemo],
} as const;
