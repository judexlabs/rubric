import { fireEvent, cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState, type ReactElement } from 'react';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPortal,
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
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

afterEach(() => {
  cleanup();
});

function SwappedRefDropdownHarness({
  menuRef,
}: {
  readonly menuRef: (node: HTMLDivElement | null) => void;
}): ReactElement {
  return (
    <DropdownMenu defaultOpen>
      <DropdownMenuTrigger>Swapped trigger</DropdownMenuTrigger>
      <DropdownMenuContent ref={menuRef}>
        <DropdownMenuItem>Inspect</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ControlledDialogHarness({ events }: { readonly events: boolean[] }): ReactElement {
  const [open, setOpen] = useState(false);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        events.push(next);
        setOpen(next);
      }}
    >
      <DialogTrigger>Open controlled</DialogTrigger>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>Controlled Title</DialogTitle>
          <DialogDescription>Controlled Description</DialogDescription>
        </DialogHeader>
        <DialogFooter showCloseButton>
          <DialogClose>Dismiss</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ControlledCollapsibleHarness({ events }: { readonly events: boolean[] }): ReactElement {
  const [open, setOpen] = useState(false);

  return (
    <Collapsible
      open={open}
      onOpenChange={(next) => {
        events.push(next);
        setOpen(next);
      }}
    >
      <CollapsibleTrigger>Toggle controlled</CollapsibleTrigger>
      <CollapsibleContent>Controlled panel body</CollapsibleContent>
    </Collapsible>
  );
}

function KeepMountedDialogHarness({ completed }: { readonly completed: boolean[] }): ReactElement {
  const [open, setOpen] = useState(true);

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
      onOpenChangeComplete={(next) => {
        completed.push(next);
      }}
    >
      <DialogTrigger>Reopen kept</DialogTrigger>
      <DialogPortal keepMounted>
        <DialogContent>
          <DialogTitle>KeepMounted Title</DialogTitle>
          <DialogClose>Close kept</DialogClose>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  );
}

function ControlledPopoverHarness(): ReactElement {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button
        type="button"
        onClick={() => {
          setOpen(false);
        }}
      >
        Force close popover
      </button>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger>Open controlled popover</PopoverTrigger>
        <PopoverContent>
          <PopoverTitle>Anchored Title</PopoverTitle>
        </PopoverContent>
      </Popover>
    </div>
  );
}

