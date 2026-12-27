'use client';

import { PanelLeftIcon } from 'lucide-react';
import type { ComponentProps, ReactElement } from 'react';
import { useSidebar } from '@/components/rubric/sidebar/sidebar-context';
import { Button, type ButtonProps } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';

type SidebarProps = ComponentProps<'div'> & {
  readonly side?: 'left' | 'right';
  readonly variant?: 'sidebar' | 'floating' | 'inset';
  readonly collapsible?: 'offcanvas' | 'icon' | 'none';
};

export function Sidebar({
  side = 'left',
  variant = 'sidebar',
  collapsible = 'offcanvas',
  className,
  children,
  ...props
}: SidebarProps): ReactElement {
  const { isMobile, state, openMobile, setOpenMobile } = useSidebar();

  if (collapsible === 'none') {
    return (
      <div
        data-slot="sidebar"
        className={cn(
          'flex h-full w-[var(--sidebar-width)] shrink-0 flex-col border-border bg-background text-foreground',
          side === 'left' ? 'border-r' : 'border-l',
          className,
        )}
        {...props}
      >
        {children}
      </div>
    );
  }

  if (isMobile) {
    return (
      <Sheet open={openMobile} onOpenChange={setOpenMobile}>
        <SheetContent
          side={side}
          data-slot="sidebar"
          data-mobile="true"
          style={{ ['--sidebar-width' as string]: '18rem' }}
          className="w-[18rem] max-w-[86%] gap-0 p-0 [&_[data-slot=sidebar-header]]:pr-11"
        >
          <SheetHeader className="sr-only">
            <SheetTitle>Sidebar</SheetTitle>
            <SheetDescription>Application navigation sidebar.</SheetDescription>
          </SheetHeader>
          <div className="flex h-full w-full flex-col">{children}</div>
        </SheetContent>
      </Sheet>
    );
  }

  const isCollapsed = state === 'collapsed';
  const desktopWidthClass =
    isCollapsed && collapsible === 'offcanvas'
      ? 'w-0 overflow-hidden border-transparent'
      : isCollapsed && collapsible === 'icon'
        ? 'w-[var(--sidebar-width-icon)]'
        : 'w-[var(--sidebar-width)]';

  return (
    <aside
      data-slot="sidebar"
      data-state={state}
      data-collapsible={isCollapsed ? collapsible : ''}
      data-variant={variant}
      data-side={side}
      className={cn(
        'group peer hidden shrink-0 flex-col bg-background text-foreground md:flex',
        'transition-[width,padding,margin,border-color] duration-[var(--duration-normal)] ease-[var(--ease-out)]',
        variant === 'floating' && 'm-2 rounded-xl border border-border shadow-sm',
        variant === 'sidebar' &&
          (side === 'left' ? 'border-r border-border' : 'border-l border-border'),
        variant === 'inset' && 'bg-muted/35',
        desktopWidthClass,
        className,
      )}
      {...props}
    >
      {children}
    </aside>
  );
}

export function SidebarTrigger({
  className,
  onClick,
  ...props
}: Omit<ButtonProps, 'size'>): ReactElement {
  const { toggleSidebar } = useSidebar();
  const resolvedClassName: ButtonProps['className'] =
    typeof className === 'function'
      ? (state) => cn('shrink-0', className(state))
      : cn('shrink-0', className);

  return (
    <Button
      type="button"
      data-slot="sidebar-trigger"
      variant="ghost"
      size="icon-sm"
      aria-label="Toggle sidebar"
      className={resolvedClassName}
      onClick={(event) => {
        onClick?.(event);
        toggleSidebar();
      }}
      {...props}
    >
      <PanelLeftIcon aria-hidden="true" />
      <span className="sr-only">Toggle Sidebar</span>
    </Button>
  );
}

export function SidebarRail({ className, ...props }: ComponentProps<'button'>): ReactElement {
  const { toggleSidebar } = useSidebar();
  return (
    <button
      type="button"
      data-slot="sidebar-rail"
      aria-label="Toggle Sidebar"
      tabIndex={-1}
      onClick={toggleSidebar}
      className={cn(
        'w-1 shrink-0 cursor-ew-resize bg-transparent transition-[background-color] duration-[var(--duration-fast)] ease-[var(--ease-out)] hover:bg-border',
        className,
      )}
      {...props}
    />
  );
}

export function SidebarInset({ className, ...props }: ComponentProps<'main'>): ReactElement {
  return (
    <main
      data-slot="sidebar-inset"
      className={cn('relative flex min-w-0 flex-1 flex-col bg-background', className)}
      {...props}
    />
  );
}

export function SidebarInput({ className, ...props }: ComponentProps<typeof Input>): ReactElement {
  const resolvedClassName: ComponentProps<typeof Input>['className'] =
    typeof className === 'function'
      ? (state) => cn('h-[var(--control-h-sm)] w-full bg-background', className(state))
      : cn('h-[var(--control-h-sm)] w-full bg-background', className);

  return <Input data-slot="sidebar-input" className={resolvedClassName} {...props} />;
}

export function SidebarSeparator({
  className,
  ...props
}: ComponentProps<typeof Separator>): ReactElement {
  const resolvedClassName: ComponentProps<typeof Separator>['className'] =
    typeof className === 'function'
      ? (state) => cn('mx-2 w-auto bg-border', className(state))
      : cn('mx-2 w-auto bg-border', className);

  return <Separator data-slot="sidebar-separator" className={resolvedClassName} {...props} />;
}
