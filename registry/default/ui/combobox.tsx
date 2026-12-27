'use client';

import { Combobox as ComboboxPrimitive } from '@base-ui/react/combobox';
import { CheckIcon, ChevronDownIcon, XIcon } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type HTMLAttributes,
  type ReactElement,
  type Ref,
  type RefCallback,
  type RefObject,
} from 'react';
import { InputGroup, InputGroupAddon, InputGroupButton } from '@/components/ui/input-group';
import {
  OverlayOpenProvider,
  RUBRIC_MOTION,
  useControllableOpen,
  useOverlayOpen,
  useRubricTransition,
} from '@/lib/motion';
import { HoverGlideSurface, useHoverGlide } from '@/lib/motion-primitives/hover-glide';
import { cn } from '@/lib/utils';

type FloatingSide = 'top' | 'bottom' | 'left' | 'right' | 'inline-start' | 'inline-end' | 'none';

const ComboboxActionsContext =
  createContext<RefObject<ComboboxPrimitive.Root.Actions | null> | null>(null);

const POPUP_CLASS = [
  'w-[var(--anchor-width)] min-w-44 max-w-[var(--available-width)] max-h-[var(--available-height)] overflow-x-hidden overflow-y-auto rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-md outline-none',
  'origin-[var(--transform-origin)] data-[closed]:pointer-events-none',
].join(' ');

const SIDE_OFFSETS: Record<FloatingSide, { readonly x?: number; readonly y?: number }> = {
  top: { y: 4 },
  bottom: { y: -4 },
  left: { x: 4 },
  'inline-start': { x: 4 },
  right: { x: -4 },
  'inline-end': { x: -4 },
  none: {},
};

function isPositionedStyle(style: CSSProperties | undefined): style is CSSProperties {
  return (
    style !== undefined &&
    !(style.top === '0px' && style.left === '0px' && style.transform === undefined)
  );
}

function getSideOffset(side: FloatingSide): { readonly x?: number; readonly y?: number } {
  return SIDE_OFFSETS[side];
}

function assignRef<T>(target: Ref<T> | undefined, value: T | null): (() => void) | void {
  if (typeof target === 'function') return target(value);
  if (target !== undefined && target !== null) target.current = value;
  return undefined;
}

function detachRef<T>(target: Ref<T> | undefined, cleanup: (() => void) | void): void {
  if (typeof cleanup === 'function') cleanup();
  else assignRef(target, null);
}

function mergeClassName<S>(
  base: string,
  className: string | ((state: S) => string | undefined) | undefined,
): string | ((state: S) => string | undefined) {
  return typeof className === 'function'
    ? (state) => cn(base, className(state))
    : cn(base, className);
}

function omitMotionConflicts(
  props: HTMLAttributes<HTMLDivElement>,
): Omit<
  HTMLAttributes<HTMLDivElement>,
  'onDrag' | 'onDragStart' | 'onDragEnd' | 'onAnimationStart'
> {
  const {
    onDrag: _onDrag,
    onDragStart: _onDragStart,
    onDragEnd: _onDragEnd,
    onAnimationStart: _onAnimationStart,
    ...rest
  } = props;
  return rest;
}

export function Combobox<Value, Multiple extends boolean | undefined = false>({
  open,
  defaultOpen,
  onOpenChange,
  actionsRef,
  ...props
}: ComboboxPrimitive.Root.Props<Value, Multiple>): ReactElement {
  const internalActionsRef = useRef<ComboboxPrimitive.Root.Actions | null>(null);
  const [currentOpen, setCurrentOpen] = useControllableOpen({ open, defaultOpen });

  useLayoutEffect(() => {
    if (actionsRef === undefined) {
      return;
    }
    actionsRef.current = internalActionsRef.current;
    return () => {
      actionsRef.current = null;
    };
  }, [actionsRef]);

  const handleOpenChange = useCallback<
    NonNullable<ComboboxPrimitive.Root.Props<Value, Multiple>['onOpenChange']>
  >(
    (nextOpen, eventDetails) => {
      onOpenChange?.(nextOpen, eventDetails);
      if (!eventDetails.isCanceled) {
        if (!nextOpen) {
          eventDetails.preventUnmountOnClose();
        }
        setCurrentOpen(nextOpen);
      }
    },
    [onOpenChange, setCurrentOpen],
  );

  return (
    <ComboboxActionsContext.Provider value={internalActionsRef}>
      <OverlayOpenProvider open={currentOpen} setOpen={setCurrentOpen}>
        <ComboboxPrimitive.Root
          open={currentOpen}
          onOpenChange={handleOpenChange}
          actionsRef={internalActionsRef}
          {...props}
        />
      </OverlayOpenProvider>
    </ComboboxActionsContext.Provider>
  );
}