describe('Dialog', () => {
  it('opens uncontrolled on trigger click and closes on Escape and close button without consumer useState', async () => {
    const user = userEvent.setup();

    render(
      <Dialog>
        <DialogTrigger>Open dialog</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Profile</DialogTitle>
            <DialogDescription>Update your display name.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose>Cancel</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>,
    );

    expect(screen.queryByRole('dialog')).toBeNull();

    await user.click(screen.getByRole('button', { name: 'Open dialog' }));
    const dialog = await screen.findByRole('dialog');
    expect(dialog.dataset['slot']).toBe('dialog-content');
    expect(dialog.className).not.toContain('translate-x-[-50%]');
    expect(dialog.className).not.toContain('-translate-x-1/2');
    expect(dialog.className).not.toContain('transition-all');
    expect(dialog.className).not.toContain('animate-in');
    expect(screen.getByText('Edit Profile').dataset['slot']).toBe('dialog-title');
    expect(screen.getByText('Update your display name.').dataset['slot']).toBe(
      'dialog-description',
    );
    expect(document.querySelector('[data-slot="dialog-overlay"]')).not.toBeNull();

    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).toBeNull();
    });

    await user.click(screen.getByRole('button', { name: 'Open dialog' }));
    await screen.findByRole('dialog');
    await user.click(screen.getByRole('button', { name: 'Close' }));
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).toBeNull();
    });
  });

  it('stays synchronized in controlled mode and invokes onOpenChange(false) on close', async () => {
    const user = userEvent.setup();
    const events: boolean[] = [];

    render(<ControlledDialogHarness events={events} />);

    expect(screen.queryByRole('dialog')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Open controlled' }));
    expect(await screen.findByText('Controlled Title')).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Dismiss' }));
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).toBeNull();
    });
    expect(events).toEqual([true, false]);
  });

  it('animates direct DialogPortal keepMounted overlay and popup to closed/hidden and completes close', async () => {
    const user = userEvent.setup();
    const completed: boolean[] = [];

    render(<KeepMountedDialogHarness completed={completed} />);

    const overlay = document.querySelector<HTMLElement>('[data-slot="dialog-overlay"]');
    const content = document.querySelector<HTMLElement>('[data-slot="dialog-content"]');
    expect(overlay).not.toBeNull();
    expect(content).not.toBeNull();
    expect(overlay?.hidden).toBe(false);
    expect(content?.hidden).toBe(false);

    await user.click(screen.getByRole('button', { name: 'Close kept' }));

    await waitFor(
      () => {
        expect(overlay?.hidden).toBe(true);
        expect(content?.hidden).toBe(true);
        expect(overlay?.style.opacity).toBe('0');
        expect(content?.style.opacity).toBe('0');
        expect(completed).toContain(false);
      },
      { timeout: 2000 },
    );
  });

  it('allows unprefixed p-0 override without sm:p-* residue and bounds dialog height', () => {
    render(
      <Dialog open>
        <DialogContent className="p-0">
          <DialogTitle>Compact Modal</DialogTitle>
        </DialogContent>
      </Dialog>,
    );

    const dialog = screen.getByRole('dialog');
    const tokens = dialog.className.split(/\s+/);
    expect(tokens).toContain('p-0');
    expect(tokens.filter((token) => token.startsWith('sm:p-'))).toEqual([]);
    expect(dialog.className).toContain('max-h-[calc(100dvh-2rem)]');
    expect(dialog.className).toContain('overflow-y-auto');
    expect(dialog.className).toContain('my-auto');
  });
});

describe('Sheet', () => {
  it('opens on left side with data-slot="sheet-content" and closes via SheetClose and Escape', async () => {
    const user = userEvent.setup();

    render(
      <Sheet>
        <SheetTrigger>Open sheet</SheetTrigger>
        <SheetContent side="left">
          <SheetHeader>
            <SheetTitle>Navigation</SheetTitle>
            <SheetDescription>Jump to a section.</SheetDescription>
          </SheetHeader>
          <SheetFooter>
            <SheetClose>Done</SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>,
    );

    await user.click(screen.getByRole('button', { name: 'Open sheet' }));
    const sheet = await screen.findByRole('dialog');
    expect(sheet.dataset['slot']).toBe('sheet-content');
    expect(sheet.dataset['side']).toBe('left');
    expect(sheet.className).toContain('left-0');
    expect(sheet.className).toContain('w-[min(86%,24rem)]');
    expect(sheet.className).toContain('overflow-y-auto');
    expect(sheet.className).not.toContain('vw');
    expect(sheet.className).not.toContain('transition-all');
    expect(sheet.className).not.toContain('animate-in');
    expect(screen.getByText('Navigation').dataset['slot']).toBe('sheet-title');

    await user.click(screen.getByRole('button', { name: 'Done' }));
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).toBeNull();
    });

    await user.click(screen.getByRole('button', { name: 'Open sheet' }));
    await screen.findByRole('dialog');
    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).toBeNull();
    });
  });

  it('bounds bottom sheet height with max-h-[85dvh] and overflow-y-auto', () => {
    render(
      <Sheet open>
        <SheetContent side="bottom">
          <SheetTitle>Filters</SheetTitle>
        </SheetContent>
      </Sheet>,
    );

    const sheet = screen.getByRole('dialog');
    expect(sheet.dataset['side']).toBe('bottom');
    expect(sheet.className).toContain('max-h-[85dvh]');
    expect(sheet.className).toContain('overflow-y-auto');
  });
});

