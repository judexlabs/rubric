'use client';

import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { ChevronLeftIcon, ChevronRightIcon, MoreHorizontalIcon } from 'lucide-react';
import type { ComponentProps, ReactElement } from 'react';
import { buttonVariants, type ButtonProps } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function Pagination({ className, ...props }: ComponentProps<'nav'>): ReactElement {
  return (
    <nav
      role="navigation"
      aria-label="Pagination"
      data-slot="pagination"
      className={cn('mx-auto flex w-full justify-center', className)}
      {...props}
    />
  );
}

export function PaginationContent({ className, ...props }: ComponentProps<'ul'>): ReactElement {
  return (
    <ul
      data-slot="pagination-content"
      className={cn('flex flex-wrap items-center gap-1', className)}
      {...props}
    />
  );
}

export function PaginationItem({ ...props }: ComponentProps<'li'>): ReactElement {
  return <li data-slot="pagination-item" {...props} />;
}

export type PaginationLinkProps = useRender.ComponentProps<'a'> & {
  readonly isActive?: boolean;
  readonly size?: ButtonProps['size'];
};

export function PaginationLink({
  className,
  isActive = false,
  size = 'icon-sm',
  render,
  ...props
}: PaginationLinkProps): ReactElement {
  return useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>(
      {
        'aria-current': isActive ? 'page' : undefined,
        className: cn(
          buttonVariants({
            variant: isActive ? 'outline' : 'ghost',
            size,
          }),
          'rubric-numeric',
          className,
        ),
      },
      props,
    ),
    state: {
      slot: 'pagination-link',
      active: isActive,
    },
  });
}

export function PaginationPrevious({
  className,
  text = 'Previous',
  ...props
}: PaginationLinkProps & { readonly text?: string }): ReactElement {
  return (
    <PaginationLink
      aria-label="Go to previous page"
      size="sm"
      className={cn('gap-1 pl-2', className)}
      {...props}
    >
      <ChevronLeftIcon className="size-3.5" aria-hidden="true" />
      <span className="hidden sm:inline">{text}</span>
    </PaginationLink>
  );
}

export function PaginationNext({
  className,
  text = 'Next',
  ...props
}: PaginationLinkProps & { readonly text?: string }): ReactElement {
  return (
    <PaginationLink
      aria-label="Go to next page"
      size="sm"
      className={cn('gap-1 pr-2', className)}
      {...props}
    >
      <span className="hidden sm:inline">{text}</span>
      <ChevronRightIcon className="size-3.5" aria-hidden="true" />
    </PaginationLink>
  );
}

export function PaginationEllipsis({ className, ...props }: ComponentProps<'span'>): ReactElement {
  return (
    <span
      aria-hidden="true"
      data-slot="pagination-ellipsis"
      className={cn('flex size-[var(--control-h-sm)] items-center justify-center', className)}
      {...props}
    >
      <MoreHorizontalIcon className="size-4 text-muted-foreground" aria-hidden="true" />
      <span className="sr-only">More pages</span>
    </span>
  );
}
