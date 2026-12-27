'use client';

import { AlertDialog as AlertDialogPrimitive } from '@base-ui/react/alert-dialog';
import { AnimatePresence, motion } from 'motion/react';
import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactElement,
  type RefObject,
} from 'react';
import { buttonVariants, type ButtonProps } from '@/components/ui/button';
import {
  OverlayOpenProvider,
  RUBRIC_MOTION,
  useControllableOpen,
  useOverlayOpen,
  useRubricTransition,
} from '@/lib/motion';
import { cn } from '@/lib/utils';

const AlertDialogActionsContext =
  createContext<RefObject<AlertDialogPrimitive.Root.Actions | null> | null>(null);
const KeepMountedPortalContext = createContext<boolean>(false);

const ALERT_OVERLAY_CLASS =
  'fixed inset-0 z-50 bg-[oklch(0_0_0_/_45%)] dark:bg-[oklch(0_0_0_/_65%)] supports-backdrop-filter:backdrop-blur-xs data-[closed]:pointer-events-none';

const ALERT_VIEWPORT_CLASS =
  'fixed inset-0 z-50 grid place-items-center overflow-y-auto p-3 sm:p-4 data-[closed]:pointer-events-none';

const ALERT_CONTENT_CLASS =
  'relative my-auto grid max-h-[calc(100dvh-2rem)] w-full max-w-[calc(100%-2rem)] gap-4 overflow-y-auto rounded-xl border border-border bg-background p-5 text-sm text-foreground shadow-lg outline-none sm:max-w-md data-[closed]:pointer-events-none';

export function AlertDialog<Payload = unknown>({
  open,
  defaultOpen,
  onOpenChange,
  actionsRef,
  ...props
}: AlertDialogPrimitive.Root.Props<Payload>): ReactElement {
  const internalActionsRef = useRef<AlertDialogPrimitive.Root.Actions | null>(null);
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
    NonNullable<AlertDialogPrimitive.Root.Props<Payload>['onOpenChange']>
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
    <AlertDialogActionsContext.Provider value={internalActionsRef}>
      <OverlayOpenProvider open={currentOpen} setOpen={handleOverlaySetOpen}>
        <AlertDialogPrimitive.Root
          open={currentOpen}
          onOpenChange={handleOpenChange}
          actionsRef={internalActionsRef}
          {...props}
        />
      </OverlayOpenProvider>
    </AlertDialogActionsContext.Provider>
  );
}

export function AlertDialogTrigger(props: AlertDialogPrimitive.Trigger.Props): ReactElement {
  return <AlertDialogPrimitive.Trigger data-slot="alert-dialog-trigger" {...props} />;
}

export function AlertDialogPortal({
  children,
  keepMounted,
  ...props
}: AlertDialogPrimitive.Portal.Props): ReactElement {
  const { open } = useOverlayOpen();
  const actionsRef = useContext(AlertDialogActionsContext);
  const openRef = useRef(open);
  openRef.current = open;

  const handleExitComplete = useCallback((): void => {
    if (!openRef.current) {
      actionsRef?.current?.unmount();
    }
  }, [actionsRef]);

  if (keepMounted) {
    return (
      <KeepMountedPortalContext.Provider value={true}>
        <AlertDialogPrimitive.Portal keepMounted {...props}>
          {children}
        </AlertDialogPrimitive.Portal>
      </KeepMountedPortalContext.Provider>
    );
  }

  return (
    <KeepMountedPortalContext.Provider value={false}>
      <AnimatePresence onExitComplete={handleExitComplete}>
        {open ? (
          <AlertDialogPrimitive.Portal key="alert-dialog-portal" keepMounted {...props}>
            {children}
          </AlertDialogPrimitive.Portal>
        ) : null}
      </AnimatePresence>
    </KeepMountedPortalContext.Provider>
  );
}

export function AlertDialogOverlay({
  className,
  ...props
}: AlertDialogPrimitive.Backdrop.Props): ReactElement {
  const { open } = useOverlayOpen();
  const isKeepMounted = useContext(KeepMountedPortalContext);
  const fadeTransition = useRubricTransition(RUBRIC_MOTION.fade);
  const [isExited, setIsExited] = useState(!open);
  const openRef = useRef(open);
  openRef.current = open;

  if (open && isExited) {
    setIsExited(false);
  }
  const shouldHide = isKeepMounted && !open && isExited;
  const resolvedClassName: AlertDialogPrimitive.Backdrop.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(ALERT_OVERLAY_CLASS, className(state))
      : cn(ALERT_OVERLAY_CLASS, className);

  return (
    <AlertDialogPrimitive.Backdrop
      data-slot="alert-dialog-overlay"
      hidden={shouldHide}
      aria-hidden={!open || undefined}
      className={resolvedClassName}
      render={
        <motion.div
          initial={isKeepMounted ? false : { opacity: 0 }}
          animate={open ? { opacity: 1 } : { opacity: 0 }}
          exit={{ opacity: 0 }}
          transition={fadeTransition}
          style={open ? undefined : { pointerEvents: 'none' }}
          onAnimationComplete={() => {
            if (isKeepMounted && !openRef.current) {
              setIsExited(true);
            }
          }}
        />
      }
      {...props}
    />
  );
}

