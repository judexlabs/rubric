import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { SidebarProvider } from '@/components/rubric/sidebar/sidebar-context';
import {
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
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

afterEach(() => {
  cleanup();
});

describe('Sidebar block', () => {
  it('toggles desktop sidebar collapsed state via trigger and Cmd/Ctrl+B', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <SidebarProvider>
        <Sidebar collapsible="icon">
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Menu</SidebarGroupLabel>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton isActive tooltip="Home">
                    <span>Home</span>
                  </SidebarMenuButton>
                  <SidebarMenuBadge>3</SidebarMenuBadge>
                  <SidebarMenuSub>
                    <SidebarMenuSubItem>
                      <SidebarMenuSubButton href="#sub">Sub item</SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  </SidebarMenuSub>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
        <SidebarInset>
          <SidebarTrigger />
        </SidebarInset>
      </SidebarProvider>,
    );

    const aside = container.querySelector('[data-slot="sidebar"]');
    expect(aside?.getAttribute('data-state')).toBe('expanded');

    await user.click(screen.getByRole('button', { name: 'Toggle sidebar' }));
    expect(aside?.getAttribute('data-state')).toBe('collapsed');

    await user.keyboard('{Control>}b{/Control}');
    expect(aside?.getAttribute('data-state')).toBe('expanded');
  });
});
