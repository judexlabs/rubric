'use client';

import { Collapsible as CollapsiblePrimitive } from '@base-ui/react/collapsible';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, type ReactElement } from 'react';
import {
  OverlayOpenProvider,
  RUBRIC_MOTION,
  useControllableOpen,
  useOverlayOpen,
  useRubricTransition,
} from '@/lib/motion';
import { cn } from '@/lib/utils';

const COLLAPSIBLE_CONTENT_CLASS = 'overflow-hidden';

export function Collapsible({
  open,
  defaultOpen,
  onOpenChange,
  ...props
}: CollapsiblePrimitive.Root.Props): ReactElement {
  const [currentOpen, setCurrentOpen] = useControllableOpen({
    open,
    defaultOpen,
  });

  const handleOpenChange = useCallback<
    NonNullable<CollapsiblePrimitive.Root.Props['onOpenChange']>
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
      <CollapsiblePrimitive.Root
        data-slot="collapsible"
        open={currentOpen}
        onOpenChange={handleOpenChange}
        {...props}
      />
    </OverlayOpenProvider>
  );
}

export function CollapsibleTrigger(props: CollapsiblePrimitive.Trigger.Props): ReactElement {
  return <CollapsiblePrimitive.Trigger data-slot="collapsible-trigger" {...props} />;
}

export function CollapsibleContent({
  className,
  children,
  keepMounted,
  hiddenUntilFound,
  ...props
}: CollapsiblePrimitive.Panel.Props): ReactElement {
  const { open } = useOverlayOpen();
  const snappyTransition = useRubricTransition(RUBRIC_MOTION.snappy);
  const fadeTransition = useRubricTransition(RUBRIC_MOTION.fade);
  const resolvedClassName: CollapsiblePrimitive.Panel.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(COLLAPSIBLE_CONTENT_CLASS, className(state))
      : cn(COLLAPSIBLE_CONTENT_CLASS, className);

  if (keepMounted || hiddenUntilFound) {
    return (
      <CollapsiblePrimitive.Panel
        data-slot="collapsible-content"
        keepMounted={keepMounted}
        hiddenUntilFound={hiddenUntilFound}
        className={resolvedClassName}
        {...props}
      >
        <AnimatePresence initial={false}>
          {open ? (
            <motion.div
              key="collapsible-inner"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{
                height: snappyTransition,
                opacity: fadeTransition,
              }}
              className="overflow-hidden"
            >
              {children}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </CollapsiblePrimitive.Panel>
    );
  }

  return (
    <AnimatePresence initial={false}>
      {open ? (
        <CollapsiblePrimitive.Panel
          key="collapsible-panel"
          data-slot="collapsible-content"
          keepMounted
          hidden={false}
          className={resolvedClassName}
          render={
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{
                height: snappyTransition,
                opacity: fadeTransition,
              }}
            />
          }
          {...props}
        >
          {children}
        </CollapsiblePrimitive.Panel>
      ) : null}
    </AnimatePresence>
  );
}
