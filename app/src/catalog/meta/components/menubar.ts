import type { CatalogItemMeta } from '../../catalog-types.ts';

export const MENUBAR_META: CatalogItemMeta = {
  slug: 'menubar',
  title: 'Menubar',
  kind: 'component',
  group: 'navigation-disclosure',
  summary:
    'Desktop-style horizontal menu bar built on Base UI Menubar and Menu with submenus, checkboxes, and radio groups.',
  previewMode: 'iframe',
  examples: [
    {
      id: 'default',
      title: 'Application Menubar',
      description: 'Classic File / Edit / View bar with keyboard shortcuts.',
      code: `import { Menubar, MenubarContent, MenubarItem, MenubarMenu, MenubarSeparator, MenubarShortcut, MenubarTrigger } from '@/components/ui/menubar';

export function MenubarExample() {
  return (
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>New Tab <MenubarShortcut>⌘T</MenubarShortcut></MenubarItem>
          <MenubarSeparator />
          <MenubarItem>Print <MenubarShortcut>⌘P</MenubarShortcut></MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>Edit</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>Undo <MenubarShortcut>⌘Z</MenubarShortcut></MenubarItem>
          <MenubarItem>Redo <MenubarShortcut>⇧⌘Z</MenubarShortcut></MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  );
}`,
    },
    {
      id: 'toggles',
      title: 'Checkbox & Submenu',
      description: 'Combine checkable items and nested submenus inside menubar menus.',
      code: `import { Menubar, MenubarCheckboxItem, MenubarContent, MenubarMenu, MenubarSub, MenubarSubContent, MenubarSubTrigger, MenubarTrigger } from '@/components/ui/menubar';

export function MenubarTogglesExample() {
  return (
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger>View</MenubarTrigger>
        <MenubarContent>
          <MenubarCheckboxItem defaultChecked>Sidebar</MenubarCheckboxItem>
          <MenubarSub>
            <MenubarSubTrigger>Zoom</MenubarSubTrigger>
            <MenubarSubContent>
              <MenubarItem>100%</MenubarItem>
              <MenubarItem>125%</MenubarItem>
            </MenubarSubContent>
          </MenubarSub>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Menubar',
      description: 'Root bar container wrapping @base-ui/react/menubar.',
      props: [],
    },
    { name: 'MenubarMenu', description: 'Individual menu state provider.', props: [] },
    { name: 'MenubarTrigger', description: 'Top-level menu button.', props: [] },
    { name: 'MenubarContent', description: 'Motion-bridged floating menu popup.', props: [] },
    { name: 'MenubarGroup', description: 'Groups related menu items.', props: [] },
    { name: 'MenubarLabel', description: 'Group heading label.', props: [] },
    {
      name: 'MenubarItem',
      description: 'Action item.',
      props: [
        {
          name: 'variant',
          type: "'default' | 'destructive'",
          defaultValue: "'default'",
          description: 'Visual tone.',
        },
      ],
    },
    { name: 'MenubarCheckboxItem', description: 'Checkable menu item.', props: [] },
    { name: 'MenubarRadioGroup', description: 'Exclusive radio group.', props: [] },
    { name: 'MenubarRadioItem', description: 'Radio selection item.', props: [] },
    { name: 'MenubarSeparator', description: 'Horizontal divider.', props: [] },
    { name: 'MenubarShortcut', description: 'Monospace keyboard shortcut label.', props: [] },
    { name: 'MenubarSub', description: 'Submenu root.', props: [] },
    { name: 'MenubarSubTrigger', description: 'Submenu trigger row.', props: [] },
    { name: 'MenubarSubContent', description: 'Submenu popup.', props: [] },
  ],
  accessibility: {
    roles: ['menubar', 'menu', 'menuitem', 'menuitemcheckbox', 'menuitemradio'],
    ariaNotes: ['Supports roving keyboard navigation across triggers and open menus.'],
    keyboard: [
      { key: 'ArrowLeft / ArrowRight', behavior: 'Switches active menu trigger.' },
      { key: 'ArrowUp / ArrowDown', behavior: 'Moves focus between menu items.' },
      { key: 'Escape', behavior: 'Closes open menu.' },
    ],
    focusAndMotion: ['Uses RUBRIC_MOTION.snappy scale/opacity entrance and exit.'],
    narrowScreenNotes: [
      'Constrains popup dimensions using --available-width and --available-height.',
    ],
  },
};
