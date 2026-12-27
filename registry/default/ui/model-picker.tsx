'use client';

import { AlertTriangleIcon, CheckIcon, ChevronDownIcon, LoaderCircleIcon } from 'lucide-react';
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
  type RefCallback,
} from 'react';
import { Button, type ButtonProps } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
  type PopoverContentProps,
} from '@/components/ui/popover';
import { SegmentedControl, SegmentedControlItem } from '@/components/ui/segmented-control';
import { useControllableOpen } from '@/lib/motion';
import { HoverGlideSurface, useHoverGlide } from '@/lib/motion-primitives/hover-glide';
import { cn } from '@/lib/utils';

type ClassNameProp<State> = string | ((state: State) => string | undefined) | undefined;

export type ModelPickerStatus = 'ready' | 'checking' | 'busy';

export interface ModelPickerEffortOption {
  readonly value: string;
  readonly label: string;
}

const DEFAULT_EFFORT_OPTIONS: readonly ModelPickerEffortOption[] = [
  { value: 'off', label: 'Off' },
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

interface ModelPickerContextValue {
  readonly value: string;
  readonly selectModel: (next: string) => void;
  readonly effort: string;
  readonly setEffort: (next: string) => void;
  readonly open: boolean;
  readonly setOpen: (next: boolean) => void;
}

const ModelPickerContext = createContext<ModelPickerContextValue | null>(null);

function useModelPickerContext(name: string): ModelPickerContextValue {
  const ctx = useContext(ModelPickerContext);
  if (ctx === null) {
    throw new Error(`${name} must be used within a ModelPicker.`);
  }
  return ctx;
}

function mergeClassName<State>(
  base: string,
  className: ClassNameProp<State>,
): string | ((state: State) => string | undefined) {
  return typeof className === 'function'
    ? (state) => cn(base, className(state))
    : cn(base, className);
}

function assignRef<T>(target: Ref<T> | undefined, value: T | null): (() => void) | void {
  if (typeof target === 'function') {
    return target(value);
  }
  if (target !== undefined && target !== null) {
    target.current = value;
  }
  return undefined;
}

export interface ModelPickerProps {
  readonly value?: string;
  readonly defaultValue?: string;
  readonly onValueChange?: (value: string) => void;
  readonly effort?: string;
  readonly defaultEffort?: string;
  readonly onEffortChange?: (effort: string) => void;
  readonly open?: boolean;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly closeOnSelect?: boolean;
  readonly children?: ReactNode;
}

export function ModelPicker({
  value,
  defaultValue = '',
  onValueChange,
  effort,
  defaultEffort = 'medium',
  onEffortChange,
  open,
  defaultOpen,
  onOpenChange,
  closeOnSelect = true,
  children,
}: ModelPickerProps): ReactElement {
  const isValueControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState(defaultValue);
  const currentValue = isValueControlled ? value : internalValue;

  const isEffortControlled = effort !== undefined;
  const [internalEffort, setInternalEffort] = useState(defaultEffort);
  const currentEffort = isEffortControlled ? effort : internalEffort;

  const [currentOpen, setCurrentOpen] = useControllableOpen({ open, defaultOpen, onOpenChange });

  const selectModel = useCallback(
    (next: string): void => {
      if (!isValueControlled) {
        setInternalValue(next);
      }
      onValueChange?.(next);
      if (closeOnSelect) {
        setCurrentOpen(false);
      }
    },
    [closeOnSelect, isValueControlled, onValueChange, setCurrentOpen],
  );

  const setEffort = useCallback(
    (next: string): void => {
      if (!isEffortControlled) {
        setInternalEffort(next);
      }
      onEffortChange?.(next);
    },
    [isEffortControlled, onEffortChange],
  );

  const contextValue = useMemo<ModelPickerContextValue>(
    () => ({
      value: currentValue,
      selectModel,
      effort: currentEffort,
      setEffort,
      open: currentOpen,
      setOpen: setCurrentOpen,
    }),
    [currentEffort, currentOpen, currentValue, selectModel, setCurrentOpen, setEffort],
  );

  return (
    <ModelPickerContext.Provider value={contextValue}>
      <Popover open={currentOpen} onOpenChange={(nextOpen) => setCurrentOpen(nextOpen)}>
        {children}
      </Popover>
    </ModelPickerContext.Provider>
  );
}

export type ModelPickerTriggerProps = ButtonProps;

export function ModelPickerTrigger({
  variant = 'outline',
  size = 'sm',
  disabled,
  children,
  ...props
}: ModelPickerTriggerProps): ReactElement {
  return (
    <PopoverTrigger
      disabled={disabled}
      data-slot="model-picker-trigger"
      render={<Button disabled={disabled} variant={variant} size={size} {...props} />}
    >
      {children}
      <ChevronDownIcon aria-hidden="true" className="size-3.5 text-muted-foreground" />
    </PopoverTrigger>
  );
}

export type ModelPickerContentProps = PopoverContentProps;

export function ModelPickerContent({
  align = 'start',
  className,
  ...props
}: ModelPickerContentProps): ReactElement {
  return (
    <PopoverContent
      data-slot="model-picker-content"
      align={align}
      className={mergeClassName(
        'w-80 max-w-[min(20rem,var(--available-width))] gap-1.5 p-1.5',
        className,
      )}
      {...props}
    />
  );
}

export type ModelPickerListProps = ComponentProps<'div'>;

export function ModelPickerList({
  ref: externalRef,
  className,
  onKeyDown,
  children,
  ...props
}: ModelPickerListProps): ReactElement {
  const listRef = useRef<HTMLDivElement | null>(null);
  const {
    ref: glideRef,
    containerProps,
    surfaceProps,
  } = useHoverGlide({ itemSelector: '[data-slot="model-picker-item"]' });

  const mergedRef = useCallback<RefCallback<HTMLDivElement>>(
    (node) => {
      listRef.current = node;
      const cleanupInternal = glideRef(node);
      const cleanupExternal = assignRef(externalRef, node);
      return () => {
        listRef.current = null;
        if (typeof cleanupExternal === 'function') {
          cleanupExternal();
        } else {
          assignRef(externalRef, null);
        }
        if (typeof cleanupInternal === 'function') {
          cleanupInternal();
        } else {
          glideRef(null);
        }
      };
    },
    [externalRef, glideRef],
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    onKeyDown?.(event);
    if (event.defaultPrevented) {
      return;
    }

    const keys = ['ArrowDown', 'ArrowUp', 'Home', 'End'];
    if (!keys.includes(event.key) || listRef.current === null) {
      return;
    }

    const items = Array.from(
      listRef.current.querySelectorAll<HTMLButtonElement>(
        '[data-slot="model-picker-item"]:not(:disabled):not([aria-disabled="true"])',
      ),
    );
    if (items.length === 0) {
      return;
    }

    const activeIndex = items.findIndex((item) => item === document.activeElement);
    let nextIndex = 0;

    if (event.key === 'ArrowDown') {
      nextIndex = activeIndex === -1 ? 0 : (activeIndex + 1) % items.length;
    } else if (event.key === 'ArrowUp') {
      nextIndex = activeIndex <= 0 ? items.length - 1 : activeIndex - 1;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = items.length - 1;
    }

    const target = items[nextIndex];
    if (target !== undefined) {
      event.preventDefault();
      target.focus();
    }
  };

  return (
    <div
      ref={mergedRef}
      role="listbox"
      data-slot="model-picker-list"
      {...containerProps}
      onKeyDown={handleKeyDown}
      className={cn('group/glide relative isolate flex flex-col gap-0.5', className)}
      {...props}
    >
      <HoverGlideSurface {...surfaceProps} />
      {children}
    </div>
  );
}

export type ModelPickerItemProps = Omit<ComponentProps<'button'>, 'value' | 'onSelect'> & {
  readonly value: string;
  readonly status?: ModelPickerStatus;
  readonly statusText?: string;
  readonly onSelect?: (value: string) => void;
};

export function ModelPickerItem({
  value,
  status = 'ready',
  statusText,
  disabled = false,
  onSelect,
  onClick,
  type = 'button',
  className,
  children,
  ...props
}: ModelPickerItemProps): ReactElement {
  const ctx = useModelPickerContext('ModelPickerItem');
  const selected = ctx.value === value;

  return (
    <button
      role="option"
      data-slot="model-picker-item"
      data-status={status}
      data-selected={selected ? 'true' : undefined}
      type={type}
      aria-selected={selected}
      disabled={disabled}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented && !disabled) {
          onSelect?.(value);
          ctx.selectModel(value);
        }
      }}
      className={cn(
        'relative z-10 flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-sm text-popover-foreground outline-none',
        'hover:bg-accent/50 group-data-[hover-glide=true]/glide:hover:bg-transparent',
        'focus-visible:bg-accent group-data-[hover-glide=true]/glide:focus-visible:bg-transparent',
        'focus-visible:ring-2 focus-visible:ring-ring/45',
        'disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    >
      <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1">{children}</span>
      <span className="flex shrink-0 items-center gap-1.5">
        {status === 'checking' && (
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            <LoaderCircleIcon
              aria-hidden="true"
              className="size-3.5 animate-spin motion-reduce:animate-none"
            />
            {statusText !== undefined && <span>{statusText}</span>}
          </span>
        )}
        {status === 'busy' && (
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            <AlertTriangleIcon aria-hidden="true" className="size-3.5 text-warning" />
            {statusText !== undefined && <span>{statusText}</span>}
          </span>
        )}
        <span className="inline-flex size-3.5 items-center justify-center">
          {selected && <CheckIcon aria-hidden="true" className="size-3.5 text-foreground" />}
        </span>
      </span>
    </button>
  );
}