export function ComboboxValue(props: ComboboxPrimitive.Value.Props): ReactElement {
  return <ComboboxPrimitive.Value data-slot="combobox-value" {...props} />;
}

export function ComboboxTrigger({
  className,
  children,
  ...props
}: ComboboxPrimitive.Trigger.Props): ReactElement {
  const resolvedClassName: ComboboxPrimitive.Trigger.Props['className'] =
    typeof className === 'function'
      ? (state) => cn('inline-flex cursor-pointer items-center justify-center', className(state))
      : cn('inline-flex cursor-pointer items-center justify-center', className);

  return (
    <ComboboxPrimitive.Trigger
      data-slot="combobox-trigger"
      className={resolvedClassName}
      {...props}
    >
      {children}
      <ChevronDownIcon className="size-4 text-muted-foreground" aria-hidden="true" />
    </ComboboxPrimitive.Trigger>
  );
}

export type ComboboxInputProps = ComboboxPrimitive.Input.Props & {
  readonly showTrigger?: boolean;
  readonly showClear?: boolean;
};

export function ComboboxInput({
  className,
  showTrigger = true,
  showClear = false,
  ...props
}: ComboboxInputProps): ReactElement {
  const resolvedClassName: ComboboxPrimitive.Input.Props['className'] =
    typeof className === 'function'
      ? (state) =>
          cn(
            'h-full w-full min-w-0 flex-1 bg-transparent px-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed',
            className(state),
          )
      : cn(
          'h-full w-full min-w-0 flex-1 bg-transparent px-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed',
          className,
        );

  return (
    <InputGroup className="w-full">
      <ComboboxPrimitive.Input
        data-slot="input-group-control"
        className={resolvedClassName}
        {...props}
      />
      <InputGroupAddon align="inline-end" className="gap-0.5 pr-1">
        {showClear ? (
          <ComboboxPrimitive.Clear
            aria-label="Clear selection"
            render={<InputGroupButton size="icon-xs" />}
          >
            <XIcon aria-hidden="true" />
          </ComboboxPrimitive.Clear>
        ) : null}
        {showTrigger ? (
          <ComboboxPrimitive.Trigger
            aria-label="Toggle options"
            render={<InputGroupButton size="icon-xs" />}
          >
            <ChevronDownIcon aria-hidden="true" />
          </ComboboxPrimitive.Trigger>
        ) : null}
      </InputGroupAddon>
    </InputGroup>
  );
}

export type ComboboxContentProps = ComboboxPrimitive.Popup.Props &
  Pick<
    ComboboxPrimitive.Positioner.Props,
    'align' | 'alignOffset' | 'side' | 'sideOffset' | 'anchor'
  >;

