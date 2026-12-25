'use client';

import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip';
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

const TOOLTIP_CONTENT_CLASS = [
  'inline-flex w-fit max-w-xs items-center gap-1.5 rounded-md bg-foreground px-2.5 py-1.5 text-xs text-background shadow-sm outline-none',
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

export function TooltipProvider({
  delay = 0,
  ...props
}: TooltipPrimitive.Provider.Props): ReactElement {
  return <TooltipPrimitive.Provider delay={delay} {...props} />;
}

export function Tooltip<Payload = unknown>({
  open,
  defaultOpen,
  onOpenChange,
  ...props
}: TooltipPrimitive.Root.Props<Payload>): ReactElement {
  const [currentOpen, setCurrentOpen] = useControllableOpen({
    open,
    defaultOpen,
  });

  const handleOpenChange = useCallback<
    NonNullable<TooltipPrimitive.Root.Props<Payload>['onOpenChange']>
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
      <TooltipPrimitive.Root open={currentOpen} onOpenChange={handleOpenChange} {...props} />
    </OverlayOpenProvider>
  );
}

export function TooltipTrigger(props: TooltipPrimitive.Trigger.Props): ReactElement {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />;
}

export type TooltipContentProps = TooltipPrimitive.Popup.Props &
  Pick<TooltipPrimitive.Positioner.Props, 'align' | 'alignOffset' | 'side' | 'sideOffset'>;

export function TooltipContent({
  className,
  align = 'center',
  alignOffset = 0,
  side = 'top',
  sideOffset = 4,
  ...props
}: TooltipContentProps): ReactElement {
  const { open } = useOverlayOpen();
  const snappyTransition = useRubricTransition(RUBRIC_MOTION.snappy);
  const resolvedClassName: TooltipPrimitive.Popup.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(TOOLTIP_CONTENT_CLASS, className(state))
      : cn(TOOLTIP_CONTENT_CLASS, className);

  return (
    <AnimatePresence>
      {open ? (
        <TooltipPrimitive.Portal key="tooltip-portal" keepMounted>
          <TooltipPrimitive.Positioner
            data-slot="tooltip-positioner"
            align={align}
            alignOffset={alignOffset}
            side={side}
            sideOffset={sideOffset}
            className="z-50 outline-none data-[closed]:pointer-events-none"
          >
            <TooltipPrimitive.Popup
              data-slot="tooltip-content"
              role="tooltip"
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
          </TooltipPrimitive.Positioner>
        </TooltipPrimitive.Portal>
      ) : null}
    </AnimatePresence>
  );
}
