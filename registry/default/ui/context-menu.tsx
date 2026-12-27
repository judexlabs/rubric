'use client';

import { ContextMenu as ContextMenuPrimitive } from '@base-ui/react/context-menu';
import { CheckIcon, ChevronRightIcon } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useRef,
  type ComponentProps,
  type CSSProperties,
  type HTMLAttributes,
  type ReactElement,
  type Ref,
  type RefCallback,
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

const ContextMenuActionsContext =
  createContext<RefObject<ContextMenuPrimitive.Root.Actions | null> | null>(null);

const MENU_CONTENT_CLASS =
  'min-w-40 max-w-[var(--available-width)] max-h-[var(--available-height)] overflow-x-hidden overflow-y-auto rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-md outline-none origin-[var(--transform-origin)] data-[closed]:pointer-events-none';

const MENU_ITEM_CLASS = [
  'relative z-10 flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none select-none',
  'data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground',
  'group-data-[hover-glide=true]/glide:data-[highlighted]:bg-transparent',
  'data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50',
  'data-[inset]:pl-8',
  'data-[variant=destructive]:text-destructive data-[variant=destructive]:data-[highlighted]:bg-destructive/10',
  'group-data-[hover-glide=true]/glide:data-[variant=destructive]:data-[highlighted]:bg-destructive/10',
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
].join(' ');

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

function isPositionedStyle(style: CSSProperties | undefined): style is CSSProperties {
  if (style === undefined) {
    return false;
  }
  return !(style.top === '0px' && style.left === '0px' && style.transform === undefined);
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

export function ContextMenu({
  open,
  defaultOpen,
  onOpenChange,
  actionsRef,
  ...props
}: ContextMenuPrimitive.Root.Props): ReactElement {
  const internalActionsRef = useRef<ContextMenuPrimitive.Root.Actions | null>(null);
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
    NonNullable<ContextMenuPrimitive.Root.Props['onOpenChange']>
  >(
    (nextOpen, eventDetails) => {
      onOpenChange?.(nextOpen, eventDetails);
      if (!eventDetails.isCanceled) {
        if (
          !nextOpen &&
          'preventUnmountOnClose' in eventDetails &&
          typeof eventDetails.preventUnmountOnClose === 'function'
        ) {
          (eventDetails.preventUnmountOnClose as () => void)();
        }
        setCurrentOpen(nextOpen);
      }
    },
    [onOpenChange, setCurrentOpen],
  );

  return (
    <ContextMenuActionsContext.Provider value={internalActionsRef}>
      <OverlayOpenProvider open={currentOpen} setOpen={setCurrentOpen}>
        <ContextMenuPrimitive.Root
          open={currentOpen}
          onOpenChange={handleOpenChange}
          actionsRef={internalActionsRef}
          {...props}
        />
      </OverlayOpenProvider>
    </ContextMenuActionsContext.Provider>
  );
}

export function ContextMenuTrigger(props: ContextMenuPrimitive.Trigger.Props): ReactElement {
  return <ContextMenuPrimitive.Trigger data-slot="context-menu-trigger" {...props} />;
}

export function ContextMenuContent({
  className,
  ...props
}: ContextMenuPrimitive.Popup.Props): ReactElement {
  const { open } = useOverlayOpen();
  const actionsRef = useContext(ContextMenuActionsContext);
  const snappyTransition = useRubricTransition(RUBRIC_MOTION.snappy);
  const exitTransition = useRubricTransition(RUBRIC_MOTION.exit);
  const {
    ref: glideRef,
    containerProps: glideContainerProps,
    surfaceProps: glideSurfaceProps,
  } = useHoverGlide();
  const nodeRef = useRef<HTMLDivElement | null>(null);
  const externalPopupRef = useRef<Ref<HTMLDivElement> | undefined>(undefined);
  const attachedExternalRef = useRef<Ref<HTMLDivElement> | undefined>(undefined);
  const externalCleanupRef = useRef<(() => void) | void>(undefined);

  useLayoutEffect(() => {
    const node = nodeRef.current;
    if (node === null || attachedExternalRef.current === externalPopupRef.current) {
      return;
    }
    const prevRef = attachedExternalRef.current;
    const prevCleanup = externalCleanupRef.current;
    const nextRef = externalPopupRef.current;
    attachedExternalRef.current = nextRef;
    externalCleanupRef.current = undefined;
    detachRef(prevRef, prevCleanup);
    externalCleanupRef.current = assignRef(nextRef, node);
  });

  const mergedPopupRef = useCallback<RefCallback<HTMLDivElement>>(
    (node) => {
      const cleanupGlide = assignRef(glideRef, node);
      nodeRef.current = node;
      const targetRef = externalPopupRef.current;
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
  const lastPositionStyleRef = useRef<CSSProperties | null>(null);
  const openRef = useRef(open);
  openRef.current = open;

  const handleExitComplete = useCallback((): void => {
    if (!openRef.current) {
      actionsRef?.current?.unmount();
    }
  }, [actionsRef]);

  const resolvedClassName: ContextMenuPrimitive.Popup.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(MENU_CONTENT_CLASS, 'group/glide relative isolate', className(state))
      : cn(MENU_CONTENT_CLASS, 'group/glide relative isolate', className);

  return (
    <AnimatePresence onExitComplete={handleExitComplete}>
      {open ? (
        <ContextMenuPrimitive.Portal key="context-menu-portal" keepMounted>
          <ContextMenuPrimitive.Positioner
            data-slot="context-menu-positioner"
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
            <ContextMenuPrimitive.Popup
              data-slot="context-menu-content"
              className={resolvedClassName}
              render={(popupProps) => {
                const {
                  ref: popupRef,
                  children: popupChildren,
                  ...restPopupProps
                } = popupProps as HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> };
                externalPopupRef.current = popupRef;
                return (
                  <motion.div
                    ref={mergedPopupRef}
                    {...omitMotionConflicts(restPopupProps)}
                    {...glideContainerProps}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1, transition: snappyTransition }}
                    exit={{ opacity: 0, scale: 0.96, transition: exitTransition }}
                  >
                    <HoverGlideSurface {...glideSurfaceProps} />
                    {popupChildren}
                  </motion.div>
                );
              }}
              {...props}
            />
          </ContextMenuPrimitive.Positioner>
        </ContextMenuPrimitive.Portal>
      ) : null}
    </AnimatePresence>
  );
}