export function ComboboxContent({
  className,
  side = 'bottom',
  sideOffset = 4,
  align = 'start',
  alignOffset = 0,
  anchor,
  ...props
}: ComboboxContentProps): ReactElement {
  const { open } = useOverlayOpen();
  const actionsRef = useContext(ComboboxActionsContext);
  const snappyTransition = useRubricTransition(RUBRIC_MOTION.snappy);
  const exitTransition = useRubricTransition(RUBRIC_MOTION.exit);
  const lastPositionStyleRef = useRef<CSSProperties | null>(null);
  const openRef = useRef(open);
  openRef.current = open;

  const handleExitComplete = useCallback((): void => {
    if (!openRef.current) {
      actionsRef?.current?.unmount();
    }
  }, [actionsRef]);

  const resolvedClassName: ComboboxPrimitive.Popup.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(POPUP_CLASS, className(state))
      : cn(POPUP_CLASS, className);

  return (
    <AnimatePresence onExitComplete={handleExitComplete}>
      {open ? (
        <ComboboxPrimitive.Portal key="combobox-portal" keepMounted>
          <ComboboxPrimitive.Positioner
            data-slot="combobox-positioner"
            anchor={anchor}
            side={side}
            sideOffset={sideOffset}
            align={align}
            alignOffset={alignOffset}
            collisionPadding={8}
            className="z-50 outline-none data-[closed]:pointer-events-none"
            render={(positionerProps, state) => {
              if (state.open && isPositionedStyle(positionerProps.style)) {
                lastPositionStyleRef.current = positionerProps.style;
              }
              const style: CSSProperties | undefined = state.open
                ? positionerProps.style
                : {
                    ...(lastPositionStyleRef.current ?? positionerProps.style),
                    pointerEvents: 'none',
                  };
              return <div {...positionerProps} style={style} />;
            }}
          >
            <ComboboxPrimitive.Popup
              data-slot="combobox-content"
              className={resolvedClassName}
              render={(popupProps, state) => {
                const offset = getSideOffset(state.side);
                return (
                  <motion.div
                    {...omitMotionConflicts(popupProps)}
                    initial={{ opacity: 0, scale: 0.96, ...offset }}
                    animate={{ opacity: 1, scale: 1, x: 0, y: 0, transition: snappyTransition }}
                    exit={{ opacity: 0, scale: 0.96, ...offset, transition: exitTransition }}
                  />
                );
              }}
              {...props}
            />
          </ComboboxPrimitive.Positioner>
        </ComboboxPrimitive.Portal>
      ) : null}
    </AnimatePresence>
  );
}

export function ComboboxList({ className, ...props }: ComboboxPrimitive.List.Props): ReactElement {
  const { ref: glideRef, containerProps, surfaceProps } = useHoverGlide();
  const externalListRef = useRef<Ref<HTMLDivElement> | undefined>(undefined);
  const mergedListRef = useCallback<RefCallback<HTMLDivElement>>(
    (node) => {
      const cleanupGlide = assignRef(glideRef, node);
      const targetRef = externalListRef.current;
      const cleanupExternal = assignRef(targetRef, node);
      return () => {
        detachRef(targetRef, cleanupExternal);
        detachRef(glideRef, cleanupGlide);
      };
    },
    [glideRef],
  );
  const resolvedClassName: ComboboxPrimitive.List.Props['className'] =
    typeof className === 'function'
      ? (state) => cn('group/glide relative isolate flex flex-col gap-0.5', className(state))
      : cn('group/glide relative isolate flex flex-col gap-0.5', className);

  return (
    <ComboboxPrimitive.List
      data-slot="combobox-list"
      className={resolvedClassName}
      render={(listProps) => {
        const {
          ref: listRef,
          children: listChildren,
          ...rest
        } = listProps as HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> };
        externalListRef.current = listRef;
        return (
          <div ref={mergedListRef} {...rest} {...containerProps}>
            <HoverGlideSurface {...surfaceProps} />
            {listChildren}
          </div>
        );
      }}
      {...props}
    />
  );
}

