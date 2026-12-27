import type { ReactElement } from 'react';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from '@/components/ui/navigation-menu';

function NavigationMenuDefaultDemo(): ReactElement {
  return (
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Components</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid w-64 gap-1">
              <li>
                <NavigationMenuLink href="#buttons" onClick={(e) => e.preventDefault()}>
                  <span className="font-medium">Buttons &amp; Actions</span>
                  <span className="text-xs text-muted-foreground">Triggers and toggles.</span>
                </NavigationMenuLink>
              </li>
              <li>
                <NavigationMenuLink href="#forms" onClick={(e) => e.preventDefault()}>
                  <span className="font-medium">Form Controls</span>
                  <span className="text-xs text-muted-foreground">Inputs, selects, and OTP.</span>
                </NavigationMenuLink>
              </li>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink
            href="#docs"
            onClick={(e) => e.preventDefault()}
            className={navigationMenuTriggerStyle()}
          >
            Docs
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}

function NavigationMenuLinksDemo(): ReactElement {
  return (
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuLink
            href="#overview"
            onClick={(e) => e.preventDefault()}
            className={navigationMenuTriggerStyle()}
          >
            Overview
          </NavigationMenuLink>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink
            href="#tokens"
            onClick={(e) => e.preventDefault()}
            className={navigationMenuTriggerStyle()}
          >
            Tokens
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}

export const NAVIGATION_MENU_DEMO = {
  primary: NavigationMenuDefaultDemo,
  examples: [NavigationMenuLinksDemo],
} as const;
