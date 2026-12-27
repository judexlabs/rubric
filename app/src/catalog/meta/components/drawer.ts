import type { CatalogItemMeta } from '../../catalog-types.ts';

export const DRAWER_META: CatalogItemMeta = {
  slug: 'drawer',
  title: 'Drawer',
  kind: 'component',
  group: 'overlays',
  summary:
    'Swipe-to-dismiss directional drawer built natively on Base UI Drawer with snap points and zero Vaul dependency.',
  previewMode: 'iframe',
  examples: [
    {
      id: 'bottom',
      title: 'Bottom Drawer',
      description: 'Default mobile-friendly drawer with swipe handle and footer actions.',
      code: `import { Button } from '@/components/ui/button';
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from '@/components/ui/drawer';

export function DrawerBottomExample() {
  return (
    <Drawer>
      <DrawerTrigger render={<Button variant="outline" />}>Open drawer</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Display settings</DrawerTitle>
          <DrawerDescription>Adjust density and preview preferences.</DrawerDescription>
        </DrawerHeader>
        <DrawerFooter>
          <DrawerClose render={<Button />}>Done</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}`,
    },
    {
      id: 'side',
      title: 'Right Side Drawer',
      description: 'Set swipeDirection="right" for side-anchored swipe dismissal.',
      code: `import { Button } from '@/components/ui/button';
import { Drawer, DrawerClose, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from '@/components/ui/drawer';

export function DrawerSideExample() {
  return (
    <Drawer swipeDirection="right">
      <DrawerTrigger render={<Button variant="outline" />}>Open right</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Inspector</DrawerTitle>
        </DrawerHeader>
        <DrawerClose render={<Button variant="outline" />}>Close</DrawerClose>
      </DrawerContent>
    </Drawer>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Drawer',
      description: 'Root container built on @base-ui/react/drawer.',
      props: [
        {
          name: 'swipeDirection',
          type: "'down' | 'up' | 'left' | 'right'",
          defaultValue: "'down'",
          description: 'Dismiss gesture direction.',
        },
        {
          name: 'snapPoints',
          type: 'DrawerSnapPoint[]',
          description: 'Optional snap heights/offsets.',
        },
      ],
    },
    { name: 'DrawerTrigger', description: 'Opens the drawer.', props: [] },
    { name: 'DrawerPortal', description: 'Portals backdrop and popup.', props: [] },
    { name: 'DrawerOverlay', description: 'Translucent backdrop overlay.', props: [] },
    { name: 'DrawerHandle', description: 'Decorative drag handle capsule.', props: [] },
    {
      name: 'DrawerContent',
      description: 'Swipeable drawer popup with internal scrollable body.',
      props: [],
    },
    { name: 'DrawerHeader', description: 'Title and description container.', props: [] },
    { name: 'DrawerFooter', description: 'Bottom action area.', props: [] },
    { name: 'DrawerTitle', description: 'Accessible drawer title.', props: [] },
    { name: 'DrawerDescription', description: 'Accessible drawer description.', props: [] },
    { name: 'DrawerClose', description: 'Closes the drawer.', props: [] },
  ],
  accessibility: {
    roles: ['dialog'],
    ariaNotes: ['Focus-traps content while modal and restores trigger focus on dismiss.'],
    keyboard: [
      { key: 'Escape', behavior: 'Closes the drawer.' },
      { key: 'Tab', behavior: 'Cycles focus inside drawer.' },
    ],
    focusAndMotion: [
      'Uses explicit transition-[transform,opacity] driven by Base UI swipe CSS variables.',
    ],
    narrowScreenNotes: [
      'Caps bottom drawer at 85dvh and side drawer at min(86%, 24rem) with internal scrolling.',
    ],
  },
};
