import { useState, type ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from '@/components/ui/command';

const ACTIONS = ['Search docs', 'Toggle theme', 'Copy URL'] as const;
const PAGES = ['Components', 'Blocks', 'Design System'] as const;

function CommandInlineDemo(): ReactElement {
  return (
    <Command items={ACTIONS} className="w-full max-w-sm">
      <CommandInput aria-label="Filter commands" placeholder="Type a command…" />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Quick Actions">
          {ACTIONS.map((action) => (
            <CommandItem key={action} value={action}>
              {action}
              <CommandShortcut>↵</CommandShortcut>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </Command>
  );
}

function CommandDialogDemo(): ReactElement {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button type="button" variant="outline" onClick={() => setOpen(true)}>
        Open ⌘K
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen} items={PAGES}>
        <CommandInput aria-label="Jump to page" placeholder="Jump to page…" />
        <CommandList>
          <CommandEmpty>Nothing found.</CommandEmpty>
          <CommandGroup heading="Navigate">
            {PAGES.map((page) => (
              <CommandItem key={page} value={page} onClick={() => setOpen(false)}>
                {page}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}

export const COMMAND_DEMO = {
  primary: CommandInlineDemo,
  examples: [CommandDialogDemo],
} as const;
