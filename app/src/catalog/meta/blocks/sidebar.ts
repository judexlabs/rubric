import type { CatalogItemMeta } from '../../catalog-types.ts';

export const SIDEBAR_META: CatalogItemMeta = {
  slug: 'sidebar',
  title: 'Application Sidebar',
  kind: 'block',
  group: 'application',
  scope: 'kit',
  summary:
    'Composable 5-file application sidebar shell supporting icon-collapsed desktop rail, mobile Sheet drawer, Cmd/Ctrl+B shortcut, and nested sub-menus.',
  previewMode: 'iframe-always',
  bundledModules: [
    'registry/default/blocks/sidebar/sidebar-context.tsx',
    'registry/default/blocks/sidebar/sidebar-shell.tsx',
    'registry/default/blocks/sidebar/sidebar-layout.tsx',
    'registry/default/blocks/sidebar/sidebar-menu.tsx',
    'registry/default/blocks/sidebar/sidebar-sub.tsx',
  ],
  examples: [
    {
      id: 'app-shell',
      title: 'Collapsible Application Shell',
      description:
        'Full sidebar layout with header, grouped navigation, icon collapse, and trigger.',
      code: `import { HomeIcon, SettingsIcon } from 'lucide-react';
import { SidebarProvider } from '@/components/rubric/sidebar/sidebar-context';
import { SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader } from '@/components/rubric/sidebar/sidebar-layout';
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/rubric/sidebar/sidebar-menu';
import { Sidebar, SidebarInset, SidebarTrigger } from '@/components/rubric/sidebar/sidebar-shell';

export function SidebarShellExample() {
  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarHeader><span className="px-2 text-sm font-semibold">Workspace</span></SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>General</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem><SidebarMenuButton isActive tooltip="Home"><HomeIcon /><span>Home</span></SidebarMenuButton></SidebarMenuItem>
                <SidebarMenuItem><SidebarMenuButton tooltip="Settings"><SettingsIcon /><span>Settings</span></SidebarMenuButton></SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-12 items-center gap-2 border-b border-border px-4"><SidebarTrigger /><span className="text-sm font-medium">Overview</span></header>
      </SidebarInset>
    </SidebarProvider>
  );
}`,
    },
    {
      id: 'nested-menu',
      title: 'Nested Sub-Menus & Badges',
      description: 'Combine SidebarMenuBadge and SidebarMenuSub for multi-level hierarchies.',
      code: `import { SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem } from '@/components/rubric/sidebar/sidebar-menu';
import { SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem } from '@/components/rubric/sidebar/sidebar-sub';

export function SidebarSubExample() {
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton isActive><span>Inbox</span></SidebarMenuButton>
        <SidebarMenuBadge>12</SidebarMenuBadge>
        <SidebarMenuSub>
          <SidebarMenuSubItem><SidebarMenuSubButton href="#unread" isActive>Unread</SidebarMenuSubButton></SidebarMenuSubItem>
          <SidebarMenuSubItem><SidebarMenuSubButton href="#archive">Archive</SidebarMenuSubButton></SidebarMenuSubItem>
        </SidebarMenuSub>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'SidebarProvider',
      description: 'State and Cmd/Ctrl+B shortcut provider wrapping TooltipProvider.',
      props: [
        {
          name: 'defaultOpen',
          type: 'boolean',
          defaultValue: 'true',
          description: 'Initial expanded state.',
        },
      ],
    },
    {
      name: 'useSidebar',
      description: 'Hook returning sidebar state, mobile flag, and toggleSidebar().',
      props: [],
    },
    {
      name: 'Sidebar',
      description: 'Desktop collapsible aside or mobile Sheet drawer.',
      props: [
        {
          name: 'side',
          type: "'left' | 'right'",
          defaultValue: "'left'",
          description: 'Edge placement.',
        },
        {
          name: 'variant',
          type: "'sidebar' | 'floating' | 'inset'",
          defaultValue: "'sidebar'",
          description: 'Visual shell treatment.',
        },
        {
          name: 'collapsible',
          type: "'offcanvas' | 'icon' | 'none'",
          defaultValue: "'offcanvas'",
          description: 'Collapse behavior.',
        },
      ],
    },
    {
      name: 'SidebarTrigger',
      description: 'Button toggling desktop collapse or mobile Sheet.',
      props: [],
    },
    { name: 'SidebarInset', description: 'Main content column beside Sidebar.', props: [] },
    {
      name: 'SidebarMenuButton',
      description: 'Navigation button with optional collapsed Tooltip.',
      props: [
        {
          name: 'isActive',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Highlights active item.',
        },
        { name: 'tooltip', type: 'string', description: 'Label shown when icon-collapsed.' },
      ],
    },
  ],
  accessibility: {
    roles: ['complementary (aside)', 'main (SidebarInset)', 'dialog (mobile Sheet)'],
    ariaNotes: [
      'SidebarTrigger exposes aria-label="Toggle sidebar"; collapsed icons show tooltips.',
    ],
    keyboard: [{ key: '⌘B / Ctrl+B', behavior: 'Toggles sidebar expanded/collapsed state.' }],
    focusAndMotion: [
      'Uses explicit transition-[width,padding,margin,border-color] without transition-all.',
    ],
    narrowScreenNotes: [
      'Switches automatically to Sheet drawer via @rubric/use-mobile below 768px.',
    ],
  },
};
