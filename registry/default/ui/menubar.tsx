'use client';

import { Menu as MenuPrimitive } from '@base-ui/react/menu';
import { Menubar as MenubarPrimitive } from '@base-ui/react/menubar';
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

const MenuActionsContext = createContext<RefObject<MenuPrimitive.Root.Actions | null> | null>(null);

const MENU_CONTENT_CLASS =
  'min-w-44 max-w-[var(--available-width)] max-h-[var(--available-height)] overflow-x-hidden overflow-y-auto rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-md outline-none origin-[var(--transform-origin)] data-[closed]:pointer-events-none';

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

export function Menubar({ className, ...props }: MenubarPrimitive.Props): ReactElement {
  const baseClass =
    'flex h-[var(--control-h-md)] w-fit items-center gap-0.5 rounded-lg border border-border bg-background p-1';
  const resolvedClassName: MenubarPrimitive.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(baseClass, className(state))
      : cn(baseClass, className);

  return <MenubarPrimitive data-slot="menubar" className={resolvedClassName} {...props} />;
}

export function MenubarMenu<Payload = unknown>({
  open,
  defaultOpen,
  onOpenChange,
  actionsRef,
  ...props
}: MenuPrimitive.Root.Props<Payload>): ReactElement {
  const internalActionsRef = useRef<MenuPrimitive.Root.Actions | null>(null);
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
    NonNullable<MenuPrimitive.Root.Props<Payload>['onOpenChange']>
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
    <MenuActionsContext.Provider value={internalActionsRef}>
      <OverlayOpenProvider open={currentOpen} setOpen={setCurrentOpen}>
        <MenuPrimitive.Root
          open={currentOpen}
          onOpenChange={handleOpenChange}
          actionsRef={internalActionsRef}
          {...props}
        />
      </OverlayOpenProvider>
    </MenuActionsContext.Provider>
  );
}

export function MenubarTrigger({ className, ...props }: MenuPrimitive.Trigger.Props): ReactElement {
  const baseClass = [
    'flex cursor-pointer items-center rounded-sm px-2 py-1 text-sm font-medium whitespace-nowrap outline-none select-none',
    'transition-[color,background-color] duration-[var(--duration-fast)] ease-[var(--ease-out)]',
    'hover:bg-muted aria-expanded:bg-muted data-[popup-open]:bg-muted',
    'focus-visible:ring-2 focus-visible:ring-ring/45',
    'disabled:cursor-not-allowed disabled:opacity-50',
  ].join(' ');
  const resolvedClassName: MenuPrimitive.Trigger.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(baseClass, className(state))
      : cn(baseClass, className);

  return (
    <MenuPrimitive.Trigger data-slot="menubar-trigger" className={resolvedClassName} {...props} />
  );
}

export type MenubarContentProps = MenuPrimitive.Popup.Props &
  Pick<MenuPrimitive.Positioner.Props, 'align' | 'alignOffset' | 'sideOffset'>;

export function MenubarContent({
  className,
  align = 'start',
  alignOffset = -4,
  sideOffset = 8,
  ...props
}: MenubarContentProps): ReactElement {
  const { open } = useOverlayOpen();
  const actionsRef = useContext(MenuActionsContext);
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

  const resolvedClassName: MenuPrimitive.Popup.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(MENU_CONTENT_CLASS, 'group/glide relative isolate', className(state))
      : cn(MENU_CONTENT_CLASS, 'group/glide relative isolate', className);

  return (
    <AnimatePresence onExitComplete={handleExitComplete}>
      {open ? (
        <MenuPrimitive.Portal key="menubar-portal" keepMounted>
          <MenuPrimitive.Positioner
            align={align}
            alignOffset={alignOffset}
            sideOffset={sideOffset}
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
            <MenuPrimitive.Popup
              data-slot="menubar-content"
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
                    initial={{ opacity: 0, scale: 0.96, y: -4 }}
                    animate={{ opacity: 1, scale: 1, y: 0, transition: snappyTransition }}
                    exit={{ opacity: 0, scale: 0.96, y: -4, transition: exitTransition }}
                  >
                    <HoverGlideSurface {...glideSurfaceProps} />
                    {popupChildren}
                  </motion.div>
                );
              }}
              {...props}
            />
          </MenuPrimitive.Positioner>
        </MenuPrimitive.Portal>
      ) : null}
    </AnimatePresence>
  );
}

export function MenubarGroup(props: MenuPrimitive.Group.Props): ReactElement {
  return <MenuPrimitive.Group data-slot="menubar-group" {...props} />;
}

export function MenubarLabel({
  className,
  inset = false,
  ...props
}: MenuPrimitive.GroupLabel.Props & { readonly inset?: boolean }): ReactElement {
  const resolvedClassName: MenuPrimitive.GroupLabel.Props['className'] =
    typeof className === 'function'
      ? (state) =>
          cn(
            'px-2 py-1.5 text-xs font-medium text-muted-foreground data-[inset]:pl-8',
            className(state),
          )
      : cn('px-2 py-1.5 text-xs font-medium text-muted-foreground data-[inset]:pl-8', className);

  return (
    <MenuPrimitive.GroupLabel
      data-slot="menubar-label"
      data-inset={inset ? '' : undefined}
      className={resolvedClassName}
      {...props}
    />
  );
}

