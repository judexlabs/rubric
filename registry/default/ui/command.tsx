'use client';

import { Autocomplete as AutocompletePrimitive } from '@base-ui/react/autocomplete';
import { SearchIcon } from 'lucide-react';
import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
  type Ref,
  type RefCallback,
} from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { HoverGlideSurface, useHoverGlide } from '@/lib/motion-primitives/hover-glide';
import { cn } from '@/lib/utils';

interface CommandFilterContextValue {
  readonly query: string;
  readonly matches: (item: string, query: string) => boolean;
}

const CommandFilterContext = createContext<CommandFilterContextValue | null>(null);

function extractSearchText(value: unknown): string | null {
  if (typeof value === 'string') {
    return value;
  }
  if (typeof value === 'object' && value !== null && 'label' in value) {
    const label = (value as { readonly label?: unknown }).label;
    return typeof label === 'string' ? label : null;
  }
  return null;
}

export const CommandCollection = AutocompletePrimitive.Collection;

export type CommandProps<ItemValue = unknown> = Omit<
  AutocompletePrimitive.Root.Props<ItemValue>,
  'inline' | 'open' | 'items'
> & {
  readonly items?: readonly ItemValue[];
  readonly className?: string;
};

export function Command<ItemValue = unknown>({
  className,
  children,
  autoHighlight = true,
  items,
  value,
  defaultValue = '',
  onValueChange,
  ...props
}: CommandProps<ItemValue>): ReactElement {
  const filter = AutocompletePrimitive.useFilter({ sensitivity: 'base' });
  const [internalQuery, setInternalQuery] = useState(
    typeof defaultValue === 'string' ? defaultValue : '',
  );
  const rawQuery = value !== undefined ? value : internalQuery;
  const query =
    typeof rawQuery === 'string' ? rawQuery : typeof rawQuery === 'number' ? String(rawQuery) : '';

  const filterContextValue = useMemo<CommandFilterContextValue>(
    () => ({
      query,
      matches: (item, currentQuery) => filter.contains(item, currentQuery),
    }),
    [filter, query],
  );

  return (
    <div
      data-slot="command"
      className={cn(
        'flex w-full flex-col overflow-hidden rounded-lg border border-border bg-popover text-popover-foreground',
        className,
      )}
    >
      <CommandFilterContext.Provider value={filterContextValue}>
        <AutocompletePrimitive.Root
          inline
          open
          autoHighlight={autoHighlight}
          items={items}
          value={query}
          onValueChange={(nextValue, eventDetails) => {
            if (value === undefined) {
              setInternalQuery(nextValue);
            }
            onValueChange?.(nextValue, eventDetails);
          }}
          {...props}
        >
          {children}
        </AutocompletePrimitive.Root>
      </CommandFilterContext.Provider>
    </div>
  );
}

export type CommandDialogProps<ItemValue = unknown> = ComponentProps<typeof Dialog> & {
  readonly title?: string;
  readonly description?: string;
  readonly children: ReactNode;
  readonly contentClassName?: string;
  readonly items?: readonly ItemValue[];
};

export function CommandDialog<ItemValue = unknown>({
  title = 'Command Palette',
  description = 'Search for a command to run.',
  children,
  contentClassName,
  items,
  ...props
}: CommandDialogProps<ItemValue>): ReactElement {
  return (
    <Dialog {...props}>
      <DialogContent
        showCloseButton={false}
        className={cn('overflow-hidden p-0 sm:max-w-lg', contentClassName)}
      >
        <DialogHeader className="sr-only">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <Command items={items} className="rounded-none border-0">
          {children}
        </Command>
      </DialogContent>
    </Dialog>
  );
}

