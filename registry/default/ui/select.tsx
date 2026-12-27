'use client';

import { Select as SelectPrimitive } from '@base-ui/react/select';
import { CheckIcon, ChevronDownIcon, ChevronUpIcon } from 'lucide-react';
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
  type RefObject,
} from 'react';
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

const SelectActionsContext = createContext<RefObject<SelectPrimitive.Root.Actions | null> | null>(
  null,
);

const SELECT_TRIGGER_CLASS = [
  'flex w-fit min-w-32 cursor-pointer items-center justify-between gap-2 rounded-md border border-input bg-transparent px-2.5 text-sm whitespace-nowrap text-foreground outline-none select-none',
  'transition-[color,border-color,box-shadow] duration-[var(--duration-fast)] ease-[var(--ease-out)]',
  'data-[placeholder]:text-muted-foreground',
  'focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/45',
  'disabled:cursor-not-allowed disabled:opacity-50',
  'aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20',
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
].join(' ');

const SELECT_CONTENT_CLASS = [
  'min-w-[var(--anchor-width)] max-w-[var(--available-width)] max-h-[var(--available-height)] overflow-x-hidden overflow-y-auto rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-md outline-none',
  'origin-[var(--transform-origin)] data-[closed]:pointer-events-none',
].join(' ');

function isPositionedStyle(style: CSSProperties | undefined): style is CSSProperties {
  if (style === undefined) {
    return false;
  }
  return !(style.top === '0px' && style.left === '0px' && style.transform === undefined);
}

function getSideOffset(side: FloatingSide): { readonly x?: number; readonly y?: number } {
  switch (side) {
    case 'top':
      return { y: 4 };
    case 'bottom':
      return { y: -4 };
    case 'left':
    case 'inline-start':
      return { x: 4 };
    case 'right':
    case 'inline-end':
      return { x: -4 };
    case 'none':
      return {};
  }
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

export function Select<Value, Multiple extends boolean | undefined = false>({
  open,
  defaultOpen,
  onOpenChange,
  actionsRef,
  ...props
}: SelectPrimitive.Root.Props<Value, Multiple>): ReactElement {
  const internalActionsRef = useRef<SelectPrimitive.Root.Actions | null>(null);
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
    NonNullable<SelectPrimitive.Root.Props<Value, Multiple>['onOpenChange']>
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
    <SelectActionsContext.Provider value={internalActionsRef}>
      <OverlayOpenProvider open={currentOpen} setOpen={setCurrentOpen}>
        <SelectPrimitive.Root
          open={currentOpen}
          onOpenChange={handleOpenChange}
          actionsRef={internalActionsRef}
          {...props}
        />
      </OverlayOpenProvider>
    </SelectActionsContext.Provider>
  );
}

export function SelectGroup(props: SelectPrimitive.Group.Props): ReactElement {
  return <SelectPrimitive.Group data-slot="select-group" {...props} />;
}

export function SelectValue({ className, ...props }: SelectPrimitive.Value.Props): ReactElement {
  const resolvedClassName: SelectPrimitive.Value.Props['className'] =
    typeof className === 'function'
      ? (state) => cn('truncate', className(state))
      : cn('truncate', className);

  return (
    <SelectPrimitive.Value data-slot="select-value" className={resolvedClassName} {...props} />
  );
}

export type SelectTriggerProps = SelectPrimitive.Trigger.Props & {
  readonly size?: 'sm' | 'default';
};

export function SelectTrigger({
  className,
  size = 'default',
  children,
  ...props
}: SelectTriggerProps): ReactElement {
  const sizeClass = size === 'sm' ? 'h-[var(--control-h-sm)] text-xs' : 'h-[var(--control-h-md)]';
  const resolvedClassName: SelectPrimitive.Trigger.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(SELECT_TRIGGER_CLASS, sizeClass, className(state))
      : cn(SELECT_TRIGGER_CLASS, sizeClass, className);

  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-size={size}
      className={resolvedClassName}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon className="text-muted-foreground">
        <ChevronDownIcon className="size-4" aria-hidden="true" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
}

export type SelectContentProps = SelectPrimitive.Popup.Props &
  Pick<
    SelectPrimitive.Positioner.Props,
    'align' | 'alignOffset' | 'side' | 'sideOffset' | 'alignItemWithTrigger'
  >;

