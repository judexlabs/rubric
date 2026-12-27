'use client';

import { ArrowUpIcon, SquareIcon } from 'lucide-react';
import {
  Children,
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type FormEvent,
  type KeyboardEvent,
  type ReactElement,
  type Ref,
} from 'react';
import { Button, type ButtonProps } from '@/components/ui/button';
import { AutoHeight } from '@/lib/motion-primitives/auto-height';
import { SwapIcon } from '@/lib/motion-primitives/swap';
import { cn } from '@/lib/utils';

interface ComposerContextValue {
  readonly value: string;
  readonly setValue: (next: string) => void;
  readonly submit: () => void;
  readonly busy: boolean;
  readonly onStop?: () => void;
  readonly disabled: boolean;
  readonly canSubmit: boolean;
}

const ComposerContext = createContext<ComposerContextValue | null>(null);

function useComposerContext(componentName: string): ComposerContextValue {
  const context = useContext(ComposerContext);
  if (context === null) {
    throw new Error(`${componentName} must be used within a Composer.`);
  }
  return context;
}

function assignRef<T>(ref: Ref<T> | undefined, value: T | null): void {
  if (typeof ref === 'function') {
    ref(value);
  } else if (ref !== undefined && ref !== null) {
    ref.current = value;
  }
}

export interface ComposerProps extends Omit<ComponentProps<'form'>, 'onSubmit'> {
  readonly value?: string;
  readonly defaultValue?: string;
  readonly onValueChange?: (value: string) => void;
  readonly onSubmit: (value: string) => void;
  readonly busy?: boolean;
  readonly onStop?: () => void;
  readonly disabled?: boolean;
}

export function Composer({
  value,
  defaultValue = '',
  onValueChange,
  onSubmit,
  busy = false,
  onStop,
  disabled = false,
  className,
  children,
  ...props
}: ComposerProps): ReactElement {
  const isControlled = value !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
  const currentValue = isControlled ? value : uncontrolledValue;
  const canSubmit = !busy && !disabled && currentValue.trim().length > 0;

  const setValue = useCallback(
    (next: string): void => {
      if (!isControlled) {
        setUncontrolledValue(next);
      }
      onValueChange?.(next);
    },
    [isControlled, onValueChange],
  );

  const submit = useCallback((): void => {
    if (busy || disabled || currentValue.trim().length === 0) {
      return;
    }
    onSubmit(currentValue);
    if (!isControlled) {
      setUncontrolledValue('');
    }
  }, [busy, currentValue, disabled, isControlled, onSubmit]);

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>): void => {
      event.preventDefault();
      submit();
    },
    [submit],
  );

  const contextValue = useMemo<ComposerContextValue>(
    () => ({
      value: currentValue,
      setValue,
      submit,
      busy,
      onStop,
      disabled,
      canSubmit,
    }),
    [busy, canSubmit, currentValue, disabled, onStop, setValue, submit],
  );

  return (
    <ComposerContext.Provider value={contextValue}>
      <form
        data-slot="composer"
        data-busy={busy ? '' : undefined}
        data-disabled={disabled ? '' : undefined}
        onSubmit={handleSubmit}
        className={cn(
          'flex w-full min-w-0 flex-col rounded-xl border border-border bg-card shadow-xs',
          'transition-[border-color,box-shadow] duration-[var(--duration-fast)] ease-[var(--ease-out)]',
          'focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/45',
          disabled && 'opacity-60',
          className,
        )}
        {...props}
      >
        {children}
      </form>
    </ComposerContext.Provider>
  );
}

export function ComposerAttachments({
  className,
  children,
  ...props
}: ComponentProps<'div'>): ReactElement {
  const hasChildren = Children.toArray(children).length > 0;

  return (
    <AutoHeight>
      <div
        data-slot="composer-attachments"
        className={cn(hasChildren && 'flex flex-wrap gap-2 px-3 pt-3', className)}
        {...props}
      >
        {children}
      </div>
    </AutoHeight>
  );
}