export function ComboboxItem({
  className,
  children,
  ...props
}: ComboboxPrimitive.Item.Props): ReactElement {
  const baseClass =
    'relative z-10 flex w-full cursor-pointer items-center gap-2 rounded-md py-1.5 pr-8 pl-2 text-sm outline-none select-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground group-data-[hover-glide=true]/glide:data-[highlighted]:bg-transparent data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50';
  const resolvedClassName: ComboboxPrimitive.Item.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(baseClass, className(state))
      : cn(baseClass, className);

  return (
    <ComboboxPrimitive.Item data-slot="combobox-item" className={resolvedClassName} {...props}>
      {children}
      <span className="pointer-events-none absolute right-2 flex items-center justify-center">
        <ComboboxPrimitive.ItemIndicator>
          <CheckIcon className="size-4" aria-hidden="true" />
        </ComboboxPrimitive.ItemIndicator>
      </span>
    </ComboboxPrimitive.Item>
  );
}

export function ComboboxGroup(props: ComboboxPrimitive.Group.Props): ReactElement {
  return <ComboboxPrimitive.Group data-slot="combobox-group" {...props} />;
}

export function ComboboxLabel({
  className,
  ...props
}: ComboboxPrimitive.GroupLabel.Props): ReactElement {
  return (
    <ComboboxPrimitive.GroupLabel
      data-slot="combobox-label"
      className={mergeClassName('px-2 py-1.5 text-xs font-medium text-muted-foreground', className)}
      {...props}
    />
  );
}

export function ComboboxCollection(props: ComboboxPrimitive.Collection.Props): ReactElement {
  return <ComboboxPrimitive.Collection {...props} />;
}

export function ComboboxEmpty({
  className,
  ...props
}: ComboboxPrimitive.Empty.Props): ReactElement {
  return (
    <ComboboxPrimitive.Empty
      data-slot="combobox-empty"
      className={mergeClassName(
        'py-4 text-center text-sm text-muted-foreground empty:hidden',
        className,
      )}
      {...props}
    />
  );
}

export function ComboboxSeparator({
  className,
  ...props
}: ComboboxPrimitive.Separator.Props): ReactElement {
  return (
    <ComboboxPrimitive.Separator
      data-slot="combobox-separator"
      className={mergeClassName('-mx-1 my-1 h-px bg-border', className)}
      {...props}
    />
  );
}

export function ComboboxChips({
  className,
  ...props
}: ComboboxPrimitive.Chips.Props): ReactElement {
  const baseClass =
    'flex min-h-[var(--control-h-md)] w-full flex-wrap items-center gap-1 rounded-md border border-input bg-transparent px-2 py-1 text-sm focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/45';
  return (
    <ComboboxPrimitive.Chips
      data-slot="combobox-chips"
      className={mergeClassName(baseClass, className)}
      {...props}
    />
  );
}

export function ComboboxChip({
  className,
  children,
  ...props
}: ComboboxPrimitive.Chip.Props): ReactElement {
  const snappyTransition = useRubricTransition(RUBRIC_MOTION.snappy);
  const baseClass =
    'inline-flex h-5 items-center gap-1 rounded-sm border border-border bg-secondary px-1.5 text-xs font-medium text-secondary-foreground';

  return (
    <ComboboxPrimitive.Chip
      data-slot="combobox-chip"
      className={mergeClassName(baseClass, className)}
      render={(chipProps) => (
        <motion.div
          {...omitMotionConflicts(chipProps)}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={snappyTransition}
        />
      )}
      {...props}
    >
      {children}
      <ComboboxPrimitive.ChipRemove
        aria-label="Remove item"
        className="cursor-pointer rounded-xs p-0.5 text-muted-foreground hover:text-foreground"
      >
        <XIcon className="size-3" aria-hidden="true" />
      </ComboboxPrimitive.ChipRemove>
    </ComboboxPrimitive.Chip>
  );
}

export function ComboboxChipsInput({
  className,
  ...props
}: ComboboxPrimitive.Input.Props): ReactElement {
  return (
    <ComboboxPrimitive.Input
      data-slot="combobox-chip-input"
      className={mergeClassName(
        'min-w-16 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground',
        className,
      )}
      {...props}
    />
  );
}

export function useComboboxAnchor(): RefObject<HTMLDivElement | null> {
  return useRef<HTMLDivElement | null>(null);
}
