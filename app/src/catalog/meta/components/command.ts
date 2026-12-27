import type { CatalogItemMeta } from '../../catalog-types.ts';

export const COMMAND_META: CatalogItemMeta = {
  slug: 'command',
  title: 'Command',
  kind: 'component',
  group: 'overlays',
  summary:
    'Zero-dependency command palette built on Base UI Autocomplete (inline mode) and Rubric Dialog with keyboard highlighting.',
  previewMode: 'iframe',
  examples: [
    {
      id: 'inline',
      title: 'Inline Palette',
      description: 'Standalone filterable command list with groups and keyboard shortcuts.',
      code: `import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandShortcut } from '@/components/ui/command';

const ACTIONS = ['Search docs', 'Toggle theme', 'Copy URL'];

export function CommandInlineExample() {
  return (
    <Command items={ACTIONS} className="w-full max-w-sm">
      <CommandInput placeholder="Type a command…" />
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
}`,
    },
    {
      id: 'dialog',
      title: 'Command Dialog',
      description: 'Open inside a Motion-bridged Dialog for global ⌘K search.',
      code: `import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';

const PAGES = ['Components', 'Blocks', 'Design System'];

export function CommandDialogExample() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>Open ⌘K</Button>
      <CommandDialog open={open} onOpenChange={setOpen} items={PAGES}>
        <CommandInput placeholder="Jump to page…" />
        <CommandList>
          <CommandEmpty>Nothing found.</CommandEmpty>
          <CommandGroup heading="Navigate">
            {PAGES.map((page) => <CommandItem key={page} value={page} onClick={() => setOpen(false)}>{page}</CommandItem>)}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Command',
      description: 'Inline Autocomplete command container.',
      props: [
        {
          name: 'items',
          type: 'readonly ItemValue[]',
          description: 'Optional items collection for filtering.',
        },
        {
          name: 'autoHighlight',
          type: 'boolean',
          defaultValue: 'true',
          description: 'Highlights first match automatically.',
        },
      ],
    },
    {
      name: 'CommandDialog',
      description: 'Modal palette built on Rubric Dialog.',
      props: [
        { name: 'open', type: 'boolean', description: 'Controlled open state.' },
        {
          name: 'onOpenChange',
          type: '(open: boolean, eventDetails) => void',
          description: 'Open state callback.',
        },
        {
          name: 'title',
          type: 'string',
          defaultValue: "'Command Palette'",
          description: 'Screen-reader dialog title.',
        },
      ],
    },
    { name: 'CommandInput', description: 'Search input with magnifying glass icon.', props: [] },
    { name: 'CommandList', description: 'Scrollable list viewport.', props: [] },
    {
      name: 'CommandCollection',
      description: 'Re-exported Base UI Autocomplete collection helper for filtered lists.',
      props: [],
    },
    { name: 'CommandEmpty', description: 'Empty state when no items match.', props: [] },
    {
      name: 'CommandGroup',
      description: 'Labeled command section.',
      props: [{ name: 'heading', type: 'ReactNode', description: 'Optional group heading.' }],
    },
    {
      name: 'CommandItem',
      description: 'Selectable command row.',
      props: [{ name: 'value', type: 'string', description: 'Filter/match string value.' }],
    },
    { name: 'CommandSeparator', description: 'Horizontal group divider.', props: [] },
    { name: 'CommandShortcut', description: 'Right-aligned monospace key hint.', props: [] },
  ],
  accessibility: {
    roles: ['combobox / listbox / option', 'dialog (CommandDialog)'],
    ariaNotes: [
      'CommandDialog includes sr-only DialogTitle and DialogDescription for screen readers.',
    ],
    keyboard: [
      { key: 'ArrowUp / ArrowDown', behavior: 'Moves highlighted command.' },
      { key: 'Enter', behavior: 'Runs highlighted command.' },
      { key: 'Escape', behavior: 'Closes CommandDialog.' },
    ],
    focusAndMotion: ['Zero cmdk dependency; Dialog inherits Rubric Motion bridge.'],
    narrowScreenNotes: ['Full-width fluid layout inside DialogContent capped at sm:max-w-lg.'],
  },
};
