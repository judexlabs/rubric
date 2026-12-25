'use client';

import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';
import { XIcon } from 'lucide-react';
import { AnimatePresence, motion, type PanInfo } from 'motion/react';
import {
  useCallback,
  useLayoutEffect,
  useRef,
  type ComponentProps,
  type ReactElement,
} from 'react';
import { Button } from '@/components/ui/button';
import {
  OverlayOpenProvider,
  RUBRIC_MOTION,
  useControllableOpen,
  useOverlayOpen,
  useRubricTransition,
} from '@/lib/motion';
import { cn } from '@/lib/utils';

export type SheetSide = 'left' | 'right' | 'top' | 'bottom';

const DISMISS_OFFSET_PX = 80;
const DISMISS_VELOCITY = 400;

const SHEET_OVERLAY_CLASS =
  'fixed inset-0 z-50 bg-[oklch(0_0_0_/_45%)] dark:bg-[oklch(0_0_0_/_65%)] supports-backdrop-filter:backdrop-blur-xs data-[closed]:pointer-events-none';

const SHEET_VIEWPORT_CLASS = 'fixed inset-0 z-50 data-[closed]:pointer-events-none';

const SHEET_BASE_CLASS = [
  'fixed z-50 flex flex-col gap-4 border-border bg-background p-5 text-sm text-foreground shadow-lg outline-none',
  'data-[closed]:pointer-events-none',
].join(' ');

const SHEET_SIDE_CLASS: Record<SheetSide, string> = {
  right: 'inset-y-0 right-0 h-full w-3/4 max-w-sm border-l',
  left: 'inset-y-0 left-0 h-full w-3/4 max-w-sm border-r',
  top: 'inset-x-0 top-0 h-auto w-full border-b',
  bottom: 'inset-x-0 bottom-0 h-auto w-full border-t',
};

interface SheetMotionConfig {
  readonly axis: 'x' | 'y';
  readonly closed: { readonly x: string | number } | { readonly y: string | number };
  readonly open: { readonly x: number } | { readonly y: number };
  readonly constraints: {
    readonly left?: number;
    readonly right?: number;
    readonly top?: number;
    readonly bottom?: number;
  };
}

const SHEET_MOTION_BY_SIDE: Record<SheetSide, SheetMotionConfig> = {
  right: {
    axis: 'x',
    closed: { x: '100%' },
    open: { x: 0 },
    constraints: { left: 0 },
  },
  left: {
    axis: 'x',
    closed: { x: '-100%' },
    open: { x: 0 },
    constraints: { right: 0 },
  },
  top: {
    axis: 'y',
    closed: { y: '-100%' },
    open: { y: 0 },
    constraints: { bottom: 0 },
  },
  bottom: {
    axis: 'y',
    closed: { y: '100%' },
    open: { y: 0 },
    constraints: { top: 0 },
  },
};

function shouldDismissSheet(side: SheetSide, info: PanInfo): boolean {
  switch (side) {
    case 'right':
      return info.offset.x > DISMISS_OFFSET_PX || info.velocity.x > DISMISS_VELOCITY;
    case 'left':
      return info.offset.x < -DISMISS_OFFSET_PX || info.velocity.x < -DISMISS_VELOCITY;
    case 'top':
      return info.offset.y < -DISMISS_OFFSET_PX || info.velocity.y < -DISMISS_VELOCITY;
    case 'bottom':
      return info.offset.y > DISMISS_OFFSET_PX || info.velocity.y > DISMISS_VELOCITY;
  }
}

export function Sheet<Payload = unknown>({
  open,
  defaultOpen,
  onOpenChange,
  actionsRef,
  ...props
}: DialogPrimitive.Root.Props<Payload>): ReactElement {
  const internalActionsRef = useRef<DialogPrimitive.Root.Actions | null>(null);
  const [currentOpen, setCurrentOpen] = useControllableOpen({
    open,
    defaultOpen,
  });

  useLayoutEffect(() => {
    if (actionsRef === undefined) {
      return;
    }
    actionsRef.current = internalActionsRef.current;
    return () => {
      actionsRef.current = null;
    };
  }, [actionsRef, currentOpen]);

  const handleOpenChange = useCallback<
    NonNullable<DialogPrimitive.Root.Props<Payload>['onOpenChange']>
  >(
    (nextOpen, eventDetails) => {
      onOpenChange?.(nextOpen, eventDetails);
      if (!eventDetails.isCanceled) {
        setCurrentOpen(nextOpen);
      }
    },
    [onOpenChange, setCurrentOpen],
  );

  const handleOverlaySetOpen = useCallback(
    (next: boolean): void => {
      if (!next && internalActionsRef.current !== null) {
        internalActionsRef.current.close();
        return;
      }
      setCurrentOpen(next);
    },
    [setCurrentOpen],
  );

  return (
    <OverlayOpenProvider open={currentOpen} setOpen={handleOverlaySetOpen}>
      <DialogPrimitive.Root
        open={currentOpen}
        onOpenChange={handleOpenChange}
        actionsRef={internalActionsRef}
        {...props}
      />
    </OverlayOpenProvider>
  );
}

