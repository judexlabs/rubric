'use client';

import {
  useCallback,
  type ComponentProps,
  type ReactElement,
  type Ref,
  type RefCallback,
} from 'react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
  type PopoverContentProps,
} from '@/components/ui/popover';
import { HoverGlideSurface, useHoverGlide } from '@/lib/motion-primitives/hover-glide';
import { cn } from '@/lib/utils';

type ClassNameProp<State> = string | ((state: State) => string | undefined) | undefined;

function mergeClassName<State>(
  base: string,
  className: ClassNameProp<State>,
): string | ((state: State) => string | undefined) {
  return typeof className === 'function'
    ? (state) => cn(base, className(state))
    : cn(base, className);
}

function assignRef<T>(target: Ref<T> | undefined, value: T | null): (() => void) | void {
  if (typeof target === 'function') {
    return target(value);
  }
  if (target !== undefined && target !== null) {
    target.current = value;
  }
  return undefined;
}

const CITATION_TRIGGER_CLASS = [
  'inline-flex h-4 min-w-4 cursor-pointer items-center justify-center rounded-sm border border-border bg-muted px-1 font-mono text-[0.6875rem] leading-none text-foreground rubric-numeric',
  'transition-[color,background-color,border-color] duration-[var(--duration-fast)] ease-[var(--ease-out)]',
  'hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/45',
].join(' ');

const SOURCE_STACK_TRIGGER_CLASS = [
  'inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-muted/60 px-2.5 text-xs font-medium text-muted-foreground',
  'transition-[color,background-color,border-color] duration-[var(--duration-fast)] ease-[var(--ease-out)]',
  'hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/45',
].join(' ');

const SOURCE_STACK_ITEM_CLASS = [
  'relative z-10 flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm text-popover-foreground outline-none',
  'hover:bg-accent/50 group-data-[hover-glide=true]/glide:hover:bg-transparent',
  'focus-visible:bg-accent group-data-[hover-glide=true]/glide:focus-visible:bg-transparent',
  'focus-visible:ring-2 focus-visible:ring-ring/45',
].join(' ');

export type CitationProps = ComponentProps<typeof Popover>;

export function Citation(props: CitationProps): ReactElement {
  return <Popover {...props} />;
}

export type CitationTriggerProps = ComponentProps<typeof PopoverTrigger>;

export function CitationTrigger({
  className,
  type = 'button',
  openOnHover = true,
  delay = 180,
  closeDelay = 120,
  ...props
}: CitationTriggerProps): ReactElement {
  return (
    <PopoverTrigger
      data-slot="citation-trigger"
      type={type}
      openOnHover={openOnHover}
      delay={delay}
      closeDelay={closeDelay}
      className={mergeClassName(CITATION_TRIGGER_CLASS, className)}
      {...props}
    />
  );
}

export type CitationContentProps = PopoverContentProps;

export function CitationContent({ className, ...props }: CitationContentProps): ReactElement {
  return (
    <PopoverContent
      data-slot="citation-content"
      className={mergeClassName(
        'w-80 max-w-[min(20rem,var(--available-width))] gap-2 p-3',
        className,
      )}
      {...props}
    />
  );
}

export function CitationHeader({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="citation-header"
      className={cn('flex items-center gap-2 text-xs text-muted-foreground', className)}
      {...props}
    />
  );
}

export function CitationTitle({ className, ...props }: ComponentProps<'p'>): ReactElement {
  return (
    <p
      data-slot="citation-title"
      className={cn('text-sm leading-snug font-medium text-foreground', className)}
      {...props}
    />
  );
}

export function CitationQuote({ className, ...props }: ComponentProps<'blockquote'>): ReactElement {
  return (
    <blockquote
      data-slot="citation-quote"
      className={cn(
        'border-l-2 border-border pl-2.5 text-xs leading-relaxed text-muted-foreground [&_mark]:rounded-xs [&_mark]:bg-accent [&_mark]:px-0.5 [&_mark]:text-foreground',
        className,
      )}
      {...props}
    />
  );
}

export function CitationFooter({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="citation-footer"
      className={cn(
        'flex items-center justify-between gap-2 text-xs text-muted-foreground',
        className,
      )}
      {...props}
    />
  );
}

export type SourceStackProps = ComponentProps<typeof Popover>;

export function SourceStack(props: SourceStackProps): ReactElement {
  return <Popover {...props} />;
}

export type SourceStackTriggerProps = ComponentProps<typeof PopoverTrigger>;

export function SourceStackTrigger({
  className,
  type = 'button',
  ...props
}: SourceStackTriggerProps): ReactElement {
  return (
    <PopoverTrigger
      data-slot="source-stack-trigger"
      type={type}
      className={mergeClassName(SOURCE_STACK_TRIGGER_CLASS, className)}
      {...props}
    />
  );
}

export type SourceStackContentProps = PopoverContentProps;

export function SourceStackContent({
  ref: externalRef,
  className,
  children,
  ...props
}: SourceStackContentProps): ReactElement {
  const {
    ref: glideRef,
    containerProps,
    surfaceProps,
  } = useHoverGlide({ itemSelector: '[data-slot="source-stack-item"]' });

  const mergedRef = useCallback<RefCallback<HTMLDivElement>>(
    (node) => {
      const cleanupInternal = glideRef(node);
      const cleanupExternal = assignRef(externalRef, node);
      return () => {
        if (typeof cleanupExternal === 'function') {
          cleanupExternal();
        } else {
          assignRef(externalRef, null);
        }
        if (typeof cleanupInternal === 'function') {
          cleanupInternal();
        } else {
          glideRef(null);
        }
      };
    },
    [externalRef, glideRef],
  );

  return (
    <PopoverContent
      ref={mergedRef}
      data-slot="source-stack-content"
      {...containerProps}
      className={mergeClassName(
        'group/glide relative isolate w-80 max-w-[min(20rem,var(--available-width))] gap-0.5 p-1',
        className,
      )}
      {...props}
    >
      <HoverGlideSurface {...surfaceProps} />
      {children}
    </PopoverContent>
  );
}

type SourceStackItemAnchorProps = Omit<ComponentProps<'a'>, 'href'> & {
  readonly href: string;
};

type SourceStackItemButtonProps = ComponentProps<'button'> & {
  readonly href?: undefined;
};

export type SourceStackItemProps = SourceStackItemAnchorProps | SourceStackItemButtonProps;

export function SourceStackItem(props: SourceStackItemProps): ReactElement {
  if (props.href !== undefined) {
    const { className, ...anchorProps } = props;
    return (
      <a
        data-slot="source-stack-item"
        className={cn(SOURCE_STACK_ITEM_CLASS, className)}
        {...anchorProps}
      />
    );
  }

  const { className, href: _href, type = 'button', ...buttonProps } = props;
  return (
    <button
      data-slot="source-stack-item"
      type={type}
      className={cn(SOURCE_STACK_ITEM_CLASS, className)}
      {...buttonProps}
    />
  );
}