export function ContextMenuGroup(props: ContextMenuPrimitive.Group.Props): ReactElement {
  return <ContextMenuPrimitive.Group data-slot="context-menu-group" {...props} />;
}

export function ContextMenuLabel({
  className,
  inset = false,
  ...props
}: ContextMenuPrimitive.GroupLabel.Props & { readonly inset?: boolean }): ReactElement {
  const resolvedClassName: ContextMenuPrimitive.GroupLabel.Props['className'] =
    typeof className === 'function'
      ? (state) =>
          cn(
            'px-2 py-1.5 text-xs font-medium text-muted-foreground data-[inset]:pl-8',
            className(state),
          )
      : cn('px-2 py-1.5 text-xs font-medium text-muted-foreground data-[inset]:pl-8', className);

  return (
    <ContextMenuPrimitive.GroupLabel
      data-slot="context-menu-label"
      data-inset={inset ? '' : undefined}
      className={resolvedClassName}
      {...props}
    />
  );
}

export function ContextMenuItem({
  className,
  inset = false,
  variant = 'default',
  ...props
}: ContextMenuPrimitive.Item.Props & {
  readonly inset?: boolean;
  readonly variant?: 'default' | 'destructive';
}): ReactElement {
  const resolvedClassName: ContextMenuPrimitive.Item.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(MENU_ITEM_CLASS, className(state))
      : cn(MENU_ITEM_CLASS, className);

  return (
    <ContextMenuPrimitive.Item
      data-slot="context-menu-item"
      data-inset={inset ? '' : undefined}
      data-variant={variant}
      className={resolvedClassName}
      {...props}
    />
  );
}

export function ContextMenuCheckboxItem({
  className,
  children,
  inset = false,
  ...props
}: ContextMenuPrimitive.CheckboxItem.Props & { readonly inset?: boolean }): ReactElement {
  const resolvedClassName: ContextMenuPrimitive.CheckboxItem.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(MENU_ITEM_CLASS, 'pr-8', className(state))
      : cn(MENU_ITEM_CLASS, 'pr-8', className);

  return (
    <ContextMenuPrimitive.CheckboxItem
      data-slot="context-menu-checkbox-item"
      data-inset={inset ? '' : undefined}
      className={resolvedClassName}
      {...props}
    >
      <span className="pointer-events-none absolute right-2 flex items-center justify-center">
        <ContextMenuPrimitive.CheckboxItemIndicator>
          <CheckIcon className="size-4" aria-hidden="true" />
        </ContextMenuPrimitive.CheckboxItemIndicator>
      </span>
      {children}
    </ContextMenuPrimitive.CheckboxItem>
  );
}