describe('DropdownMenu', () => {
  it('opens on trigger click and fires onValueChange on DropdownMenuRadioItem selection', async () => {
    const user = userEvent.setup();
    const selected: string[] = [];
    const checkedChanges: boolean[] = [];

    render(
      <DropdownMenu>
        <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuGroup>
            <DropdownMenuLabel>View</DropdownMenuLabel>
            <DropdownMenuItem>
              Refresh <DropdownMenuShortcut>⌘R</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuCheckboxItem
              defaultChecked={false}
              onCheckedChange={(checked) => {
                checkedChanges.push(checked);
              }}
            >
              Show hidden
            </DropdownMenuCheckboxItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuRadioGroup
            value="comfortable"
            onValueChange={(value) => {
              selected.push(String(value));
            }}
          >
            <DropdownMenuRadioItem value="comfortable">Comfortable</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="compact">Compact</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>,
    );

    await user.click(screen.getByRole('button', { name: 'Actions' }));
    const menu = await screen.findByRole('menu');
    expect(menu.dataset['slot']).toBe('dropdown-menu-content');
    expect(menu.className).toContain('max-w-[var(--available-width)]');
    expect(menu.className).not.toContain('transition-all');
    expect(menu.className).not.toContain('animate-in');

    const refreshItem = screen.getByRole('menuitem', { name: /Refresh/ });
    const checkboxItem = screen.getByRole('menuitemcheckbox', { name: 'Show hidden' });
    const radioItem = screen.getByRole('menuitemradio', { name: 'Compact' });
    for (const item of [refreshItem, checkboxItem, radioItem]) {
      expect(item.className).toContain('cursor-pointer');
      expect(item.className).toContain('data-[disabled]:cursor-not-allowed');
      expect(item.className).not.toContain('cursor-default');
      expect(item.className).not.toContain('data-[disabled]:pointer-events-none');
    }

    await user.click(radioItem);
    expect(selected).toEqual(['compact']);

    await user.click(checkboxItem);
    expect(checkedChanges).toEqual([true]);
  });

  it('wires HoverGlide surface and preserves destructive item highlight tint', async () => {
    const user = userEvent.setup();

    render(
      <DropdownMenu>
        <DropdownMenuTrigger>More actions</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Duplicate</DropdownMenuItem>
          <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );

    await user.click(screen.getByRole('button', { name: 'More actions' }));
    const menu = await screen.findByRole('menu');
    expect(menu.dataset['hoverGlide']).toBe('true');
    expect(menu.querySelector('[data-slot="hover-glide-surface"]')).not.toBeNull();

    const duplicateItem = screen.getByRole('menuitem', { name: 'Duplicate' });
    expect(duplicateItem.className).toContain('z-10');
    expect(duplicateItem.className).toContain(
      'group-data-[hover-glide=true]/glide:data-[highlighted]:bg-transparent',
    );

    const deleteItem = screen.getByRole('menuitem', { name: 'Delete' });
    expect(deleteItem.dataset['variant']).toBe('destructive');
    expect(deleteItem.className).toContain(
      'data-[variant=destructive]:data-[highlighted]:bg-destructive/10',
    );
    expect(deleteItem.className).toContain(
      'group-data-[hover-glide=true]/glide:data-[variant=destructive]:data-[highlighted]:bg-destructive/10',
    );
  });

  it('forwards a dynamically swapped callback ref while DropdownMenuContent stays mounted', async () => {
    const user = userEvent.setup();
    const firstCalls: Array<HTMLDivElement | null> = [];
    const secondCalls: Array<HTMLDivElement | null> = [];
    const firstRef = (node: HTMLDivElement | null): void => {
      firstCalls.push(node);
    };
    const secondRef = (node: HTMLDivElement | null): void => {
      secondCalls.push(node);
    };

    const { rerender } = render(<SwappedRefDropdownHarness menuRef={firstRef} />);

    const menu = await screen.findByRole('menu');
    expect(firstCalls).toEqual([menu]);
    expect(secondCalls).toEqual([]);

    rerender(<SwappedRefDropdownHarness menuRef={secondRef} />);
    expect(firstCalls).toEqual([menu, null]);
    expect(secondCalls).toEqual([menu]);

    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('menu')).toBeNull();
    });
    expect(firstCalls).toEqual([menu, null]);
    expect(secondCalls).toEqual([menu, null]);
  });
});