export function SheetTrigger(props: DialogPrimitive.Trigger.Props): ReactElement {
  return <DialogPrimitive.Trigger data-slot="sheet-trigger" {...props} />;
}

export function SheetClose(props: DialogPrimitive.Close.Props): ReactElement {
  return <DialogPrimitive.Close data-slot="sheet-close" {...props} />;
}

export function SheetPortal({
  children,
  keepMounted,
  ...props
}: DialogPrimitive.Portal.Props): ReactElement {
  const { open } = useOverlayOpen();

  if (keepMounted) {
    return (
      <DialogPrimitive.Portal keepMounted {...props}>
        {children}
      </DialogPrimitive.Portal>
    );
  }

  return (
    <AnimatePresence>
      {open ? (
        <DialogPrimitive.Portal key="sheet-portal" keepMounted {...props}>
          {children}
        </DialogPrimitive.Portal>
      ) : null}
    </AnimatePresence>
  );
}

export function SheetOverlay({
  className,
  ...props
}: DialogPrimitive.Backdrop.Props): ReactElement {
  const fadeTransition = useRubricTransition(RUBRIC_MOTION.fade);
  const resolvedClassName: DialogPrimitive.Backdrop.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(SHEET_OVERLAY_CLASS, className(state))
      : cn(SHEET_OVERLAY_CLASS, className);

  return (
    <DialogPrimitive.Backdrop
      data-slot="sheet-overlay"
      hidden={false}
      className={resolvedClassName}
      render={
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={fadeTransition}
        />
      }
      {...props}
    />
  );
}

export type SheetContentProps = DialogPrimitive.Popup.Props & {
  readonly side?: SheetSide;
  readonly showCloseButton?: boolean;
  readonly swipeToDismiss?: boolean;
};

export function SheetContent({
  className,
  children,
  side = 'right',
  showCloseButton = true,
  swipeToDismiss = true,
  ...props
}: SheetContentProps): ReactElement {
  const { setOpen } = useOverlayOpen();
  const sheetTransition = useRubricTransition(RUBRIC_MOTION.sheet);
  const sideMotion = SHEET_MOTION_BY_SIDE[side];
  const baseClasses = cn(SHEET_BASE_CLASS, SHEET_SIDE_CLASS[side]);
  const resolvedClassName: DialogPrimitive.Popup.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(baseClasses, className(state))
      : cn(baseClasses, className);

  const handleDragEnd = useCallback(
    (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo): void => {
      if (shouldDismissSheet(side, info)) {
        setOpen(false);
      }
    },
    [setOpen, side],
  );

  return (
    <SheetPortal>
      <SheetOverlay />
      <DialogPrimitive.Viewport
        data-slot="sheet-viewport"
        hidden={false}
        className={SHEET_VIEWPORT_CLASS}
      >
        <DialogPrimitive.Popup
          data-slot="sheet-content"
          data-side={side}
          hidden={false}
          className={resolvedClassName}
          render={
            <motion.div
              initial={sideMotion.closed}
              animate={sideMotion.open}
              exit={sideMotion.closed}
              transition={sheetTransition}
              drag={swipeToDismiss ? sideMotion.axis : false}
              dragConstraints={swipeToDismiss ? sideMotion.constraints : undefined}
              dragElastic={swipeToDismiss ? 0.12 : undefined}
              dragSnapToOrigin={swipeToDismiss}
              onDragEnd={swipeToDismiss ? handleDragEnd : undefined}
            />
          }
          {...props}
        >
          {children}
          {showCloseButton ? (
            <DialogPrimitive.Close
              data-slot="sheet-close"
              aria-label="Close"
              className="absolute top-3 right-3"
              render={<Button variant="ghost" size="icon-sm" />}
            >
              <XIcon aria-hidden="true" />
              <span className="sr-only">Close</span>
            </DialogPrimitive.Close>
          ) : null}
        </DialogPrimitive.Popup>
      </DialogPrimitive.Viewport>
    </SheetPortal>
  );
}

export function SheetHeader({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="sheet-header"
      className={cn('flex flex-col gap-1.5 text-start', className)}
      {...props}
    />
  );
}

export function SheetFooter({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="sheet-footer"
      className={cn('mt-auto flex flex-col gap-2 pt-2', className)}
      {...props}
    />
  );
}

export function SheetTitle({ className, ...props }: DialogPrimitive.Title.Props): ReactElement {
  const resolvedClassName: DialogPrimitive.Title.Props['className'] =
    typeof className === 'function'
      ? (state) => cn('text-base leading-none font-semibold tracking-tight', className(state))
      : cn('text-base leading-none font-semibold tracking-tight', className);

  return <DialogPrimitive.Title data-slot="sheet-title" className={resolvedClassName} {...props} />;
}

export function SheetDescription({
  className,
  ...props
}: DialogPrimitive.Description.Props): ReactElement {
  const resolvedClassName: DialogPrimitive.Description.Props['className'] =
    typeof className === 'function'
      ? (state) => cn('text-sm text-muted-foreground', className(state))
      : cn('text-sm text-muted-foreground', className);

  return (
    <DialogPrimitive.Description
      data-slot="sheet-description"
      className={resolvedClassName}
      {...props}
    />
  );
}