export function AlertDialogContent({
  className,
  children,
  ...props
}: AlertDialogPrimitive.Popup.Props): ReactElement {
  const { open } = useOverlayOpen();
  const actionsRef = useContext(AlertDialogActionsContext);
  const isKeepMounted = useContext(KeepMountedPortalContext);
  const snappyTransition = useRubricTransition(RUBRIC_MOTION.snappy);
  const [isExited, setIsExited] = useState(!open);
  const openRef = useRef(open);
  openRef.current = open;

  if (open && isExited) {
    setIsExited(false);
  }
  const shouldHide = isKeepMounted && !open && isExited;
  const resolvedClassName: AlertDialogPrimitive.Popup.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(ALERT_CONTENT_CLASS, className(state))
      : cn(ALERT_CONTENT_CLASS, className);

  const inner = (
    <>
      <AlertDialogOverlay />
      <AlertDialogPrimitive.Viewport
        data-slot="alert-dialog-viewport"
        hidden={shouldHide}
        className={ALERT_VIEWPORT_CLASS}
        style={open ? undefined : { pointerEvents: 'none' }}
      >
        <AlertDialogPrimitive.Popup
          data-slot="alert-dialog-content"
          hidden={shouldHide}
          inert={!open || undefined}
          className={resolvedClassName}
          render={
            <motion.div
              initial={isKeepMounted ? false : { opacity: 0, scale: 0.96, y: 6 }}
              animate={open ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.96, y: 6 }}
              exit={{ opacity: 0, scale: 0.96, y: 6 }}
              transition={snappyTransition}
              onAnimationComplete={() => {
                if (isKeepMounted && !openRef.current) {
                  setIsExited(true);
                  actionsRef?.current?.unmount();
                }
              }}
            />
          }
          {...props}
        >
          {children}
        </AlertDialogPrimitive.Popup>
      </AlertDialogPrimitive.Viewport>
    </>
  );

  return isKeepMounted ? inner : <AlertDialogPortal>{inner}</AlertDialogPortal>;
}

export function AlertDialogHeader({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="alert-dialog-header"
      className={cn('flex flex-col gap-1.5 text-start', className)}
      {...props}
    />
  );
}

export function AlertDialogFooter({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="alert-dialog-footer"
      className={cn('flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end', className)}
      {...props}
    />
  );
}

export function AlertDialogTitle({
  className,
  ...props
}: AlertDialogPrimitive.Title.Props): ReactElement {
  const resolvedClassName: AlertDialogPrimitive.Title.Props['className'] =
    typeof className === 'function'
      ? (state) => cn('text-base leading-none font-semibold tracking-tight', className(state))
      : cn('text-base leading-none font-semibold tracking-tight', className);

  return (
    <AlertDialogPrimitive.Title
      data-slot="alert-dialog-title"
      className={resolvedClassName}
      {...props}
    />
  );
}

export function AlertDialogDescription({
  className,
  ...props
}: AlertDialogPrimitive.Description.Props): ReactElement {
  const resolvedClassName: AlertDialogPrimitive.Description.Props['className'] =
    typeof className === 'function'
      ? (state) => cn('text-sm text-muted-foreground', className(state))
      : cn('text-sm text-muted-foreground', className);

  return (
    <AlertDialogPrimitive.Description
      data-slot="alert-dialog-description"
      className={resolvedClassName}
      {...props}
    />
  );
}

export type AlertDialogActionProps = AlertDialogPrimitive.Close.Props & {
  readonly variant?: ButtonProps['variant'];
  readonly size?: ButtonProps['size'];
};

export function AlertDialogAction({
  className,
  variant = 'default',
  size = 'default',
  ...props
}: AlertDialogActionProps): ReactElement {
  const classes = buttonVariants({ variant, size });
  const resolvedClassName: AlertDialogPrimitive.Close.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(classes, className(state))
      : cn(classes, className);

  return (
    <AlertDialogPrimitive.Close
      data-slot="alert-dialog-action"
      className={resolvedClassName}
      {...props}
    />
  );
}

export function AlertDialogCancel({
  className,
  variant = 'outline',
  size = 'default',
  ...props
}: AlertDialogActionProps): ReactElement {
  const classes = buttonVariants({ variant, size });
  const resolvedClassName: AlertDialogPrimitive.Close.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(classes, className(state))
      : cn(classes, className);

  return (
    <AlertDialogPrimitive.Close
      data-slot="alert-dialog-cancel"
      className={resolvedClassName}
      {...props}
    />
  );
}
