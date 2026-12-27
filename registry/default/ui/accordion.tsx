'use client';

import { Accordion as AccordionPrimitive } from '@base-ui/react/accordion';
import { ChevronDownIcon } from 'lucide-react';
import { motion } from 'motion/react';
import type { ReactElement } from 'react';
import { RUBRIC_MOTION, useRubricTransition } from '@/lib/motion';
import { cn } from '@/lib/utils';

export function Accordion<Value = unknown>({
  className,
  ...props
}: AccordionPrimitive.Root.Props<Value>): ReactElement {
  const resolvedClassName: AccordionPrimitive.Root.Props<Value>['className'] =
    typeof className === 'function'
      ? (state) => cn('flex w-full flex-col divide-y divide-border', className(state))
      : cn('flex w-full flex-col divide-y divide-border', className);

  return <AccordionPrimitive.Root data-slot="accordion" className={resolvedClassName} {...props} />;
}

export function AccordionItem({
  className,
  ...props
}: AccordionPrimitive.Item.Props): ReactElement {
  const resolvedClassName: AccordionPrimitive.Item.Props['className'] =
    typeof className === 'function'
      ? (state) => cn('min-w-0', className(state))
      : cn('min-w-0', className);

  return (
    <AccordionPrimitive.Item data-slot="accordion-item" className={resolvedClassName} {...props} />
  );
}

export function AccordionTrigger({
  className,
  children,
  ...props
}: AccordionPrimitive.Trigger.Props): ReactElement {
  const baseClass = [
    'flex flex-1 cursor-pointer items-center justify-between gap-4 py-3.5 text-left text-sm font-medium text-foreground outline-none',
    'transition-[color] duration-[var(--duration-fast)] ease-[var(--ease-out)]',
    'hover:underline focus-visible:ring-2 focus-visible:ring-ring/45 rounded-xs',
    'disabled:cursor-not-allowed disabled:opacity-50',
    '[&[data-panel-open]>svg]:rotate-180',
  ].join(' ');
  const resolvedClassName: AccordionPrimitive.Trigger.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(baseClass, className(state))
      : cn(baseClass, className);

  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={resolvedClassName}
        {...props}
      >
        {children}
        <ChevronDownIcon
          aria-hidden="true"
          className="size-4 shrink-0 text-muted-foreground transition-[transform] duration-[var(--duration-fast)] ease-[var(--ease-out)]"
        />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

export function AccordionContent({
  className,
  children,
  ...props
}: AccordionPrimitive.Panel.Props): ReactElement {
  const snappyTransition = useRubricTransition(RUBRIC_MOTION.snappy);
  const fadeTransition = useRubricTransition(RUBRIC_MOTION.fade);
  const resolvedClassName: AccordionPrimitive.Panel.Props['className'] =
    typeof className === 'function'
      ? (state) => cn('overflow-hidden text-sm text-muted-foreground', className(state))
      : cn('overflow-hidden text-sm text-muted-foreground', className);

  return (
    <AccordionPrimitive.Panel
      data-slot="accordion-content"
      keepMounted
      className={resolvedClassName}
      render={(panelProps, state) => {
        const {
          onDrag: _onDrag,
          onDragStart: _onDragStart,
          onDragEnd: _onDragEnd,
          onAnimationStart: _onAnimationStart,
          hidden: _hidden,
          ...rest
        } = panelProps;
        return (
          <motion.div
            {...rest}
            initial={false}
            animate={state.open ? { height: 'auto', opacity: 1 } : { height: 0, opacity: 0 }}
            transition={{ height: snappyTransition, opacity: fadeTransition }}
            aria-hidden={!state.open || undefined}
            inert={!state.open || undefined}
            style={{ overflow: 'hidden' }}
          >
            <div className="pb-4">{children}</div>
          </motion.div>
        );
      }}
      {...props}
    />
  );
}
