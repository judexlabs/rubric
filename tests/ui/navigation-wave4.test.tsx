import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
} from '@/components/ui/menubar';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from '@/components/ui/navigation-menu';
import { RubricMotionProvider } from '@/lib/motion';

afterEach(() => {
  cleanup();
});

describe('Wave 4 desktop navigation primitives', () => {
  it('opens Menubar menu and exposes menu items', async () => {
    const user = userEvent.setup();
    render(
      <RubricMotionProvider>
        <Menubar>
          <MenubarMenu>
            <MenubarTrigger>File</MenubarTrigger>
            <MenubarContent>
              <MenubarItem>New Window</MenubarItem>
            </MenubarContent>
          </MenubarMenu>
        </Menubar>
      </RubricMotionProvider>,
    );

    await user.click(screen.getByRole('menuitem', { name: 'File' }));
    expect(await screen.findByRole('menuitem', { name: 'New Window' })).toBeDefined();
  });

  it('renders NavigationMenu links and opens trigger content', async () => {
    const user = userEvent.setup();
    render(
      <NavigationMenu>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Guides</NavigationMenuTrigger>
            <NavigationMenuContent>
              <NavigationMenuLink href="#start">Quick Start</NavigationMenuLink>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink href="#docs" className={navigationMenuTriggerStyle()}>
              Docs
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>,
    );

    expect(screen.getByRole('link', { name: 'Docs' })).toBeDefined();
    await user.click(screen.getByRole('button', { name: 'Guides' }));
    expect(await screen.findByRole('link', { name: 'Quick Start' })).toBeDefined();
  });
});
