import { PanelRightIcon } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

function SheetRightSideDemo(): ReactElement {
  return (
    <Sheet>
      <SheetTrigger render={<Button type="button" variant="outline" />}>
        <PanelRightIcon className="size-4" aria-hidden="true" />
        Open Inspector
      </SheetTrigger>
      <SheetContent side="right" swipeToDismiss>
        <SheetHeader>
          <SheetTitle>Token Inspector</SheetTitle>
          <SheetDescription>
            Review computed OKLCH values and density variables for the active surface.
          </SheetDescription>
        </SheetHeader>
        <div className="px-4 text-sm text-muted-foreground">
          Drag toward the right edge or press Escape to dismiss the drawer.
        </div>
        <SheetFooter>
          <SheetClose render={<Button type="button" variant="outline" />}>Close</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

function SheetSideVariantsDemo(): ReactElement {
  const sides = ['left', 'right', 'top', 'bottom'] as const;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {sides.map((side) => (
        <Sheet key={side}>
          <SheetTrigger render={<Button type="button" variant="outline" size="sm" />}>
            {side}
          </SheetTrigger>
          <SheetContent side={side} swipeToDismiss>
            <SheetHeader>
              <SheetTitle className="capitalize">{side} Sheet</SheetTitle>
              <SheetDescription>
                Anchored to the {side} viewport edge with directional swipe dismissal.
              </SheetDescription>
            </SheetHeader>
            <SheetFooter>
              <SheetClose render={<Button type="button" variant="secondary" size="sm" />}>
                Done
              </SheetClose>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      ))}
    </div>
  );
}

export const SHEET_DEMO = {
  primary: SheetRightSideDemo,
  examples: [SheetSideVariantsDemo],
} as const;
