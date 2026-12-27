import type { CatalogItemMeta } from '../../catalog-types.ts';

export const CONTEXT_MENU_META: CatalogItemMeta = {
  slug: 'context-menu',
  title: 'Context Menu',
  kind: 'component',
  group: 'overlays',
  summary:
    'Right-click and long-press menu with submenus, checkboxes, and radio groups built on Base UI ContextMenu.',
  previewMode: 'iframe',
  examples: [
    {
      id: 'basic',
      title: 'Right-Click Canvas',
      description: 'Displays contextual commands, shortcuts, and destructive items.',
      code: `import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuShortcut, ContextMenuTrigger } from '@/components/ui/context-menu';

export function ContextMenuBasicExample() {
  return (
    <ContextMenu>
      <ContextMenuTrigger className="flex h-28 w-64 items-center justify-center rounded-lg border border-dashed border-border text-sm text-muted-foreground">
        Right click here
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem>Copy <ContextMenuShortcut>⌘C</ContextMenuShortcut></ContextMenuItem>
        <ContextMenuItem>Duplicate</ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem variant="destructive">Delete</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}`,
    },
    {
      id: 'submenu',
      title: 'Checkbox & Submenu',
      description: 'Supports toggleable items and nested submenus.',
      code: `import { ContextMenu, ContextMenuCheckboxItem, ContextMenuContent, ContextMenuSub, ContextMenuSubContent, ContextMenuSubTrigger, ContextMenuTrigger } from '@/components/ui/context-menu';

export function ContextMenuSubExample() {
  return (
    <ContextMenu>
      <ContextMenuTrigger className="flex h-24 w-64 items-center justify-center rounded-lg border border-dashed border-border text-sm text-muted-foreground">
        More options
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuCheckboxItem defaultChecked>Show grid</ContextMenuCheckboxItem>
        <ContextMenuSub>
          <ContextMenuSubTrigger>Export</ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuItem>PNG</ContextMenuItem>
            <ContextMenuItem>SVG</ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>
      </ContextMenuContent>
    </ContextMenu>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'ContextMenu',
      description: 'Root container wrapping @base-ui/react/context-menu.',
      props: [],
    },
    {
      name: 'ContextMenuTrigger',
      description: 'Region responding to contextmenu and long press.',
      props: [],
    },
    { name: 'ContextMenuContent', description: 'Motion-bridged floating menu.', props: [] },
    { name: 'ContextMenuGroup', description: 'Groups items logically.', props: [] },
    {
      name: 'ContextMenuLabel',
      description: 'Non-interactive group heading.',
      props: [
        { name: 'inset', type: 'boolean', defaultValue: 'false', description: 'Indents label.' },
      ],
    },
    {
      name: 'ContextMenuItem',
      description: 'Action item with default or destructive variant.',
      props: [
        {
          name: 'variant',
          type: "'default' | 'destructive'",
          defaultValue: "'default'",
          description: 'Visual tone.',
        },
      ],
    },
    { name: 'ContextMenuCheckboxItem', description: 'Toggleable check item.', props: [] },
    { name: 'ContextMenuRadioGroup', description: 'Exclusive radio option group.', props: [] },
    { name: 'ContextMenuRadioItem', description: 'Radio choice item.', props: [] },
    { name: 'ContextMenuSeparator', description: 'Hairline divider.', props: [] },
    { name: 'ContextMenuShortcut', description: 'Right-aligned monospace shortcut.', props: [] },
    { name: 'ContextMenuSub', description: 'Nested submenu root.', props: [] },
    { name: 'ContextMenuSubTrigger', description: 'Opens nested submenu.', props: [] },
    { name: 'ContextMenuSubContent', description: 'Popup for nested submenu.', props: [] },
  ],
  accessibility: {
    roles: ['menu', 'menuitem', 'menuitemcheckbox', 'menuitemradio'],
    ariaNotes: ['Manages roving focus and checked states automatically via Base UI.'],
    keyboard: [
      { key: 'ArrowUp / ArrowDown', behavior: 'Navigates menu items.' },
      { key: 'ArrowRight / ArrowLeft', behavior: 'Opens or closes submenus.' },
      { key: 'Escape', behavior: 'Closes menu.' },
    ],
    focusAndMotion: ['Uses RUBRIC_MOTION.snappy scale/opacity transition.'],
    narrowScreenNotes: [
      'Constrains popup dimensions using --available-width and --available-height.',
    ],
  },
};