describe('Popover and Tooltip', () => {
  it('opens Popover and Tooltip and exposes expected data-slot attributes', async () => {
    const user = userEvent.setup();

    render(
      <TooltipProvider delay={0}>
        <div>
          <Popover>
            <PopoverTrigger>Open popover</PopoverTrigger>
            <PopoverContent>
              <PopoverTitle>Filters</PopoverTitle>
              <PopoverDescription>Narrow visible records.</PopoverDescription>
              <PopoverClose>Apply</PopoverClose>
            </PopoverContent>
          </Popover>

          <Tooltip>
            <TooltipTrigger>Help trigger</TooltipTrigger>
            <TooltipContent>Helpful hint</TooltipContent>
          </Tooltip>
        </div>
      </TooltipProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Open popover' }));
    const popover = await screen.findByRole('dialog');
    expect(popover.dataset['slot']).toBe('popover-content');
    expect(popover.className).toContain('max-w-[min(18rem,var(--available-width))]');
    expect(popover.className).toContain('max-h-[var(--available-height)]');
    expect(screen.getByText('Filters').dataset['slot']).toBe('popover-title');
    expect(screen.getByText('Narrow visible records.').dataset['slot']).toBe('popover-description');
    await user.click(screen.getByRole('button', { name: 'Apply' }));
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).toBeNull();
    });

    await user.hover(screen.getByRole('button', { name: 'Help trigger' }));
    const tooltip = await screen.findByRole('tooltip');
    expect(tooltip.dataset['slot']).toBe('tooltip-content');
    expect(tooltip.className).toContain('max-w-[min(20rem,var(--available-width))]');
    expect(tooltip.textContent).toContain('Helpful hint');
  });

  it('keeps DropdownMenu, Popover, and Tooltip positioners unhidden mid-exit', async () => {
    const user = userEvent.setup();

    render(
      <TooltipProvider delay={0}>
        <div>
          <DropdownMenu>
            <DropdownMenuTrigger>Menu trigger</DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>First</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Popover>
            <PopoverTrigger>Pop trigger</PopoverTrigger>
            <PopoverContent>
              <PopoverTitle>Pop Title</PopoverTitle>
            </PopoverContent>
          </Popover>

          <Tooltip>
            <TooltipTrigger>Tip trigger</TooltipTrigger>
            <TooltipContent>Tip body</TooltipContent>
          </Tooltip>
        </div>
      </TooltipProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Menu trigger' }));
    await screen.findByRole('menu');
    const menuPositioner = document.querySelector<HTMLElement>(
      '[data-slot="dropdown-menu-positioner"]',
    );
    expect(menuPositioner).not.toBeNull();
    await user.keyboard('{Escape}');
    expect(
      document.querySelector<HTMLElement>('[data-slot="dropdown-menu-positioner"]')?.hidden,
    ).toBe(false);
    await waitFor(() => {
      expect(screen.queryByRole('menu')).toBeNull();
    });

    await user.click(screen.getByRole('button', { name: 'Pop trigger' }));
    await screen.findByRole('dialog');
    expect(document.querySelector<HTMLElement>('[data-slot="popover-positioner"]')).not.toBeNull();
    await user.keyboard('{Escape}');
    expect(document.querySelector<HTMLElement>('[data-slot="popover-positioner"]')?.hidden).toBe(
      false,
    );
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).toBeNull();
    });

    const tipTrigger = screen.getByRole('button', { name: 'Tip trigger' });
    await user.hover(tipTrigger);
    await screen.findByRole('tooltip');
    expect(document.querySelector<HTMLElement>('[data-slot="tooltip-positioner"]')).not.toBeNull();
    fireEvent.mouseLeave(tipTrigger);
    fireEvent.pointerLeave(tipTrigger);
    expect(document.querySelector<HTMLElement>('[data-slot="tooltip-positioner"]')?.hidden).toBe(
      false,
    );
    await waitFor(() => {
      expect(screen.queryByRole('tooltip')).toBeNull();
    });
  });

  it('preserves anchored Popover coordinates on programmatic controlled open={false} flip', async () => {
    const user = userEvent.setup();

    render(<ControlledPopoverHarness />);

    await user.click(screen.getByRole('button', { name: 'Open controlled popover' }));
    await screen.findByRole('dialog');

    const positionerWhileOpen = document.querySelector<HTMLElement>(
      '[data-slot="popover-positioner"]',
    );
    expect(positionerWhileOpen).not.toBeNull();
    const anchoredTransform = positionerWhileOpen?.style.transform ?? '';
    expect(anchoredTransform).not.toBe('');

    await user.click(screen.getByRole('button', { name: 'Force close popover' }));

    const positionerWhileClosing = document.querySelector<HTMLElement>(
      '[data-slot="popover-positioner"]',
    );
    expect(positionerWhileClosing).not.toBeNull();
    expect(positionerWhileClosing?.hidden).toBe(false);
    expect(positionerWhileClosing?.style.transform).toBe(anchoredTransform);

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).toBeNull();
    });
  });
});

