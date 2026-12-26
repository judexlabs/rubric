import { ChevronDownIcon, PanelRightIcon } from 'lucide-react';
import { useState, type ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover';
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

interface PlaygroundOverlaysProps {
  readonly preset: 'neutral' | 'paper';
  readonly onOpenSearch: () => void;
}

export function PlaygroundOverlays({
  preset,
  onOpenSearch,
}: PlaygroundOverlaysProps): ReactElement {
  const [disclosureOpen, setDisclosureOpen] = useState(false);
  const [livePreviewEnabled, setLivePreviewEnabled] = useState(true);

  return (
    <section aria-labelledby="overlays">
      <h2 id="overlays">Overlays &amp; Motion</h2>
      <div className="my-4 flex flex-wrap gap-2">
        <Dialog>
          <DialogTrigger render={<Button type="button" variant="outline" />}>
            Open Dialog
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Rubric Dialog</DialogTitle>
              <DialogDescription>
                Motion-bridged modal dialog keeping AnimatePresence exit animations intact.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose render={<Button type="button" variant="secondary" />}>Done</DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <Sheet>
          <SheetTrigger render={<Button type="button" variant="outline" />}>
            <PanelRightIcon className="size-4" aria-hidden="true" />
            Open Sheet
          </SheetTrigger>
          <SheetContent side="right" swipeToDismiss>
            <SheetHeader>
              <SheetTitle>Inspector Sheet</SheetTitle>
              <SheetDescription>
                Spring slide panel with swipe-to-dismiss drag physics.
              </SheetDescription>
            </SheetHeader>
            <div className="px-4 text-sm text-muted-foreground">
              Active preset: <span className="font-mono text-foreground">{preset}</span>
            </div>
            <SheetFooter>
              <SheetClose render={<Button type="button" variant="outline" />}>Close</SheetClose>
            </SheetFooter>
          </SheetContent>
        </Sheet>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button type="button" variant="outline" />}>
            Actions Menu
            <ChevronDownIcon className="size-3.5" aria-hidden="true" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuGroup>
              <DropdownMenuLabel>Preview Options</DropdownMenuLabel>
              <DropdownMenuCheckboxItem
                checked={livePreviewEnabled}
                onCheckedChange={setLivePreviewEnabled}
              >
                Live token preview
              </DropdownMenuCheckboxItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onOpenSearch}>
              Search docs
              <DropdownMenuShortcut>⌘K</DropdownMenuShortcut>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Popover>
          <PopoverTrigger render={<Button type="button" variant="outline" />}>
            Open Popover
          </PopoverTrigger>
          <PopoverContent>
            <PopoverTitle>Anchored Popover</PopoverTitle>
            <PopoverDescription>
              Side-aware spring entrance grounded on semantic popover tokens.
            </PopoverDescription>
            <PopoverClose render={<Button type="button" variant="secondary" size="sm" />}>
              Dismiss
            </PopoverClose>
          </PopoverContent>
        </Popover>
      </div>
      <Collapsible
        open={disclosureOpen}
        onOpenChange={setDisclosureOpen}
        className="my-4 rounded-lg border border-border bg-card"
      >
        <CollapsibleTrigger className="flex min-h-10 w-full cursor-pointer items-center justify-between px-4 py-2 text-sm font-medium text-foreground">
          <span>Inspect motion preset values</span>
          <ChevronDownIcon
            className={
              disclosureOpen
                ? 'size-4 rotate-180 transition-transform duration-[var(--duration-fast)]'
                : 'size-4 transition-transform duration-[var(--duration-fast)]'
            }
            aria-hidden="true"
          />
        </CollapsibleTrigger>
        <CollapsibleContent className="border-t border-border px-4 py-3 text-sm text-muted-foreground">
          Shared spring presets live in <code>RUBRIC_MOTION</code>: <code>snappy</code>,{' '}
          <code>tactile</code>, <code>sheet</code>, and <code>fade</code>.
        </CollapsibleContent>
      </Collapsible>
    </section>
  );
}
