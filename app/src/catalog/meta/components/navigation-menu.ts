import type { CatalogItemMeta } from '../../catalog-types.ts';

export const NAVIGATION_MENU_META: CatalogItemMeta = {
  slug: 'navigation-menu',
  title: 'Navigation Menu',
  kind: 'component',
  group: 'navigation-disclosure',
  summary:
    'Multi-column top navigation menu built on Base UI NavigationMenu with directional animated viewport.',
  previewMode: 'iframe',
  examples: [
    {
      id: 'default',
      title: 'Site Navigation',
      description: 'Combines dropdown content panels with direct links.',
      code: `import { NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger, navigationMenuTriggerStyle } from '@/components/ui/navigation-menu';

export function NavigationMenuExample() {
  return (
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Components</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid w-64 gap-1">
              <li><NavigationMenuLink href="#buttons">Buttons &amp; Actions</NavigationMenuLink></li>
              <li><NavigationMenuLink href="#forms">Form Controls</NavigationMenuLink></li>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="#docs" className={navigationMenuTriggerStyle()}>Docs</NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}`,
    },
    {
      id: 'links',
      title: 'Minimal Links',
      description: 'Use navigationMenuTriggerStyle() on standalone links for consistent alignment.',
      code: `import { NavigationMenu, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, navigationMenuTriggerStyle } from '@/components/ui/navigation-menu';

export function NavigationMenuLinksExample() {
  return (
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem><NavigationMenuLink href="#overview" className={navigationMenuTriggerStyle()}>Overview</NavigationMenuLink></NavigationMenuItem>
        <NavigationMenuItem><NavigationMenuLink href="#tokens" className={navigationMenuTriggerStyle()}>Tokens</NavigationMenuLink></NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'NavigationMenu',
      description: 'Root navigation container including viewport.',
      props: [],
    },
    { name: 'NavigationMenuList', description: 'Horizontal list of navigation items.', props: [] },
    { name: 'NavigationMenuItem', description: 'Single trigger/content or link item.', props: [] },
    { name: 'NavigationMenuTrigger', description: 'Opens floating navigation panel.', props: [] },
    {
      name: 'NavigationMenuContent',
      description: 'Panel body moved into shared viewport.',
      props: [],
    },
    { name: 'NavigationMenuLink', description: 'Styled navigation anchor.', props: [] },
    {
      name: 'NavigationMenuViewport',
      description: 'Portal-mounted animated popup container.',
      props: [],
    },
    {
      name: 'navigationMenuTriggerStyle',
      description: 'CVA class helper matching trigger styling.',
      props: [],
    },
  ],
  accessibility: {
    roles: ['navigation', 'list', 'link'],
    ariaNotes: ['Base UI manages aria-expanded and directional transitions between triggers.'],
    keyboard: [
      { key: 'Tab / Arrow keys', behavior: 'Navigates triggers and links inside open panels.' },
      { key: 'Escape', behavior: 'Closes active navigation panel.' },
    ],
    focusAndMotion: [
      'Uses explicit transition-[width,height,transform,opacity] without transition-all.',
    ],
    narrowScreenNotes: [
      'Constrains popup with max-w-[var(--available-width)] and max-h-[var(--available-height)].',
    ],
  },
};