export type ModelPickerMetricProps = Omit<ComponentProps<'div'>, 'children'> & {
  readonly label: string;
  readonly value: number;
  readonly max?: number;
};

export function ModelPickerMetric({
  label,
  value,
  max = 5,
  className,
  ...props
}: ModelPickerMetricProps): ReactElement {
  const safeMax = Math.max(1, Math.round(max));
  const clamped = Math.max(0, Math.min(safeMax, Math.round(value)));

  return (
    <div
      data-slot="model-picker-metric"
      className={cn('inline-flex items-center gap-1.5 text-xs text-muted-foreground', className)}
      {...props}
    >
      <span>{label}</span>
      <span
        role="img"
        aria-label={`${label}: ${clamped} of ${safeMax}`}
        className="inline-flex items-center gap-0.5"
      >
        {Array.from({ length: safeMax }, (_, index) => (
          <span
            key={index}
            aria-hidden="true"
            className={cn(
              'h-1.5 w-2.5 rounded-[1px]',
              index < clamped ? 'bg-foreground' : 'bg-foreground/15',
            )}
          />
        ))}
      </span>
    </div>
  );
}

export interface ModelPickerEffortProps {
  readonly options?: readonly ModelPickerEffortOption[];
  readonly label?: string;
  readonly className?: string;
}

export function ModelPickerEffort({
  options = DEFAULT_EFFORT_OPTIONS,
  label = 'Reasoning effort',
  className,
}: ModelPickerEffortProps): ReactElement {
  const ctx = useModelPickerContext('ModelPickerEffort');

  return (
    <div
      data-slot="model-picker-effort"
      className={cn('flex flex-col gap-1.5 border-t border-border px-1.5 pt-2 pb-1', className)}
    >
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <SegmentedControl<string>
        size="xs"
        fullWidth
        aria-label={label}
        value={ctx.effort}
        onValueChange={(next) => {
          ctx.setEffort(next);
        }}
      >
        {options.map((option) => (
          <SegmentedControlItem<string> key={option.value} value={option.value}>
            {option.label}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
    </div>
  );
}

export function ModelPickerNote({ className, ...props }: ComponentProps<'p'>): ReactElement {
  return (
    <p
      data-slot="model-picker-note"
      className={cn(
        'border-t border-border px-2 pt-1.5 pb-1 text-xs text-muted-foreground',
        className,
      )}
      {...props}
    />
  );
}
