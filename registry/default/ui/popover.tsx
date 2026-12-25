'use client';

import { Popover as PopoverPrimitive } from '@base-ui/react/popover';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, type HTMLAttributes, type ReactElement } from 'react';
import {
  OverlayOpenProvider,
  RUBRIC_MOTION,
  useControllableOpen,
  useOverlayOpen,
  useRubricTransition,
} from '@/lib/motion';
import { cn } from '@/lib/utils';

type FloatingSide = 'top' | 'bottom' | 'left' | 'right' | 'inline-start' | 'inline-end';

const POPOVER_CONTENT_CLASS = [
  'flex w-72 flex-col gap-2.5 rounded-lg border border-border bg-popover p-3.5 text-sm text-popover-foreground shadow-md outline-none',
  'origin-[var(--transform-origin)]',
  'data-[closed]:pointer-events-none',
].join(' ');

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

export function Popover<Payload = unknown>({
  open,
  defaultOpen,
  onOpenChange,
  ...props
}: PopoverPrimitive.Root.Props<Payload>): ReactElement {
  const [currentOpen, setCurrentOpen] = useControllableOpen({
    open,
    defaultOpen,
  });

  const handleOpenChange = useCallback<
    NonNullable<PopoverPrimitive.Root.Props<Payload>['onOpenChange']>
  >(
    (nextOpen, eventDetails) => {
      onOpenChange?.(nextOpen, eventDetails);
      if (!eventDetails.isCanceled) {
        setCurrentOpen(nextOpen);
      }
    },
    [onOpenChange, setCurrentOpen],
  );

  return (
    <OverlayOpenProvider open={currentOpen} setOpen={setCurrentOpen}>
      <PopoverPrimitive.Root open={currentOpen} onOpenChange={handleOpenChange} {...props} />
    </OverlayOpenProvider>
  );
}

export function PopoverTrigger(props: PopoverPrimitive.Trigger.Props): ReactElement {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />;
}

export type PopoverContentProps = PopoverPrimitive.Popup.Props &
  Pick<PopoverPrimitive.Positioner.Props, 'align' | 'alignOffset' | 'side' | 'sideOffset'>;

export function PopoverContent({
  className,
  align = 'center',
  alignOffset = 0,
  side = 'bottom',
  sideOffset = 4,
  ...props
}: PopoverContentProps): ReactElement {
  const { open } = useOverlayOpen();
  const snappyTransition = useRubricTransition(RUBRIC_MOTION.snappy);
  const resolvedClassName: PopoverPrimitive.Popup.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(POPOVER_CONTENT_CLASS, className(state))
      : cn(POPOVER_CONTENT_CLASS, className);

  return (
    <AnimatePresence>
      {open ? (
        <PopoverPrimitive.Portal key="popover-portal" keepMounted>
          <PopoverPrimitive.Positioner
            data-slot="popover-positioner"
            align={align}
            alignOffset={alignOffset}
            side={side}
            sideOffset={sideOffset}
            className="z-50 outline-none data-[closed]:pointer-events-none"
          >
            <PopoverPrimitive.Popup
              data-slot="popover-content"
              className={resolvedClassName}
              render={(popupProps, state) => {
                const offset = getSideOffset(state.side);
                return (
                  <motion.div
                    {...omitMotionConflicts(popupProps)}
                    initial={{ opacity: 0, scale: 0.96, ...offset }}
                    animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, ...offset }}
                    transition={snappyTransition}
                  />
                );
              }}
              {...props}
            />
          </PopoverPrimitive.Positioner>
        </PopoverPrimitive.Portal>
      ) : null}
    </AnimatePresence>
  );
}

export function PopoverTitle({ className, ...props }: PopoverPrimitive.Title.Props): ReactElement {
  const resolvedClassName: PopoverPrimitive.Title.Props['className'] =
    typeof className === 'function'
      ? (state) => cn('text-sm leading-none font-semibold', className(state))
      : cn('text-sm leading-none font-semibold', className);

  return (
    <PopoverPrimitive.Title data-slot="popover-title" className={resolvedClassName} {...props} />
  );
}

export function PopoverDescription({
  className,
  ...props
}: PopoverPrimitive.Description.Props): ReactElement {
  const resolvedClassName: PopoverPrimitive.Description.Props['className'] =
    typeof className === 'function'
      ? (state) => cn('text-sm text-muted-foreground', className(state))
      : cn('text-sm text-muted-foreground', className);

  return (
    <PopoverPrimitive.Description
      data-slot="popover-description"
      className={resolvedClassName}
      {...props}
    />
  );
}

export function PopoverClose(props: PopoverPrimitive.Close.Props): ReactElement {
  return <PopoverPrimitive.Close data-slot="popover-close" {...props} />;
}
