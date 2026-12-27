'use client';

import { PreviewCard as PreviewCardPrimitive } from '@base-ui/react/preview-card';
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
import { cn } from '@/lib/utils';

type FloatingSide = 'top' | 'bottom' | 'left' | 'right' | 'inline-start' | 'inline-end';

const HoverCardActionsContext =
  createContext<RefObject<PreviewCardPrimitive.Root.Actions | null> | null>(null);

const HOVER_CARD_CLASS = [
  'w-72 max-w-[min(18rem,var(--available-width))] max-h-[var(--available-height)] overflow-y-auto rounded-lg border border-border bg-popover p-4 text-sm text-popover-foreground shadow-md outline-none',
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

export function HoverCard<Payload = unknown>({
  open,
  defaultOpen,
  onOpenChange,
  actionsRef,
  ...props
}: PreviewCardPrimitive.Root.Props<Payload>): ReactElement {
  const internalActionsRef = useRef<PreviewCardPrimitive.Root.Actions | null>(null);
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
    NonNullable<PreviewCardPrimitive.Root.Props<Payload>['onOpenChange']>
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
    <HoverCardActionsContext.Provider value={internalActionsRef}>
      <OverlayOpenProvider open={currentOpen} setOpen={setCurrentOpen}>
        <PreviewCardPrimitive.Root
          open={currentOpen}
          onOpenChange={handleOpenChange}
          actionsRef={internalActionsRef}
          {...props}
        />
      </OverlayOpenProvider>
    </HoverCardActionsContext.Provider>
  );
}

export function HoverCardTrigger(props: PreviewCardPrimitive.Trigger.Props): ReactElement {
  return <PreviewCardPrimitive.Trigger data-slot="hover-card-trigger" {...props} />;
}

export type HoverCardContentProps = PreviewCardPrimitive.Popup.Props &
  Pick<PreviewCardPrimitive.Positioner.Props, 'align' | 'alignOffset' | 'side' | 'sideOffset'>;

export function HoverCardContent({
  className,
  align = 'center',
  alignOffset = 0,
  side = 'bottom',
  sideOffset = 6,
  ...props
}: HoverCardContentProps): ReactElement {
  const { open } = useOverlayOpen();
  const actionsRef = useContext(HoverCardActionsContext);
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

  const resolvedClassName: PreviewCardPrimitive.Popup.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(HOVER_CARD_CLASS, className(state))
      : cn(HOVER_CARD_CLASS, className);

  return (
    <AnimatePresence onExitComplete={handleExitComplete}>
      {open ? (
        <PreviewCardPrimitive.Portal key="hover-card-portal" keepMounted>
          <PreviewCardPrimitive.Positioner
            data-slot="hover-card-positioner"
            align={align}
            alignOffset={alignOffset}
            collisionPadding={8}
            side={side}
            sideOffset={sideOffset}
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
            <PreviewCardPrimitive.Popup
              data-slot="hover-card-content"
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
          </PreviewCardPrimitive.Positioner>
        </PreviewCardPrimitive.Portal>
      ) : null}
    </AnimatePresence>
  );
}
