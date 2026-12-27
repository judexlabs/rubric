'use client';

import { Drawer as DrawerPrimitive } from '@base-ui/react/drawer';
import type { ComponentProps, ReactElement } from 'react';
import { cn } from '@/lib/utils';

export function Drawer<Payload = unknown>(
  props: DrawerPrimitive.Root.Props<Payload>,
): ReactElement {
  return <DrawerPrimitive.Root {...props} />;
}

export function DrawerTrigger(props: DrawerPrimitive.Trigger.Props): ReactElement {
  return <DrawerPrimitive.Trigger data-slot="drawer-trigger" {...props} />;
}

export function DrawerPortal(props: DrawerPrimitive.Portal.Props): ReactElement {
  return <DrawerPrimitive.Portal data-slot="drawer-portal" {...props} />;
}

export function DrawerClose(props: DrawerPrimitive.Close.Props): ReactElement {
  return <DrawerPrimitive.Close data-slot="drawer-close" {...props} />;
}

const DRAWER_OVERLAY_CLASS = [
  'fixed inset-0 z-50 bg-[oklch(0_0_0_/_45%)] dark:bg-[oklch(0_0_0_/_65%)] supports-backdrop-filter:backdrop-blur-xs',
  'transition-[opacity] duration-[var(--duration-normal)] ease-[var(--ease-out)]',
  'data-[starting-style]:opacity-0 data-[ending-style]:opacity-0',
].join(' ');

export function DrawerOverlay({
  className,
  ...props
}: DrawerPrimitive.Backdrop.Props): ReactElement {
  const resolvedClassName: DrawerPrimitive.Backdrop.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(DRAWER_OVERLAY_CLASS, className(state))
      : cn(DRAWER_OVERLAY_CLASS, className);

  return (
    <DrawerPrimitive.Backdrop data-slot="drawer-overlay" className={resolvedClassName} {...props} />
  );
}

const DRAWER_POPUP_CLASS = [
  'group/drawer-content fixed inset-x-0 bottom-0 z-50 flex max-h-[85dvh] w-full flex-col gap-4 rounded-t-xl border-t border-border bg-background p-5 text-sm text-foreground shadow-lg outline-none',
  'transform-[translate3d(var(--drawer-swipe-movement-x,0px),calc(var(--drawer-snap-point-offset,0px)+var(--drawer-swipe-movement-y,0px)),0)]',
  'transition-[transform,opacity] duration-[var(--duration-normal)] ease-[var(--ease-out)]',
  'data-[swiping]:duration-0',
  'data-[starting-style]:translate-y-full data-[starting-style]:opacity-0',
  'data-[ending-style]:translate-y-full data-[ending-style]:opacity-0',
  'data-[swipe-direction=up]:inset-x-0 data-[swipe-direction=up]:top-0 data-[swipe-direction=up]:bottom-auto data-[swipe-direction=up]:rounded-t-none data-[swipe-direction=up]:rounded-b-xl data-[swipe-direction=up]:border-t-0 data-[swipe-direction=up]:border-b',
  'data-[swipe-direction=right]:inset-y-0 data-[swipe-direction=right]:right-0 data-[swipe-direction=right]:left-auto data-[swipe-direction=right]:max-h-dvh data-[swipe-direction=right]:w-[min(86%,24rem)] data-[swipe-direction=right]:rounded-t-none data-[swipe-direction=right]:rounded-l-xl data-[swipe-direction=right]:border-t-0 data-[swipe-direction=right]:border-l',
  'data-[swipe-direction=left]:inset-y-0 data-[swipe-direction=left]:right-auto data-[swipe-direction=left]:left-0 data-[swipe-direction=left]:max-h-dvh data-[swipe-direction=left]:w-[min(86%,24rem)] data-[swipe-direction=left]:rounded-t-none data-[swipe-direction=left]:rounded-r-xl data-[swipe-direction=left]:border-t-0 data-[swipe-direction=left]:border-r',
].join(' ');

export function DrawerHandle({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="drawer-handle"
      aria-hidden="true"
      className={cn('mx-auto h-1.5 w-10 shrink-0 rounded-full bg-muted', className)}
      {...props}
    />
  );
}

export function DrawerContent({
  className,
  children,
  ...props
}: DrawerPrimitive.Popup.Props): ReactElement {
  const resolvedClassName: DrawerPrimitive.Popup.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(DRAWER_POPUP_CLASS, className(state))
      : cn(DRAWER_POPUP_CLASS, className);

  return (
    <DrawerPortal>
      <DrawerOverlay />
      <DrawerPrimitive.Viewport
        data-slot="drawer-viewport"
        className="fixed inset-0 z-50 flex items-end justify-center"
      >
        <DrawerPrimitive.Popup data-slot="drawer-content" className={resolvedClassName} {...props}>
          <DrawerHandle />
          <DrawerPrimitive.Content className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto">
            {children}
          </DrawerPrimitive.Content>
        </DrawerPrimitive.Popup>
      </DrawerPrimitive.Viewport>
    </DrawerPortal>
  );
}

export function DrawerHeader({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="drawer-header"
      className={cn('flex flex-col gap-1.5 text-start', className)}
      {...props}
    />
  );
}

export function DrawerFooter({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="drawer-footer"
      className={cn('mt-auto flex flex-col gap-2 pt-2', className)}
      {...props}
    />
  );
}

export function DrawerTitle({ className, ...props }: DrawerPrimitive.Title.Props): ReactElement {
  const resolvedClassName: DrawerPrimitive.Title.Props['className'] =
    typeof className === 'function'
      ? (state) => cn('text-base leading-none font-semibold tracking-tight', className(state))
      : cn('text-base leading-none font-semibold tracking-tight', className);

  return (
    <DrawerPrimitive.Title data-slot="drawer-title" className={resolvedClassName} {...props} />
  );
}

export function DrawerDescription({
  className,
  ...props
}: DrawerPrimitive.Description.Props): ReactElement {
  const resolvedClassName: DrawerPrimitive.Description.Props['className'] =
    typeof className === 'function'
      ? (state) => cn('text-sm text-muted-foreground', className(state))
      : cn('text-sm text-muted-foreground', className);

  return (
    <DrawerPrimitive.Description
      data-slot="drawer-description"
      className={resolvedClassName}
      {...props}
    />
  );
}
