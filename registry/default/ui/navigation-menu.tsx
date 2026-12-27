'use client';

import { NavigationMenu as NavigationMenuPrimitive } from '@base-ui/react/navigation-menu';
import { cva } from 'class-variance-authority';
import { ChevronDownIcon } from 'lucide-react';
import type { ReactElement } from 'react';
import { cn } from '@/lib/utils';

export const navigationMenuTriggerStyle = cva([
  'group inline-flex h-[var(--control-h-md)] w-max cursor-pointer items-center justify-center gap-1 rounded-md bg-transparent px-3 text-sm font-medium whitespace-nowrap text-foreground outline-none select-none',
  'transition-[color,background-color] duration-[var(--duration-fast)] ease-[var(--ease-out)]',
  'hover:bg-accent hover:text-accent-foreground',
  'data-[popup-open]:bg-accent data-[popup-open]:text-accent-foreground',
  'focus-visible:ring-2 focus-visible:ring-ring/45',
  'disabled:cursor-not-allowed disabled:opacity-50',
]);

export function NavigationMenu({
  className,
  children,
  ...props
}: NavigationMenuPrimitive.Root.Props): ReactElement {
  const resolvedClassName: NavigationMenuPrimitive.Root.Props['className'] =
    typeof className === 'function'
      ? (state) =>
          cn('relative flex max-w-max flex-1 items-center justify-center', className(state))
      : cn('relative flex max-w-max flex-1 items-center justify-center', className);

  return (
    <NavigationMenuPrimitive.Root
      data-slot="navigation-menu"
      className={resolvedClassName}
      {...props}
    >
      {children}
      <NavigationMenuViewport />
    </NavigationMenuPrimitive.Root>
  );
}

export function NavigationMenuList({
  className,
  ...props
}: NavigationMenuPrimitive.List.Props): ReactElement {
  const resolvedClassName: NavigationMenuPrimitive.List.Props['className'] =
    typeof className === 'function'
      ? (state) => cn('flex flex-1 list-none items-center justify-center gap-1', className(state))
      : cn('flex flex-1 list-none items-center justify-center gap-1', className);

  return (
    <NavigationMenuPrimitive.List
      data-slot="navigation-menu-list"
      className={resolvedClassName}
      {...props}
    />
  );
}

export function NavigationMenuItem(props: NavigationMenuPrimitive.Item.Props): ReactElement {
  return <NavigationMenuPrimitive.Item data-slot="navigation-menu-item" {...props} />;
}

export function NavigationMenuTrigger({
  className,
  children,
  ...props
}: NavigationMenuPrimitive.Trigger.Props): ReactElement {
  const baseClass = navigationMenuTriggerStyle();
  const resolvedClassName: NavigationMenuPrimitive.Trigger.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(baseClass, className(state))
      : cn(baseClass, className);

  return (
    <NavigationMenuPrimitive.Trigger
      data-slot="navigation-menu-trigger"
      className={resolvedClassName}
      {...props}
    >
      {children}
      <NavigationMenuPrimitive.Icon className="transition-[transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] data-[popup-open]:rotate-180">
        <ChevronDownIcon className="size-3.5" aria-hidden="true" />
      </NavigationMenuPrimitive.Icon>
    </NavigationMenuPrimitive.Trigger>
  );
}

export function NavigationMenuContent({
  className,
  ...props
}: NavigationMenuPrimitive.Content.Props): ReactElement {
  const baseClass = [
    'w-full p-2 sm:w-auto',
    'transition-[opacity,transform] duration-[var(--duration-normal)] ease-[var(--ease-out)]',
    'data-[starting-style]:opacity-0 data-[ending-style]:opacity-0',
    'data-[starting-style]:data-[activation-direction=left]:-translate-x-2',
    'data-[starting-style]:data-[activation-direction=right]:translate-x-2',
  ].join(' ');
  const resolvedClassName: NavigationMenuPrimitive.Content.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(baseClass, className(state))
      : cn(baseClass, className);

  return (
    <NavigationMenuPrimitive.Content
      data-slot="navigation-menu-content"
      className={resolvedClassName}
      {...props}
    />
  );
}

export function NavigationMenuLink({
  className,
  ...props
}: NavigationMenuPrimitive.Link.Props): ReactElement {
  const baseClass = [
    'flex flex-col gap-1 rounded-md p-2 text-sm text-foreground no-underline outline-none',
    'transition-[color,background-color] duration-[var(--duration-fast)] ease-[var(--ease-out)]',
    'hover:bg-accent hover:text-accent-foreground',
    'data-[active]:bg-accent/60',
    'focus-visible:ring-2 focus-visible:ring-ring/45',
  ].join(' ');
  const resolvedClassName: NavigationMenuPrimitive.Link.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(baseClass, className(state))
      : cn(baseClass, className);

  return (
    <NavigationMenuPrimitive.Link
      data-slot="navigation-menu-link"
      className={resolvedClassName}
      {...props}
    />
  );
}

export function NavigationMenuViewport({
  className,
  ...props
}: NavigationMenuPrimitive.Viewport.Props): ReactElement {
  const popupClass = [
    'relative h-[var(--popup-height)] w-[var(--popup-width)] max-w-[var(--available-width)] max-h-[var(--available-height)] overflow-hidden rounded-lg border border-border bg-popover text-popover-foreground shadow-md',
    'origin-[var(--transform-origin)]',
    'transition-[width,height,transform,opacity] duration-[var(--duration-normal)] ease-[var(--ease-out)]',
    'data-[starting-style]:scale-95 data-[starting-style]:opacity-0',
    'data-[ending-style]:scale-95 data-[ending-style]:opacity-0',
  ].join(' ');
  const resolvedClassName: NavigationMenuPrimitive.Viewport.Props['className'] =
    typeof className === 'function'
      ? (state) => cn('relative h-full w-full overflow-hidden', className(state))
      : cn('relative h-full w-full overflow-hidden', className);

  return (
    <NavigationMenuPrimitive.Portal>
      <NavigationMenuPrimitive.Positioner
        sideOffset={8}
        collisionPadding={8}
        className="z-50 outline-none"
      >
        <NavigationMenuPrimitive.Popup data-slot="navigation-menu-popup" className={popupClass}>
          <NavigationMenuPrimitive.Viewport
            data-slot="navigation-menu-viewport"
            className={resolvedClassName}
            {...props}
          />
        </NavigationMenuPrimitive.Popup>
      </NavigationMenuPrimitive.Positioner>
    </NavigationMenuPrimitive.Portal>
  );
}
