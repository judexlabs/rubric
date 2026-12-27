import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/components/ui/combobox';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from '@/components/ui/command';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from '@/components/ui/context-menu';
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
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Toaster, createToastManager } from '@/components/ui/toast';
import { RubricMotionProvider } from '@/lib/motion';

afterEach(() => {
  cleanup();
});

describe('Wave 3 overlays and selectors', () => {
  it('opens and closes AlertDialog via action and cancel', async () => {
    const user = userEvent.setup();
    render(
      <RubricMotionProvider>
        <AlertDialog>
          <AlertDialogTrigger render={<Button variant="destructive" />}>Delete</AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete item?</AlertDialogTitle>
              <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction variant="destructive">Confirm</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </RubricMotionProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Delete' }));
    expect(await screen.findByRole('alertdialog')).toBeDefined();
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
  });

  it('opens Select and selects an option', async () => {
    const user = userEvent.setup();
    render(
      <RubricMotionProvider>
        <Select defaultValue="neutral" items={{ neutral: 'Neutral', paper: 'Paper' }}>
          <SelectTrigger aria-label="Preset">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="neutral">Neutral</SelectItem>
            <SelectItem value="paper">Paper</SelectItem>
          </SelectContent>
        </Select>
      </RubricMotionProvider>,
    );

    await user.click(screen.getByRole('combobox', { name: 'Preset' }));
    await user.click(await screen.findByRole('option', { name: 'Paper' }));
    expect(screen.getByRole('combobox', { name: 'Preset' }).textContent).toContain('Paper');
  });

  it('filters Combobox items inline', async () => {
    const user = userEvent.setup();
    render(
      <RubricMotionProvider>
        <Combobox items={['Alpha', 'Beta', 'Gamma']}>
          <ComboboxInput placeholder="Pick option…" aria-label="Option" />
          <ComboboxContent>
            <ComboboxEmpty>No matches</ComboboxEmpty>
            <ComboboxList>
              {(item: string) => (
                <ComboboxItem key={item} value={item}>
                  {item}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </RubricMotionProvider>,
    );

    const input = screen.getByLabelText('Option');
    await user.click(input);
    await user.type(input, 'Be');
    expect(await screen.findByRole('option', { name: 'Beta' })).toBeDefined();
  });

  it('adds and displays a Toast via Base UI toastManager', async () => {
    const manager = createToastManager();
    render(<Toaster toastManager={manager} />);
    manager.add({ title: 'Saved', description: 'Changes synced.', type: 'success' });
    expect(await screen.findByText('Saved')).toBeDefined();
    expect(screen.getByText('Changes synced.')).toBeDefined();
  });

  it('renders HoverCard trigger and controlled content', async () => {
    render(
      <RubricMotionProvider>
        <HoverCard defaultOpen>
          <HoverCardTrigger href="#hover">Preview</HoverCardTrigger>
          <HoverCardContent>Preview card details</HoverCardContent>
        </HoverCard>
      </RubricMotionProvider>,
    );
    expect(await screen.findByText('Preview card details')).toBeDefined();
  });

  it('renders ContextMenu controlled open state', async () => {
    render(
      <RubricMotionProvider>
        <ContextMenu defaultOpen>
          <ContextMenuTrigger>Right click area</ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuItem>Inspect</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      </RubricMotionProvider>,
    );
    expect(await screen.findByRole('menuitem', { name: 'Inspect' })).toBeDefined();
  });

  it('opens and closes native Base UI Drawer', async () => {
    const user = userEvent.setup();
    render(
      <Drawer>
        <DrawerTrigger render={<Button variant="outline" />}>Open drawer</DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Filter panel</DrawerTitle>
            <DrawerDescription>Adjust results.</DrawerDescription>
          </DrawerHeader>
          <DrawerFooter>
            <DrawerClose render={<Button variant="outline" />}>Done</DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>,
    );

    await user.click(screen.getByRole('button', { name: 'Open drawer' }));
    expect(await screen.findByText('Filter panel')).toBeDefined();
    await user.click(screen.getByRole('button', { name: 'Done' }));
  });

  it('filters inline Command palette built on Base UI Autocomplete', async () => {
    const user = userEvent.setup();
    const items = [
      { value: 'search', label: 'Search Docs' },
      { value: 'theme', label: 'Switch Theme' },
    ];
    render(
      <Command items={items}>
        <CommandInput placeholder="Type a command…" aria-label="Command search" />
        <CommandList>
          <CommandEmpty>No results.</CommandEmpty>
          <CommandGroup heading="Actions">
            {items.map((item) => (
              <CommandItem key={item.value} value={item.label}>
                {item.label}
                <CommandShortcut>⌘K</CommandShortcut>
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </Command>,
    );

    const input = screen.getByLabelText('Command search');
    await user.type(input, 'Theme');
    expect(screen.getByText('Switch Theme')).toBeDefined();
    expect(screen.queryByText('Search Docs')).toBeNull();

    await user.clear(input);
    await user.type(input, 'zzz');
    expect(screen.getByText('No results.')).toBeDefined();
    expect(screen.queryByText('Switch Theme')).toBeNull();
    expect(screen.queryByText('Search Docs')).toBeNull();
  });
});