export function CommandInput({
  className,
  ...props
}: AutocompletePrimitive.Input.Props): ReactElement {
  const baseClass =
    'flex h-10 w-full bg-transparent py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50';
  const resolvedClassName: AutocompletePrimitive.Input.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(baseClass, className(state))
      : cn(baseClass, className);

  return (
    <div
      data-slot="command-input-wrapper"
      className="flex items-center gap-2 border-b border-border px-3"
    >
      <SearchIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      <AutocompletePrimitive.Input
        data-slot="command-input"
        className={resolvedClassName}
        {...props}
      />
    </div>
  );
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

function detachRef<T>(target: Ref<T> | undefined, cleanup: (() => void) | void): void {
  if (typeof cleanup === 'function') {
    cleanup();
  } else {
    assignRef(target, null);
  }
}

export function CommandList({
  className,
  ...props
}: AutocompletePrimitive.List.Props): ReactElement {
  const {
    ref: glideRef,
    containerProps: glideContainerProps,
    surfaceProps: glideSurfaceProps,
  } = useHoverGlide();
  const nodeRef = useRef<HTMLDivElement | null>(null);
  const externalListRef = useRef<Ref<HTMLDivElement> | undefined>(undefined);
  const attachedExternalRef = useRef<Ref<HTMLDivElement> | undefined>(undefined);
  const externalCleanupRef = useRef<(() => void) | void>(undefined);

  useLayoutEffect(() => {
    const node = nodeRef.current;
    if (node === null || attachedExternalRef.current === externalListRef.current) {
      return;
    }
    const prevRef = attachedExternalRef.current;
    const prevCleanup = externalCleanupRef.current;
    const nextRef = externalListRef.current;
    attachedExternalRef.current = nextRef;
    externalCleanupRef.current = undefined;
    detachRef(prevRef, prevCleanup);
    externalCleanupRef.current = assignRef(nextRef, node);
  });

  const mergedListRef = useCallback<RefCallback<HTMLDivElement>>(
    (node) => {
      const cleanupGlide = assignRef(glideRef, node);
      nodeRef.current = node;
      const targetRef = externalListRef.current;
      attachedExternalRef.current = targetRef;
      externalCleanupRef.current = assignRef(targetRef, node);
      return () => {
        nodeRef.current = null;
        const prevRef = attachedExternalRef.current;
        const prevCleanup = externalCleanupRef.current;
        attachedExternalRef.current = undefined;
        externalCleanupRef.current = undefined;
        detachRef(prevRef, prevCleanup);
        detachRef(glideRef, cleanupGlide);
      };
    },
    [glideRef],
  );
  const resolvedClassName: AutocompletePrimitive.List.Props['className'] =
    typeof className === 'function'
      ? (state) =>
          cn(
            'group/glide relative isolate max-h-72 overflow-x-hidden overflow-y-auto p-1',
            className(state),
          )
      : cn(
          'group/glide relative isolate max-h-72 overflow-x-hidden overflow-y-auto p-1',
          className,
        );

  return (
    <AutocompletePrimitive.List
      data-slot="command-list"
      className={resolvedClassName}
      render={(listProps) => {
        const {
          ref: listRef,
          children: listChildren,
          ...rest
        } = listProps as HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> };
        externalListRef.current = listRef;
        return (
          <div ref={mergedListRef} {...rest} {...glideContainerProps}>
            <HoverGlideSurface {...glideSurfaceProps} />
            {listChildren}
          </div>
        );
      }}
      {...props}
    />
  );
}

export function CommandEmpty({
  className,
  ...props
}: AutocompletePrimitive.Empty.Props): ReactElement {
  const resolvedClassName: AutocompletePrimitive.Empty.Props['className'] =
    typeof className === 'function'
      ? (state) =>
          cn('py-6 text-center text-sm text-muted-foreground empty:hidden', className(state))
      : cn('py-6 text-center text-sm text-muted-foreground empty:hidden', className);

  return (
    <AutocompletePrimitive.Empty
      data-slot="command-empty"
      className={resolvedClassName}
      {...props}
    />
  );
}

export function CommandGroup({
  className,
  heading,
  children,
  ...props
}: AutocompletePrimitive.Group.Props & { readonly heading?: ReactNode }): ReactElement {
  const baseClass = 'flex flex-col gap-0.5 py-1 [&:not(:has([data-slot=command-item]))]:hidden';
  const resolvedClassName: AutocompletePrimitive.Group.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(baseClass, className(state))
      : cn(baseClass, className);

  return (
    <AutocompletePrimitive.Group data-slot="command-group" className={resolvedClassName} {...props}>
      {heading !== undefined ? (
        <AutocompletePrimitive.GroupLabel className="px-2 py-1 text-xs font-medium text-muted-foreground">
          {heading}
        </AutocompletePrimitive.GroupLabel>
      ) : null}
      {children}
    </AutocompletePrimitive.Group>
  );
}

export function CommandItem({
  className,
  value,
  ...props
}: AutocompletePrimitive.Item.Props): ReactElement | null {
  const filterCtx = useContext(CommandFilterContext);
  if (filterCtx !== null) {
    const trimmed = filterCtx.query.trim();
    const searchable = extractSearchText(value);
    if (trimmed.length > 0 && searchable !== null && !filterCtx.matches(searchable, trimmed)) {
      return null;
    }
  }

  const baseClass = [
    'relative z-10 flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none select-none',
    'data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground',
    'group-data-[hover-glide=true]/glide:data-[highlighted]:bg-transparent',
    'data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50',
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ].join(' ');
  const resolvedClassName: AutocompletePrimitive.Item.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(baseClass, className(state))
      : cn(baseClass, className);

  return (
    <AutocompletePrimitive.Item
      data-slot="command-item"
      value={value}
      className={resolvedClassName}
      {...props}
    />
  );
}

export function CommandSeparator({
  className,
  ...props
}: AutocompletePrimitive.Separator.Props): ReactElement {
  const resolvedClassName: AutocompletePrimitive.Separator.Props['className'] =
    typeof className === 'function'
      ? (state) => cn('-mx-1 my-1 h-px bg-border', className(state))
      : cn('-mx-1 my-1 h-px bg-border', className);

  return (
    <AutocompletePrimitive.Separator
      data-slot="command-separator"
      className={resolvedClassName}
      {...props}
    />
  );
}

export function CommandShortcut({ className, ...props }: ComponentProps<'span'>): ReactElement {
  return (
    <span
      data-slot="command-shortcut"
      className={cn('ml-auto font-mono text-xs tracking-wider text-muted-foreground', className)}
      {...props}
    />
  );
}