export function SelectContent({
  className,
  children,
  align = 'start',
  alignOffset = 0,
  side = 'bottom',
  sideOffset = 4,
  alignItemWithTrigger = false,
  ...props
}: SelectContentProps): ReactElement {
  const { open } = useOverlayOpen();
  const actionsRef = useContext(SelectActionsContext);
  const snappyTransition = useRubricTransition(RUBRIC_MOTION.snappy);
  const exitTransition = useRubricTransition(RUBRIC_MOTION.exit);
  const {
    ref: glideRef,
    containerProps: glideContainerProps,
    surfaceProps: glideSurfaceProps,
  } = useHoverGlide();
  const lastPositionStyleRef = useRef<CSSProperties | null>(null);
  const openRef = useRef(open);
  openRef.current = open;

  const handleExitComplete = useCallback((): void => {
    if (!openRef.current) {
      actionsRef?.current?.unmount();
    }
  }, [actionsRef]);

  const resolvedClassName: SelectPrimitive.Popup.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(SELECT_CONTENT_CLASS, className(state))
      : cn(SELECT_CONTENT_CLASS, className);

  return (
    <AnimatePresence onExitComplete={handleExitComplete}>
      {open ? (
        <SelectPrimitive.Portal key="select-portal">
          <SelectPrimitive.Positioner
            data-slot="select-positioner"
            align={align}
            alignOffset={alignOffset}
            collisionPadding={8}
            side={side}
            sideOffset={sideOffset}
            alignItemWithTrigger={alignItemWithTrigger}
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
            <SelectPrimitive.Popup
              data-slot="select-content"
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
            >
              <SelectScrollUpButton />
              <SelectPrimitive.List
                ref={glideRef}
                {...glideContainerProps}
                data-slot="select-list"
                className="group/glide relative isolate"
              >
                <HoverGlideSurface {...glideSurfaceProps} />
                {children}
              </SelectPrimitive.List>
              <SelectScrollDownButton />
            </SelectPrimitive.Popup>
          </SelectPrimitive.Positioner>
        </SelectPrimitive.Portal>
      ) : null}
    </AnimatePresence>
  );
}

export function SelectLabel({
  className,
  ...props
}: SelectPrimitive.GroupLabel.Props): ReactElement {
  const resolvedClassName: SelectPrimitive.GroupLabel.Props['className'] =
    typeof className === 'function'
      ? (state) => cn('px-2 py-1.5 text-xs font-medium text-muted-foreground', className(state))
      : cn('px-2 py-1.5 text-xs font-medium text-muted-foreground', className);

  return (
    <SelectPrimitive.GroupLabel data-slot="select-label" className={resolvedClassName} {...props} />
  );
}

export function SelectItem({
  className,
  children,
  ...props
}: SelectPrimitive.Item.Props): ReactElement {
  const baseClass = [
    'relative z-10 flex w-full cursor-pointer items-center gap-2 rounded-md py-1.5 pr-8 pl-2 text-sm outline-none select-none',
    'data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground',
    'group-data-[hover-glide=true]/glide:data-[highlighted]:bg-transparent',
    'data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50',
  ].join(' ');
  const resolvedClassName: SelectPrimitive.Item.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(baseClass, className(state))
      : cn(baseClass, className);

  return (
    <SelectPrimitive.Item data-slot="select-item" className={resolvedClassName} {...props}>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      <span className="pointer-events-none absolute right-2 flex items-center justify-center">
        <SelectPrimitive.ItemIndicator>
          <CheckIcon className="size-4" aria-hidden="true" />
        </SelectPrimitive.ItemIndicator>
      </span>
    </SelectPrimitive.Item>
  );
}

export function SelectSeparator({
  className,
  ...props
}: SelectPrimitive.Separator.Props): ReactElement {
  const resolvedClassName: SelectPrimitive.Separator.Props['className'] =
    typeof className === 'function'
      ? (state) => cn('-mx-1 my-1 h-px bg-border', className(state))
      : cn('-mx-1 my-1 h-px bg-border', className);

  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={resolvedClassName}
      {...props}
    />
  );
}

export function SelectScrollUpButton({
  className,
  ...props
}: SelectPrimitive.ScrollUpArrow.Props): ReactElement {
  const resolvedClassName: SelectPrimitive.ScrollUpArrow.Props['className'] =
    typeof className === 'function'
      ? (state) =>
          cn(
            'flex cursor-default items-center justify-center py-1 text-muted-foreground',
            className(state),
          )
      : cn('flex cursor-default items-center justify-center py-1 text-muted-foreground', className);

  return (
    <SelectPrimitive.ScrollUpArrow
      data-slot="select-scroll-up-button"
      className={resolvedClassName}
      {...props}
    >
      <ChevronUpIcon className="size-4" aria-hidden="true" />
    </SelectPrimitive.ScrollUpArrow>
  );
}

export function SelectScrollDownButton({
  className,
  ...props
}: SelectPrimitive.ScrollDownArrow.Props): ReactElement {
  const resolvedClassName: SelectPrimitive.ScrollDownArrow.Props['className'] =
    typeof className === 'function'
      ? (state) =>
          cn(
            'flex cursor-default items-center justify-center py-1 text-muted-foreground',
            className(state),
          )
      : cn('flex cursor-default items-center justify-center py-1 text-muted-foreground', className);

  return (
    <SelectPrimitive.ScrollDownArrow
      data-slot="select-scroll-down-button"
      className={resolvedClassName}
      {...props}
    >
      <ChevronDownIcon className="size-4" aria-hidden="true" />
    </SelectPrimitive.ScrollDownArrow>
  );
}
