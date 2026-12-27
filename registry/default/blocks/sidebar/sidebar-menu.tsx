'use client';

import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps, ReactElement } from 'react';
import { useSidebar } from '@/components/rubric/sidebar/sidebar-context';
import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

const sidebarMenuButtonVariants = cva(
  [
    'peer/menu-button flex w-full cursor-pointer items-center gap-2 overflow-hidden rounded-md p-2 text-left text-sm outline-none',
    'transition-[color,background-color,width,height,padding] duration-[var(--duration-fast)] ease-[var(--ease-out)]',
    'hover:bg-accent hover:text-accent-foreground',
    'focus-visible:ring-2 focus-visible:ring-ring/45',
    'disabled:cursor-not-allowed disabled:opacity-50',
    'data-[active=true]:bg-accent data-[active=true]:font-medium data-[active=true]:text-accent-foreground',
    'group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0',
    '[&>span:last-child]:truncate group-data-[collapsible=icon]:[&>span:last-child]:hidden',
    '[&>svg]:size-4 [&>svg]:shrink-0',
  ],
  {
    variants: {
      variant: {
        default: '',
        outline: 'border border-border bg-background hover:border-foreground/20',
      },
      size: {
        default: 'h-8 text-sm',
        sm: 'h-7 text-xs',
        lg: 'h-10 text-sm',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

export function SidebarMenu({ className, ...props }: ComponentProps<'ul'>): ReactElement {
  return (
    <ul
      data-slot="sidebar-menu"
      className={cn('flex w-full min-w-0 flex-col gap-0.5', className)}
      {...props}
    />
  );
}

export function SidebarMenuItem({ className, ...props }: ComponentProps<'li'>): ReactElement {
  return (
    <li
      data-slot="sidebar-menu-item"
      className={cn('group/menu-item relative', className)}
      {...props}
    />
  );
}

type SidebarMenuButtonProps = useRender.ComponentProps<'button'> &
  VariantProps<typeof sidebarMenuButtonVariants> & {
    readonly isActive?: boolean;
    readonly tooltip?: string;
  };

export function SidebarMenuButton({
  className,
  isActive = false,
  variant = 'default',
  size = 'default',
  tooltip,
  render,
  ...props
}: SidebarMenuButtonProps): ReactElement {
  const { isMobile, state } = useSidebar();
  const buttonElement = useRender({
    defaultTagName: 'button',
    render,
    props: mergeProps<'button'>(
      {
        type: render === undefined ? 'button' : undefined,
        className: cn(sidebarMenuButtonVariants({ variant, size }), className),
      },
      props,
    ),
    state: {
      slot: 'sidebar-menu-button',
      active: isActive,
      size,
    },
  });

  if (tooltip === undefined || state !== 'collapsed' || isMobile) {
    return buttonElement;
  }

  return (
    <Tooltip>
      <TooltipTrigger render={buttonElement} />
      <TooltipContent side="right" align="center">
        {tooltip}
      </TooltipContent>
    </Tooltip>
  );
}

export function SidebarMenuAction({ className, ...props }: ComponentProps<'button'>): ReactElement {
  return (
    <button
      type="button"
      data-slot="sidebar-menu-action"
      className={cn(
        'absolute top-1.5 right-1 flex size-5 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/45 group-data-[collapsible=icon]:hidden [&>svg]:size-3.5',
        className,
      )}
      {...props}
    />
  );
}

export function SidebarMenuBadge({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="sidebar-menu-badge"
      className={cn(
        'pointer-events-none absolute top-1.5 right-2 flex h-5 min-w-5 items-center justify-center rounded-md px-1 font-mono text-[11px] font-medium text-muted-foreground rubric-numeric select-none group-data-[collapsible=icon]:hidden',
        className,
      )}
      {...props}
    />
  );
}

export function SidebarMenuSkeleton({
  className,
  showIcon = false,
  ...props
}: ComponentProps<'div'> & { readonly showIcon?: boolean }): ReactElement {
  return (
    <div
      data-slot="sidebar-menu-skeleton"
      className={cn('flex h-8 items-center gap-2 rounded-md px-2', className)}
      {...props}
    >
      {showIcon ? <Skeleton className="size-4 rounded-md" /> : null}
      <Skeleton className="h-4 flex-1" />
    </div>
  );
}
