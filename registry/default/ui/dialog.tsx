'use client';

import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';
import { XIcon } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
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

const DIALOG_OVERLAY_CLASS =
  'fixed inset-0 z-50 bg-[oklch(0_0_0_/_45%)] dark:bg-[oklch(0_0_0_/_65%)] supports-backdrop-filter:backdrop-blur-xs data-[closed]:pointer-events-none';

const DIALOG_VIEWPORT_CLASS =
  'fixed inset-0 z-50 grid place-items-center overflow-y-auto p-4 data-[closed]:pointer-events-none';

const DIALOG_CONTENT_CLASS = [
  'relative grid w-full max-w-[calc(100%-2rem)] gap-4 rounded-xl border border-border bg-background p-5 text-sm text-foreground shadow-lg outline-none sm:max-w-md',
  'data-[closed]:pointer-events-none',
].join(' ');

type DialogProps<Payload = unknown> = DialogPrimitive.Root.Props<Payload>;

export function Dialog<Payload = unknown>({
  open,
  defaultOpen,
  onOpenChange,
  actionsRef,
  ...props
}: DialogProps<Payload>): ReactElement {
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

export function DialogTrigger(props: DialogPrimitive.Trigger.Props): ReactElement {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />;
}

export function DialogClose(props: DialogPrimitive.Close.Props): ReactElement {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}

export function DialogPortal({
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
        <DialogPrimitive.Portal key="dialog-portal" keepMounted {...props}>
          {children}
        </DialogPrimitive.Portal>
      ) : null}
    </AnimatePresence>
  );
}

export function DialogOverlay({
  className,
  ...props
}: DialogPrimitive.Backdrop.Props): ReactElement {
  const fadeTransition = useRubricTransition(RUBRIC_MOTION.fade);
  const resolvedClassName: DialogPrimitive.Backdrop.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(DIALOG_OVERLAY_CLASS, className(state))
      : cn(DIALOG_OVERLAY_CLASS, className);

  return (
    <DialogPrimitive.Backdrop
      data-slot="dialog-overlay"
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

export type DialogContentProps = DialogPrimitive.Popup.Props & {
  readonly showCloseButton?: boolean;
};

export function DialogContent({
  className,
  children,
  showCloseButton = true,
  ...props
}: DialogContentProps): ReactElement {
  const snappyTransition = useRubricTransition(RUBRIC_MOTION.snappy);
  const resolvedClassName: DialogPrimitive.Popup.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(DIALOG_CONTENT_CLASS, className(state))
      : cn(DIALOG_CONTENT_CLASS, className);

  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Viewport
        data-slot="dialog-viewport"
        hidden={false}
        className={DIALOG_VIEWPORT_CLASS}
      >
        <DialogPrimitive.Popup
          data-slot="dialog-content"
          hidden={false}
          className={resolvedClassName}
          render={
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 6 }}
              transition={snappyTransition}
            />
          }
          {...props}
        >
          {children}
          {showCloseButton ? (
            <DialogPrimitive.Close
              data-slot="dialog-close"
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
    </DialogPortal>
  );
}

export function DialogHeader({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="dialog-header"
      className={cn('flex flex-col gap-1.5 text-start', className)}
      {...props}
    />
  );
}

export type DialogFooterProps = ComponentProps<'div'> & {
  readonly showCloseButton?: boolean;
};

export function DialogFooter({
  className,
  children,
  showCloseButton = false,
  ...props
}: DialogFooterProps): ReactElement {
  return (
    <div
      data-slot="dialog-footer"
      className={cn('flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end', className)}
      {...props}
    >
      {children}
      {showCloseButton ? (
        <DialogClose render={<Button variant="outline" />}>Close</DialogClose>
      ) : null}
    </div>
  );
}

export function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props): ReactElement {
  const resolvedClassName: DialogPrimitive.Title.Props['className'] =
    typeof className === 'function'
      ? (state) => cn('text-base leading-none font-semibold tracking-tight', className(state))
      : cn('text-base leading-none font-semibold tracking-tight', className);

  return (
    <DialogPrimitive.Title data-slot="dialog-title" className={resolvedClassName} {...props} />
  );
}

export function DialogDescription({
  className,
  ...props
}: DialogPrimitive.Description.Props): ReactElement {
  const resolvedClassName: DialogPrimitive.Description.Props['className'] =
    typeof className === 'function'
      ? (state) => cn('text-sm text-muted-foreground', className(state))
      : cn('text-sm text-muted-foreground', className);

  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={resolvedClassName}
      {...props}
    />
  );
}