describe('Collapsible', () => {
  it('expands and collapses in both uncontrolled and controlled modes', async () => {
    const user = userEvent.setup();
    const events: boolean[] = [];

    render(
      <div>
        <Collapsible>
          <CollapsibleTrigger>Toggle uncontrolled</CollapsibleTrigger>
          <CollapsibleContent>Uncontrolled panel body</CollapsibleContent>
        </Collapsible>
        <ControlledCollapsibleHarness events={events} />
      </div>,
    );

    const uncontrolledTrigger = screen.getByRole('button', { name: 'Toggle uncontrolled' });
    expect(uncontrolledTrigger.className).toContain('cursor-pointer');
    expect(uncontrolledTrigger.className).toContain('disabled:cursor-not-allowed');

    expect(screen.queryByText('Uncontrolled panel body')).toBeNull();
    await user.click(uncontrolledTrigger);
    const uncontrolledBody = await screen.findByText('Uncontrolled panel body');
    expect(uncontrolledBody.dataset['slot']).toBe('collapsible-content');

    await user.click(screen.getByRole('button', { name: 'Toggle uncontrolled' }));
    await waitFor(() => {
      expect(screen.queryByText('Uncontrolled panel body')).toBeNull();
    });

    expect(screen.queryByText('Controlled panel body')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Toggle controlled' }));
    expect(await screen.findByText('Controlled panel body')).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Toggle controlled' }));
    await waitFor(() => {
      expect(screen.queryByText('Controlled panel body')).toBeNull();
    });
    expect(events).toEqual([true, false]);
  });

  it('keeps CollapsibleContent keepMounted children mounted with value, aria-hidden, and inert when closed', async () => {
    const user = userEvent.setup();

    render(
      <Collapsible defaultOpen>
        <CollapsibleTrigger>Toggle kept</CollapsibleTrigger>
        <CollapsibleContent keepMounted>
          <input aria-label="Kept note" defaultValue="" />
        </CollapsibleContent>
      </Collapsible>,
    );

    const input = screen.getByRole('textbox', { name: 'Kept note' }) as HTMLInputElement;
    await user.type(input, 'persist me');
    expect(input.value).toBe('persist me');

    const panel = document.querySelector<HTMLElement>('[data-slot="collapsible-content"]');
    expect(panel).not.toBeNull();
    expect(panel?.hidden).toBe(false);

    await user.click(screen.getByRole('button', { name: 'Toggle kept' }));
    const motionInner = panel?.firstElementChild as HTMLElement | null;
    expect(motionInner?.getAttribute('aria-hidden')).toBe('true');
    expect(motionInner?.hasAttribute('inert')).toBe(true);
    expect(input.value).toBe('persist me');

    await waitFor(
      () => {
        expect(panel?.hidden).toBe(true);
      },
      { timeout: 2000 },
    );

    const mountedAfterClose = document.querySelector<HTMLInputElement>(
      'input[aria-label="Kept note"]',
    );
    expect(mountedAfterClose).not.toBeNull();
    expect(mountedAfterClose?.value).toBe('persist me');
  });

  it('defers hidden="until-found" on CollapsibleContent until exit completes', async () => {
    const user = userEvent.setup();

    render(
      <Collapsible defaultOpen>
        <CollapsibleTrigger>Toggle searchable</CollapsibleTrigger>
        <CollapsibleContent hiddenUntilFound>
          <span>Searchable text</span>
        </CollapsibleContent>
      </Collapsible>,
    );

    const panel = document.querySelector<HTMLElement>('[data-slot="collapsible-content"]');
    expect(panel?.getAttribute('hidden')).toBeNull();

    await user.click(screen.getByRole('button', { name: 'Toggle searchable' }));
    expect(panel?.getAttribute('hidden')).toBeNull();
    const inner = panel?.firstElementChild as HTMLElement | null;
    expect(inner?.hasAttribute('inert')).toBe(false);
    expect(inner?.hasAttribute('aria-hidden')).toBe(false);

    await waitFor(
      () => {
        expect(panel?.getAttribute('hidden')).toBe('until-found');
        expect(inner?.hasAttribute('inert')).toBe(false);
        expect(inner?.hasAttribute('aria-hidden')).toBe(false);
      },
      { timeout: 2000 },
    );
  });
});

describe('Tabs', () => {
  it('switches active panel on trigger click and keeps hidden panel in DOM with keepMounted', async () => {
    const user = userEvent.setup();

    const { container } = render(
      <div>
        <Tabs defaultValue="account">
          <TabsList>
            <TabsTrigger value="account">Account</TabsTrigger>
            <TabsTrigger value="billing">Billing</TabsTrigger>
          </TabsList>
          <TabsContent value="account" keepMounted>
            Account settings
          </TabsContent>
          <TabsContent value="billing" keepMounted>
            Billing history
          </TabsContent>
        </Tabs>

        <Tabs defaultValue="one">
          <TabsList>
            <TabsTrigger value="one">One</TabsTrigger>
            <TabsTrigger value="two">Two</TabsTrigger>
          </TabsList>
          <TabsContent value="one">First panel</TabsContent>
          <TabsContent value="two">Second panel</TabsContent>
        </Tabs>
      </div>,
    );

    expect(container.querySelectorAll('[data-slot="tabs"]')).toHaveLength(2);
    const tabsLists = container.querySelectorAll<HTMLElement>('[data-slot="tabs-list"]');
    expect(tabsLists).toHaveLength(2);
    expect(tabsLists[0]?.className).toContain('max-w-full');
    expect(tabsLists[0]?.className).toContain('overflow-x-auto');
    expect(tabsLists[0]?.className).toContain('rubric-scroll');
    const accountTab = screen.getByRole('tab', { name: 'Account' });
    expect(accountTab.className).toContain('shrink-0');
    expect(accountTab.className).toContain('cursor-pointer');
    expect(accountTab.className).toContain('disabled:cursor-not-allowed');
    expect(accountTab.className).not.toContain('disabled:pointer-events-none');
    expect(container.querySelectorAll('[data-slot="tabs-indicator"]')).toHaveLength(2);

    const accountPanel = screen.getByText('Account settings');
    const billingPanel = screen.getByText('Billing history');
    expect(accountPanel.dataset['slot']).toBe('tabs-content');
    expect(accountPanel.hidden).toBe(false);
    expect(billingPanel.hidden).toBe(true);

    await user.click(screen.getByRole('tab', { name: 'Billing' }));
    expect(accountPanel.hidden).toBe(true);
    expect(billingPanel.hidden).toBe(false);
    expect(container.querySelectorAll('[data-slot="tabs-indicator"]')).toHaveLength(2);
  });
});
