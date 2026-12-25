import { cleanup, render, screen, waitFor } from '@testing-library/react';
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
    expect(menu.className).not.toContain('transition-all');
    expect(menu.className).not.toContain('animate-in');

    await user.click(screen.getByRole('menuitemradio', { name: 'Compact' }));
    expect(selected).toEqual(['compact']);

    await user.click(screen.getByRole('menuitemcheckbox', { name: 'Show hidden' }));
    expect(checkedChanges).toEqual([true]);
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
    expect(screen.getByText('Filters').dataset['slot']).toBe('popover-title');
    expect(screen.getByText('Narrow visible records.').dataset['slot']).toBe('popover-description');
    await user.click(screen.getByRole('button', { name: 'Apply' }));
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).toBeNull();
    });

    await user.hover(screen.getByRole('button', { name: 'Help trigger' }));
    const tooltip = await screen.findByRole('tooltip');
    expect(tooltip.dataset['slot']).toBe('tooltip-content');
    expect(tooltip.textContent).toContain('Helpful hint');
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

    expect(screen.queryByText('Uncontrolled panel body')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Toggle uncontrolled' }));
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
    expect(container.querySelectorAll('[data-slot="tabs-list"]')).toHaveLength(2);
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
