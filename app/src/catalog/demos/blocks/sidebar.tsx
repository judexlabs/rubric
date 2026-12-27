import { HomeIcon, InboxIcon, SettingsIcon } from 'lucide-react';
import type { ReactElement } from 'react';
import { SidebarProvider } from '@/components/rubric/sidebar/sidebar-context';
import {
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
} from '@/components/rubric/sidebar/sidebar-layout';
import {
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/rubric/sidebar/sidebar-menu';
import { Sidebar, SidebarInset, SidebarTrigger } from '@/components/rubric/sidebar/sidebar-shell';
import {
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from '@/components/rubric/sidebar/sidebar-sub';

function SidebarShellDemo(): ReactElement {
  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <span className="truncate px-2 text-sm font-semibold">Workspace</span>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>General</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton isActive tooltip="Home">
                    <HomeIcon aria-hidden="true" />
                    <span>Home</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Inbox">
                    <InboxIcon aria-hidden="true" />
                    <span>Inbox</span>
                  </SidebarMenuButton>
                  <SidebarMenuBadge>12</SidebarMenuBadge>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Settings">
                    <SettingsIcon aria-hidden="true" />
                    <span>Settings</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-12 items-center gap-2 border-b border-border px-4">
          <SidebarTrigger />
          <span className="text-sm font-medium">Overview</span>
        </header>
        <div className="p-6 text-sm text-muted-foreground">
          Press <kbd className="font-mono">⌘B</kbd> or click the trigger to collapse the sidebar.
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

function SidebarSubDemo(): ReactElement {
  return (
    <div className="w-60 rounded-lg border border-border bg-background p-2">
      <SidebarProvider className="min-h-0">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton isActive>
              <InboxIcon aria-hidden="true" />
              <span>Inbox</span>
            </SidebarMenuButton>
            <SidebarMenuBadge>12</SidebarMenuBadge>
            <SidebarMenuSub>
              <SidebarMenuSubItem>
                <SidebarMenuSubButton href="#unread" isActive onClick={(e) => e.preventDefault()}>
                  Unread
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
              <SidebarMenuSubItem>
                <SidebarMenuSubButton href="#archive" onClick={(e) => e.preventDefault()}>
                  Archive
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
            </SidebarMenuSub>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarProvider>
    </div>
  );
}

export const SIDEBAR_DEMO = {
  primary: SidebarShellDemo,
  examples: [SidebarSubDemo],
} as const;
