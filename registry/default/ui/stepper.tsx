'use client';

import { CheckIcon } from 'lucide-react';
import { motion } from 'motion/react';
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
} from 'react';
import { RUBRIC_MOTION, useRubricTransition } from '@/lib/motion';
import { AutoHeight } from '@/lib/motion-primitives/auto-height';
import { SwapIcon } from '@/lib/motion-primitives/swap';
import { cn } from '@/lib/utils';

export type StepperOrientation = 'horizontal' | 'vertical';
export type StepperStatus = 'complete' | 'active' | 'upcoming';

interface StepperContextValue {
  readonly activeStep: number;
  readonly maxReached: number;
  readonly orientation: StepperOrientation;
  readonly linear: boolean;
  readonly setStep: (step: number) => void;
}

interface StepperItemContextValue {
  readonly step: number;
  readonly status: StepperStatus;
  readonly disabled: boolean;
}

const StepperContext = createContext<StepperContextValue | null>(null);
const StepperItemContext = createContext<StepperItemContextValue | null>(null);

function useStepperContext(componentName: string): StepperContextValue {
  const context = useContext(StepperContext);
  if (context === null) {
    throw new Error(`${componentName} must be used within a Stepper.`);
  }
  return context;
}

function useStepperItemContext(componentName: string): StepperItemContextValue {
  const context = useContext(StepperItemContext);
  if (context === null) {
    throw new Error(`${componentName} must be used within a StepperItem.`);
  }
  return context;
}

function moveTriggerFocus(event: KeyboardEvent<HTMLButtonElement>): void {
  const list = event.currentTarget.closest('[data-slot="stepper-list"]');
  if (list === null) {
    return;
  }

  const triggers = Array.from(
    list.querySelectorAll<HTMLButtonElement>('[data-slot="stepper-trigger"]'),
  ).filter((trigger) => !trigger.disabled);

  if (triggers.length === 0) {
    return;
  }

  const currentIndex = triggers.indexOf(event.currentTarget);
  let targetIndex = -1;

  switch (event.key) {
    case 'ArrowRight':
    case 'ArrowDown':
      targetIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % triggers.length;
      break;
    case 'ArrowLeft':
    case 'ArrowUp':
      targetIndex =
        currentIndex === -1
          ? triggers.length - 1
          : (currentIndex - 1 + triggers.length) % triggers.length;
      break;
    case 'Home':
      targetIndex = 0;
      break;
    case 'End':
      targetIndex = triggers.length - 1;
      break;
    default:
      return;
  }

  const target = triggers[targetIndex];
  if (target !== undefined) {
    event.preventDefault();
    target.focus();
  }
}

export interface StepperProps extends Omit<ComponentProps<'div'>, 'defaultValue'> {
  readonly value?: number;
  readonly defaultValue?: number;
  readonly onValueChange?: (step: number) => void;
  readonly orientation?: StepperOrientation;
  readonly linear?: boolean;
}

export function Stepper({
  value,
  defaultValue = 0,
  onValueChange,
  orientation = 'horizontal',
  linear = false,
  className,
  children,
  ...props
}: StepperProps): ReactElement {
  const isControlled = value !== undefined;
  const [uncontrolledStep, setUncontrolledStep] = useState(defaultValue);
  const activeStep = isControlled ? value : uncontrolledStep;
  const [maxReached, setMaxReached] = useState(() => Math.max(defaultValue, activeStep));

  if (activeStep > maxReached) {
    setMaxReached(activeStep);
  }

  const setStep = useCallback(
    (nextStep: number): void => {
      if (linear && nextStep > maxReached) {
        return;
      }
      if (!isControlled) {
        setUncontrolledStep(nextStep);
      }
      setMaxReached((prev) => Math.max(prev, nextStep));
      onValueChange?.(nextStep);
    },
    [isControlled, linear, maxReached, onValueChange],
  );

  const contextValue = useMemo<StepperContextValue>(
    () => ({
      activeStep,
      maxReached,
      orientation,
      linear,
      setStep,
    }),
    [activeStep, linear, maxReached, orientation, setStep],
  );

  return (
    <StepperContext.Provider value={contextValue}>
      <div
        data-slot="stepper"
        data-orientation={orientation}
        className={cn('flex w-full min-w-0 flex-col gap-4', className)}
        {...props}
      >
        {children}
      </div>
    </StepperContext.Provider>
  );
}

export function StepperList({ className, ...props }: ComponentProps<'div'>): ReactElement {
  const { orientation } = useStepperContext('StepperList');

  return (
    <div
      role="list"
      data-slot="stepper-list"
      data-orientation={orientation}
      className={cn(
        orientation === 'horizontal'
          ? 'flex w-full min-w-0 items-center gap-2'
          : 'flex w-full min-w-0 flex-col gap-1',
        className,
      )}
      {...props}
    />
  );
}

export interface StepperItemProps extends ComponentProps<'div'> {
  readonly step: number;
  readonly completed?: boolean;
  readonly disabled?: boolean;
}