export function MenubarItem({
  className,
  inset = false,
  variant = 'default',
  ...props
}: MenuPrimitive.Item.Props & {
  readonly inset?: boolean;
  readonly variant?: 'default' | 'destructive';
}): ReactElement {
  const resolvedClassName: MenuPrimitive.Item.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(MENU_ITEM_CLASS, className(state))
      : cn(MENU_ITEM_CLASS, className);

  return (
    <MenuPrimitive.Item
      data-slot="menubar-item"
      data-inset={inset ? '' : undefined}
      data-variant={variant}
      className={resolvedClassName}
      {...props}
    />
  );
}

export function MenubarCheckboxItem({
  className,
  children,
  inset = false,
  ...props
}: MenuPrimitive.CheckboxItem.Props & { readonly inset?: boolean }): ReactElement {
  const resolvedClassName: MenuPrimitive.CheckboxItem.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(MENU_ITEM_CLASS, 'pr-8', className(state))
      : cn(MENU_ITEM_CLASS, 'pr-8', className);

  return (
    <MenuPrimitive.CheckboxItem
      data-slot="menubar-checkbox-item"
      data-inset={inset ? '' : undefined}
      className={resolvedClassName}
      {...props}
    >
      <span className="pointer-events-none absolute right-2 flex items-center justify-center">
        <MenuPrimitive.CheckboxItemIndicator>
          <CheckIcon className="size-4" aria-hidden="true" />
        </MenuPrimitive.CheckboxItemIndicator>
      </span>
      {children}
    </MenuPrimitive.CheckboxItem>
  );
}

export function MenubarRadioGroup<Value = unknown>(
  props: MenuPrimitive.RadioGroup.Props<Value>,
): ReactElement {
  return <MenuPrimitive.RadioGroup data-slot="menubar-radio-group" {...props} />;
}

export function MenubarRadioItem({
  className,
  children,
  inset = false,
  ...props
}: MenuPrimitive.RadioItem.Props & { readonly inset?: boolean }): ReactElement {
  const resolvedClassName: MenuPrimitive.RadioItem.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(MENU_ITEM_CLASS, 'pr-8', className(state))
      : cn(MENU_ITEM_CLASS, 'pr-8', className);

  return (
    <MenuPrimitive.RadioItem
      data-slot="menubar-radio-item"
      data-inset={inset ? '' : undefined}
      className={resolvedClassName}
      {...props}
    >
      <span className="pointer-events-none absolute right-2 flex items-center justify-center">
        <MenuPrimitive.RadioItemIndicator>
          <CheckIcon className="size-4" aria-hidden="true" />
        </MenuPrimitive.RadioItemIndicator>
      </span>
      {children}
    </MenuPrimitive.RadioItem>
  );
}

export function MenubarSeparator({
  className,
  ...props
}: MenuPrimitive.Separator.Props): ReactElement {
  const resolvedClassName: MenuPrimitive.Separator.Props['className'] =
    typeof className === 'function'
      ? (state) => cn('-mx-1 my-1 h-px bg-border', className(state))
      : cn('-mx-1 my-1 h-px bg-border', className);

  return (
    <MenuPrimitive.Separator
      data-slot="menubar-separator"
      className={resolvedClassName}
      {...props}
    />
  );
}

export function MenubarShortcut({ className, ...props }: ComponentProps<'span'>): ReactElement {
  return (
    <span
      data-slot="menubar-shortcut"
      className={cn('ml-auto font-mono text-xs tracking-wider text-muted-foreground', className)}
      {...props}
    />
  );
}

export function MenubarSub(props: MenuPrimitive.SubmenuRoot.Props): ReactElement {
  return <MenuPrimitive.SubmenuRoot data-slot="menubar-sub" {...props} />;
}

export function MenubarSubTrigger({
  className,
  children,
  inset = false,
  ...props
}: MenuPrimitive.SubmenuTrigger.Props & { readonly inset?: boolean }): ReactElement {
  const resolvedClassName: MenuPrimitive.SubmenuTrigger.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(MENU_ITEM_CLASS, className(state))
      : cn(MENU_ITEM_CLASS, className);

  return (
    <MenuPrimitive.SubmenuTrigger
      data-slot="menubar-sub-trigger"
      data-inset={inset ? '' : undefined}
      className={resolvedClassName}
      {...props}
    >
      {children}
      <ChevronRightIcon className="ml-auto size-4" aria-hidden="true" />
    </MenuPrimitive.SubmenuTrigger>
  );
}

export function MenubarSubContent({
  className,
  ...props
}: MenuPrimitive.Popup.Props): ReactElement {
  const resolvedClassName: MenuPrimitive.Popup.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(MENU_CONTENT_CLASS, className(state))
      : cn(MENU_CONTENT_CLASS, className);

  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner collisionPadding={8} className="z-50 outline-none">
        <MenuPrimitive.Popup
          data-slot="menubar-sub-content"
          className={resolvedClassName}
          {...props}
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  );
}