export function ContextMenuRadioGroup<Value = unknown>(
  props: ContextMenuPrimitive.RadioGroup.Props<Value>,
): ReactElement {
  return <ContextMenuPrimitive.RadioGroup data-slot="context-menu-radio-group" {...props} />;
}

export function ContextMenuRadioItem({
  className,
  children,
  inset = false,
  ...props
}: ContextMenuPrimitive.RadioItem.Props & { readonly inset?: boolean }): ReactElement {
  const resolvedClassName: ContextMenuPrimitive.RadioItem.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(MENU_ITEM_CLASS, 'pr-8', className(state))
      : cn(MENU_ITEM_CLASS, 'pr-8', className);

  return (
    <ContextMenuPrimitive.RadioItem
      data-slot="context-menu-radio-item"
      data-inset={inset ? '' : undefined}
      className={resolvedClassName}
      {...props}
    >
      <span className="pointer-events-none absolute right-2 flex items-center justify-center">
        <ContextMenuPrimitive.RadioItemIndicator>
          <CheckIcon className="size-4" aria-hidden="true" />
        </ContextMenuPrimitive.RadioItemIndicator>
      </span>
      {children}
    </ContextMenuPrimitive.RadioItem>
  );
}

export function ContextMenuSeparator({
  className,
  ...props
}: ContextMenuPrimitive.Separator.Props): ReactElement {
  const resolvedClassName: ContextMenuPrimitive.Separator.Props['className'] =
    typeof className === 'function'
      ? (state) => cn('-mx-1 my-1 h-px bg-border', className(state))
      : cn('-mx-1 my-1 h-px bg-border', className);

  return (
    <ContextMenuPrimitive.Separator
      data-slot="context-menu-separator"
      className={resolvedClassName}
      {...props}
    />
  );
}

export function ContextMenuShortcut({ className, ...props }: ComponentProps<'span'>): ReactElement {
  return (
    <span
      data-slot="context-menu-shortcut"
      className={cn('ml-auto font-mono text-xs tracking-wider text-muted-foreground', className)}
      {...props}
    />
  );
}

export function ContextMenuSub(props: ContextMenuPrimitive.SubmenuRoot.Props): ReactElement {
  return <ContextMenuPrimitive.SubmenuRoot data-slot="context-menu-sub" {...props} />;
}

export function ContextMenuSubTrigger({
  className,
  children,
  inset = false,
  ...props
}: ContextMenuPrimitive.SubmenuTrigger.Props & { readonly inset?: boolean }): ReactElement {
  const resolvedClassName: ContextMenuPrimitive.SubmenuTrigger.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(MENU_ITEM_CLASS, className(state))
      : cn(MENU_ITEM_CLASS, className);

  return (
    <ContextMenuPrimitive.SubmenuTrigger
      data-slot="context-menu-sub-trigger"
      data-inset={inset ? '' : undefined}
      className={resolvedClassName}
      {...props}
    >
      {children}
      <ChevronRightIcon className="ml-auto size-4" aria-hidden="true" />
    </ContextMenuPrimitive.SubmenuTrigger>
  );
}

export function ContextMenuSubContent({
  className,
  ...props
}: ContextMenuPrimitive.Popup.Props): ReactElement {
  const resolvedClassName: ContextMenuPrimitive.Popup.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(MENU_CONTENT_CLASS, className(state))
      : cn(MENU_CONTENT_CLASS, className);

  return (
    <ContextMenuPrimitive.Portal>
      <ContextMenuPrimitive.Positioner collisionPadding={8} className="z-50 outline-none">
        <ContextMenuPrimitive.Popup
          data-slot="context-menu-sub-content"
          className={resolvedClassName}
          {...props}
        />
      </ContextMenuPrimitive.Positioner>
    </ContextMenuPrimitive.Portal>
  );
}