export function StepperItem({
  step,
  completed,
  disabled = false,
  className,
  children,
  ...props
}: StepperItemProps): ReactElement {
  const { activeStep, orientation } = useStepperContext('StepperItem');
  const isComplete = completed ?? step < activeStep;
  const status: StepperStatus = isComplete
    ? 'complete'
    : step === activeStep
      ? 'active'
      : 'upcoming';

  const itemContextValue = useMemo<StepperItemContextValue>(
    () => ({
      step,
      status,
      disabled,
    }),
    [disabled, status, step],
  );

  return (
    <StepperItemContext.Provider value={itemContextValue}>
      <div
        role="listitem"
        data-slot="stepper-item"
        data-status={status}
        data-orientation={orientation}
        data-disabled={disabled ? '' : undefined}
        className={cn(
          orientation === 'horizontal'
            ? 'flex shrink-0 items-center gap-2'
            : 'flex w-full min-w-0 flex-col gap-1',
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </StepperItemContext.Provider>
  );
}

export function StepperTrigger({
  className,
  type = 'button',
  disabled: buttonDisabled,
  onClick,
  onKeyDown,
  ...props
}: ComponentProps<'button'>): ReactElement {
  const { orientation, linear, maxReached, setStep } = useStepperContext('StepperTrigger');
  const item = useStepperItemContext('StepperTrigger');
  const isDisabled = Boolean(buttonDisabled) || item.disabled || (linear && item.step > maxReached);

  const handleClick = (event: MouseEvent<HTMLButtonElement>): void => {
    onClick?.(event);
    if (!event.defaultPrevented && !isDisabled) {
      setStep(item.step);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>): void => {
    onKeyDown?.(event);
    if (!event.defaultPrevented) {
      moveTriggerFocus(event);
    }
  };

  return (
    <button
      type={type}
      data-slot="stepper-trigger"
      data-status={item.status}
      data-orientation={orientation}
      aria-current={item.status === 'active' ? 'step' : undefined}
      disabled={isDisabled}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={cn(
        'group/step inline-flex cursor-pointer items-center gap-2.5 rounded-md px-1.5 py-1 text-left',
        'transition-[color,background-color,opacity] duration-[var(--duration-fast)] ease-[var(--ease-out)]',
        'outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/45 focus-visible:ring-offset-1 focus-visible:ring-offset-background',
        'disabled:cursor-not-allowed disabled:opacity-50',
        orientation === 'vertical' && 'w-full items-start py-1.5',
        className,
      )}
      {...props}
    />
  );
}

const INDICATOR_STATUS_CLASSES: Record<StepperStatus, string> = {
  complete: 'border-primary bg-primary text-primary-foreground',
  active: 'border-foreground bg-background text-foreground ring-2 ring-ring/25',
  upcoming: 'border-border bg-muted text-muted-foreground',
};

export function StepperIndicator({
  className,
  children,
  ...props
}: ComponentProps<'span'>): ReactElement {
  const item = useStepperItemContext('StepperIndicator');
  const isComplete = item.status === 'complete';

  return (
    <span
      data-slot="stepper-indicator"
      data-status={item.status}
      className={cn(
        'rubric-numeric flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-medium',
        'transition-[color,background-color,border-color,box-shadow] duration-[var(--duration-fast)] ease-[var(--ease-out)]',
        INDICATOR_STATUS_CLASSES[item.status],
        className,
      )}
      {...props}
    >
      <SwapIcon swapKey={isComplete ? 'complete' : `step-${item.step}`}>
        {children ??
          (isComplete ? <CheckIcon aria-hidden="true" className="size-3.5" /> : item.step + 1)}
      </SwapIcon>
    </span>
  );
}

export function StepperTitle({ className, ...props }: ComponentProps<'span'>): ReactElement {
  const item = useContext(StepperItemContext);

  return (
    <span
      data-slot="stepper-title"
      className={cn(
        'block text-sm leading-tight font-medium text-muted-foreground',
        item !== null && item.status !== 'upcoming' && 'text-foreground',
        className,
      )}
      {...props}
    />
  );
}

export function StepperDescription({ className, ...props }: ComponentProps<'span'>): ReactElement {
  return (
    <span
      data-slot="stepper-description"
      className={cn('block text-xs leading-normal text-muted-foreground', className)}
      {...props}
    />
  );
}

export interface StepperSeparatorProps extends ComponentProps<'div'> {
  readonly step?: number;
  readonly completed?: boolean;
}

export function StepperSeparator({
  step,
  completed,
  className,
  ...props
}: StepperSeparatorProps): ReactElement {
  const { activeStep, orientation } = useStepperContext('StepperSeparator');
  const item = useContext(StepperItemContext);
  const snappyTransition = useRubricTransition(RUBRIC_MOTION.snappy);
  const isComplete =
    completed ?? (step !== undefined ? step < activeStep : item?.status === 'complete');

  return (
    <div
      role="presentation"
      aria-hidden="true"
      data-slot="stepper-separator"
      data-orientation={orientation}
      data-status={isComplete ? 'complete' : 'upcoming'}
      className={cn(
        'relative overflow-hidden bg-border',
        orientation === 'horizontal' ? 'h-px min-w-4 flex-1' : 'ml-5 min-h-6 w-px',
        className,
      )}
      {...props}
    >
      <motion.span
        initial={false}
        animate={
          orientation === 'horizontal'
            ? { scaleX: isComplete ? 1 : 0 }
            : { scaleY: isComplete ? 1 : 0 }
        }
        transition={snappyTransition}
        className={cn(
          'absolute inset-0 bg-foreground',
          orientation === 'horizontal' ? 'origin-left' : 'origin-top',
        )}
      />
    </div>
  );
}

export interface StepperContentProps extends ComponentProps<'div'> {
  readonly step: number;
}

export function StepperContent({
  step,
  className,
  children,
  ...props
}: StepperContentProps): ReactElement | null {
  const { activeStep } = useStepperContext('StepperContent');
  const fadeTransition = useRubricTransition(RUBRIC_MOTION.fade);

  if (step !== activeStep) {
    return null;
  }

  return (
    <AutoHeight>
      <motion.div
        key={step}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0, transition: fadeTransition }}
      >
        <div
          data-slot="stepper-content"
          data-status="active"
          className={cn('text-sm text-foreground', className)}
          {...props}
        >
          {children}
        </div>
      </motion.div>
    </AutoHeight>
  );
}
