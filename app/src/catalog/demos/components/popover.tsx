import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover';

function PopoverAnchoredDemo(): ReactElement {
  return (
    <Popover>
      <PopoverTrigger render={<Button type="button" variant="outline" />}>
        Inspect Token Info
      </PopoverTrigger>
      <PopoverContent>
        <PopoverTitle>OKLCH Surface Tokens</PopoverTitle>
        <PopoverDescription>
          Popover surfaces inherit semantic background, border, and shadow tokens automatically.
        </PopoverDescription>
        <div className="mt-3 flex justify-end">
          <PopoverClose render={<Button type="button" variant="secondary" size="sm" />}>
            Close
          </PopoverClose>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function PopoverSideAndAlignmentDemo(): ReactElement {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Popover>
        <PopoverTrigger render={<Button type="button" variant="outline" size="sm" />}>
          Top start
        </PopoverTrigger>
        <PopoverContent side="top" align="start" sideOffset={8}>
          <PopoverTitle>Top Start</PopoverTitle>
          <PopoverDescription>Anchored above the trigger aligned to the start.</PopoverDescription>
        </PopoverContent>
      </Popover>
      <Popover>
        <PopoverTrigger render={<Button type="button" variant="outline" size="sm" />}>
          Bottom end
        </PopoverTrigger>
        <PopoverContent side="bottom" align="end" sideOffset={8}>
          <PopoverTitle>Bottom End</PopoverTitle>
          <PopoverDescription>Anchored below the trigger aligned to the end.</PopoverDescription>
        </PopoverContent>
      </Popover>
    </div>
  );
}

export const POPOVER_DEMO = {
  primary: PopoverAnchoredDemo,
  examples: [PopoverSideAndAlignmentDemo],
} as const;