export function ComposerInput({
  className,
  disabled: inputDisabled,
  onChange,
  onKeyDown,
  ref,
  rows = 1,
  ...props
}: ComponentProps<'textarea'>): ReactElement {
  const context = useComposerContext('ComposerInput');
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const isDisabled = Boolean(inputDisabled) || context.disabled;

  const handleRef = useCallback(
    (node: HTMLTextAreaElement | null): void => {
      textareaRef.current = node;
      assignRef(ref, node);
    },
    [ref],
  );

  useLayoutEffect(() => {
    const node = textareaRef.current;
    if (node === null) {
      return;
    }
    node.style.height = 'auto';
    if (node.scrollHeight > 0) {
      node.style.height = `${node.scrollHeight}px`;
    }
  }, [context.value]);

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>): void => {
    onKeyDown?.(event);
    if (event.defaultPrevented) {
      return;
    }
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      if (context.canSubmit) {
        context.submit();
      }
    }
  };

  return (
    <textarea
      ref={handleRef}
      data-slot="composer-input"
      rows={rows}
      value={context.value}
      disabled={isDisabled}
      onChange={(event) => {
        onChange?.(event);
        if (!event.defaultPrevented) {
          context.setValue(event.target.value);
        }
      }}
      onKeyDown={handleKeyDown}
      className={cn(
        'rubric-scroll max-h-48 min-h-12 w-full resize-none overflow-y-auto bg-transparent px-3.5 py-3 text-sm leading-relaxed text-foreground outline-none',
        'placeholder:text-muted-foreground disabled:cursor-not-allowed',
        className,
      )}
      {...props}
    />
  );
}

export function ComposerFooter({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="composer-footer"
      className={cn('flex flex-wrap items-center justify-between gap-2 px-2.5 pb-2.5', className)}
      {...props}
    />
  );
}

export function ComposerTools({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="composer-tools"
      className={cn('flex flex-wrap items-center gap-1', className)}
      {...props}
    />
  );
}

export function ComposerActions({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="composer-actions"
      className={cn('flex shrink-0 items-center gap-1', className)}
      {...props}
    />
  );
}

export interface ComposerSubmitProps extends ButtonProps {
  readonly busy?: boolean;
  readonly onStop?: () => void;
  readonly sendLabel?: string;
  readonly stopLabel?: string;
}

export function ComposerSubmit({
  className,
  size = 'icon-sm',
  variant = 'default',
  busy: localBusy,
  onStop: localOnStop,
  disabled: localDisabled,
  sendLabel = 'Send message',
  stopLabel = 'Stop generating',
  onClick,
  children,
  ...props
}: ComposerSubmitProps): ReactElement {
  const context = useComposerContext('ComposerSubmit');
  const isBusy = localBusy ?? context.busy;
  const stopHandler = localOnStop ?? context.onStop;
  const isDisabled = Boolean(localDisabled) || context.disabled;
  const resolvedDisabled = isBusy ? isDisabled : isDisabled || !context.canSubmit;
  const resolvedClassName: ButtonProps['className'] =
    typeof className === 'function'
      ? (state) => cn('rounded-lg', className(state))
      : cn('rounded-lg', className);

  return (
    <Button
      data-slot="composer-submit"
      data-state={isBusy ? 'busy' : 'idle'}
      type={isBusy ? 'button' : 'submit'}
      size={size}
      variant={variant}
      disabled={resolvedDisabled}
      aria-label={isBusy ? stopLabel : sendLabel}
      className={resolvedClassName}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented && isBusy) {
          stopHandler?.();
        }
      }}
      {...props}
    >
      {children ?? (
        <SwapIcon swapKey={isBusy ? 'busy' : 'idle'}>
          {isBusy ? (
            <SquareIcon aria-hidden="true" className="size-3.5 fill-current" />
          ) : (
            <ArrowUpIcon aria-hidden="true" className="size-4" />
          )}
        </SwapIcon>
      )}
    </Button>
  );
}
