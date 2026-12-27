'use client';

import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import type { ComponentProps, ReactElement } from 'react';
import { cn } from '@/lib/utils';

export function SidebarGroupAction({
  className,
  ...props
}: ComponentProps<'button'>): ReactElement {
  return (
    <button
      type="button"
      data-slot="sidebar-group-action"
      className={cn(
        'absolute top-2 right-2 flex size-5 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/45 group-data-[collapsible=icon]:hidden [&>svg]:size-3.5',
        className,
      )}
      {...props}
    />
  );
}

export function SidebarMenuSub({ className, ...props }: ComponentProps<'ul'>): ReactElement {
  return (
    <ul
      data-slot="sidebar-menu-sub"
      className={cn(
        'mx-3.5 flex min-w-0 flex-col gap-0.5 border-l border-border px-2.5 py-0.5 group-data-[collapsible=icon]:hidden',
        className,
      )}
      {...props}
    />
  );
}

export function SidebarMenuSubItem({ className, ...props }: ComponentProps<'li'>): ReactElement {
  return <li data-slot="sidebar-menu-sub-item" className={cn('relative', className)} {...props} />;
}

export type SidebarMenuSubButtonProps = useRender.ComponentProps<'a'> & {
  readonly isActive?: boolean;
};

export function SidebarMenuSubButton({
  className,
  isActive = false,
  render,
  ...props
}: SidebarMenuSubButtonProps): ReactElement {
  return useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>(
      {
        className: cn(
          'flex h-7 min-w-0 items-center gap-2 overflow-hidden rounded-md px-2 text-xs text-muted-foreground outline-none',
          'transition-[color,background-color] duration-[var(--duration-fast)] ease-[var(--ease-out)]',
          'hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring/45',
          'data-[active=true]:bg-accent data-[active=true]:font-medium data-[active=true]:text-foreground',
          className,
        ),
      },
      props,
    ),
    state: {
      slot: 'sidebar-menu-sub-button',
      active: isActive,
    },
  });
}
