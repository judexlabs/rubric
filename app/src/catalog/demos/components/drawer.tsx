import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';

function DrawerBottomDemo(): ReactElement {
  return (
    <Drawer>
      <DrawerTrigger render={<Button type="button" variant="outline" />}>Open drawer</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Display settings</DrawerTitle>
          <DrawerDescription>Adjust density and preview preferences.</DrawerDescription>
        </DrawerHeader>
        <DrawerFooter>
          <DrawerClose render={<Button type="button" />}>Done</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

function DrawerSideDemo(): ReactElement {
  return (
    <Drawer swipeDirection="right">
      <DrawerTrigger render={<Button type="button" variant="outline" />}>Open right</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Inspector</DrawerTitle>
        </DrawerHeader>
        <DrawerClose render={<Button type="button" variant="outline" />}>Close</DrawerClose>
      </DrawerContent>
    </Drawer>
  );
}

export const DRAWER_DEMO = {
  primary: DrawerBottomDemo,
  examples: [DrawerSideDemo],
} as const;
