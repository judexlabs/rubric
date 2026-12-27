'use client';

import { Toolbar } from '@base-ui/react/toolbar';
import {
  AlertCircleIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CopyIcon,
  ThumbsDownIcon,
  ThumbsUpIcon,
} from 'lucide-react';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
} from 'react';
import { Button, type ButtonProps } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
  type PopoverContentProps,
} from '@/components/ui/popover';
import { RollingNumber, SwapIcon } from '@/lib/motion-primitives/swap';
import { cn } from '@/lib/utils';

type ClassNameProp<S> = string | ((state: S) => string | undefined) | undefined;
type CopyStatus = 'idle' | 'copied' | 'error';

export type MessageFeedbackValue = 'up' | 'down' | null;

export interface MessageFeedbackPayload {
  readonly value: 'up' | 'down';
  readonly reasons: readonly string[];
  readonly comment: string;
}

export interface MessageFeedbackContextValue {
  readonly value: MessageFeedbackValue;
  readonly setValue: (next: MessageFeedbackValue) => void;
  readonly reasons: readonly string[];
  readonly toggleReason: (reason: string) => void;
  readonly comment: string;
  readonly setComment: (next: string) => void;
  readonly openPopover: boolean;
  readonly setOpenPopover: (next: boolean) => void;
  readonly submitFeedback: () => void;
}

const MessageFeedbackContext = createContext<MessageFeedbackContextValue | null>(null);

export function useMessageFeedback(name = 'useMessageFeedback'): MessageFeedbackContextValue {
  const ctx = useContext(MessageFeedbackContext);
  if (ctx === null) throw new Error(`${name} must be used within a MessageFeedback.`);
  return ctx;
}

function mergeCn<S>(base: string, cls: ClassNameProp<S>): string | ((s: S) => string | undefined) {
  return typeof cls === 'function' ? (state) => cn(base, cls(state)) : cn(base, cls);
}

function useControllableField<T>(value: T | undefined, initial: T, onChange?: (next: T) => void) {
  const isControlled = value !== undefined;
  const [internal, setInternal] = useState(initial);
  const set = useCallback(
    (next: T) => {
      if (!isControlled) setInternal(next);
      onChange?.(next);
    },
    [isControlled, onChange],
  );
  return [isControlled ? value : internal, set] as const;
}

const COPY_ICON: Record<CopyStatus, ReactElement> = {
  idle: <CopyIcon aria-hidden="true" />,
  copied: <CheckIcon aria-hidden="true" />,
  error: <AlertCircleIcon aria-hidden="true" className="text-destructive" />,
};

export type MessageActionsProps = Toolbar.Root.Props;

export function MessageActions({ className, ...props }: MessageActionsProps): ReactElement {
  return (
    <Toolbar.Root
      data-slot="message-actions"
      className={mergeCn('flex flex-wrap items-center gap-0.5', className)}
      {...props}
    />
  );
}

export type MessageActionProps = Omit<ButtonProps, 'render'> & {
  readonly focusableWhenDisabled?: boolean;
  readonly 'data-slot'?: string;
};

export function MessageAction({
  variant = 'ghost',
  size = 'icon-xs',
  type = 'button',
  disabled,
  focusableWhenDisabled,
  'data-slot': dataSlot = 'message-action',
  className,
  children,
  ...props
}: MessageActionProps): ReactElement {
  return (
    <Toolbar.Button
      disabled={disabled}
      focusableWhenDisabled={focusableWhenDisabled}
      {...props}
      render={(tp) => (
        <Button
          {...tp}
          data-slot={dataSlot}
          type={type}
          variant={variant}
          size={size}
          className={mergeCn(tp.className ?? '', className)}
        >
          {children}
        </Button>
      )}
    />
  );
}

export type MessageActionCopyProps = Omit<MessageActionProps, 'children'> & {
  readonly text: string;
  readonly label?: string;
  readonly copiedLabel?: string;
  readonly errorLabel?: string;
  readonly writeText?: (value: string) => Promise<void>;
  readonly resetDelay?: number;
};

export function MessageActionCopy({
  text,
  label = 'Copy response',
  copiedLabel = 'Copied',
  errorLabel = 'Copy failed',
  writeText,
  resetDelay = 1600,
  onClick,
  ...props
}: MessageActionCopyProps): ReactElement {
  const [status, setStatus] = useState<CopyStatus>('idle');
  const [tick, setTick] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
  }, []);

  const recordResult = useCallback(
    (next: CopyStatus) => {
      if (!mountedRef.current) return;
      setStatus(next);
      setTick((prev) => !prev);
      if (timerRef.current !== null) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        if (mountedRef.current) setStatus('idle');
      }, resetDelay);
    },
    [resetDelay],
  );

  const handleCopy = useCallback(async (): Promise<void> => {
    try {
      if (writeText !== undefined) await writeText(text);
      else if (typeof navigator !== 'undefined' && navigator.clipboard !== undefined)
        await navigator.clipboard.writeText(text);
      else throw new Error('Clipboard API unavailable');
      recordResult('copied');
    } catch {
      recordResult('error');
    }
  }, [recordResult, text, writeText]);

  const activeLabel = status === 'copied' ? copiedLabel : status === 'error' ? errorLabel : label;
  const announcement = status === 'idle' ? '' : `${activeLabel}${tick ? '\u00A0' : ''}`;

  return (
    <>
      <MessageAction
        {...props}
        data-slot="message-action-copy"
        data-copy-status={status}
        aria-label={activeLabel}
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented) void handleCopy();
        }}
      >
        <SwapIcon swapKey={status}>{COPY_ICON[status]}</SwapIcon>
      </MessageAction>
      <span className="sr-only" role="status" aria-live="polite">
        {announcement}
      </span>
    </>
  );
}

export type MessageVersionsProps = Omit<ComponentProps<'div'>, 'children'> & {
  readonly value: number;
  readonly total: number;
  readonly onValueChange: (next: number) => void;
  readonly previousLabel?: string;
  readonly nextLabel?: string;
};

export function MessageVersions({
  value,
  total,
  onValueChange,
  previousLabel = 'Previous version',
  nextLabel = 'Next version',
  className,
  ...props
}: MessageVersionsProps): ReactElement {
  const max = Math.max(1, total);
  const step = (d: number) => onValueChange(Math.min(max, Math.max(1, value + d)));
  return (
    <div
      data-slot="message-versions"
      role="group"
      aria-label={`Version ${value} of ${max}`}
      className={cn('inline-flex items-center gap-0.5 text-xs text-muted-foreground', className)}
      {...props}
    >
      <MessageAction
        aria-label={previousLabel}
        disabled={value <= 1}
        focusableWhenDisabled={false}
        onClick={() => value > 1 && step(-1)}
      >
        <ChevronLeftIcon aria-hidden="true" />
      </MessageAction>
      <span className="rubric-numeric inline-flex items-center gap-0.5 px-1 text-foreground">
        <RollingNumber value={value} />
        <span aria-hidden="true" className="text-muted-foreground">
          /
        </span>
        <span className="text-muted-foreground">{max}</span>
      </span>
      <MessageAction
        aria-label={nextLabel}
        disabled={value >= max}
        focusableWhenDisabled={false}
        onClick={() => value < max && step(1)}
      >
        <ChevronRightIcon aria-hidden="true" />
      </MessageAction>
    </div>
  );
}

export interface MessageFeedbackProps {
  readonly value?: MessageFeedbackValue;
  readonly defaultValue?: MessageFeedbackValue;
  readonly onValueChange?: (value: MessageFeedbackValue) => void;
  readonly comment?: string;
  readonly onCommentChange?: (comment: string) => void;
  readonly onFeedbackSubmit?: (payload: MessageFeedbackPayload) => void;
  readonly children?: ReactNode;
}

export function MessageFeedback({
  value,
  defaultValue = null,
  onValueChange,
  comment,
  onCommentChange,
  onFeedbackSubmit,
  children,
}: MessageFeedbackProps): ReactElement {
  const [current, setValue] = useControllableField(value, defaultValue, onValueChange);
  const [currentComment, setComment] = useControllableField(comment, '', onCommentChange);
  const [reasons, setReasons] = useState<readonly string[]>([]);
  const [openPopover, setOpenPopover] = useState(false);
  const toggleReason = useCallback(
    (r: string) => setReasons((p) => (p.includes(r) ? p.filter((x) => x !== r) : [...p, r])),
    [],
  );
  const submitFeedback = useCallback(() => {
    onFeedbackSubmit?.({ value: 'down', reasons, comment: currentComment });
    setValue('down');
    setOpenPopover(false);
    setReasons([]);
    setComment('');
  }, [currentComment, onFeedbackSubmit, reasons, setComment, setValue]);

  const ctx = useMemo<MessageFeedbackContextValue>(
    () => ({
      value: current,
      setValue,
      reasons,
      toggleReason,
      comment: currentComment,
      setComment,
      openPopover,
      setOpenPopover,
      submitFeedback,
    }),
    [
      current,
      currentComment,
      openPopover,
      reasons,
      setComment,
      setValue,
      submitFeedback,
      toggleReason,
    ],
  );

  return (
    <MessageFeedbackContext.Provider value={ctx}>
      <Popover
        open={openPopover}
        onOpenChange={(open) => {
          setOpenPopover(open);
          if (open) setValue('down');
        }}
      >
        {children}
      </Popover>
    </MessageFeedbackContext.Provider>
  );
}

export type MessageFeedbackTriggerProps = Omit<MessageActionProps, 'aria-pressed'> & {
  readonly sentiment: 'up' | 'down';
  readonly label?: string;
};

export function MessageFeedbackTrigger({
  sentiment,
  label,
  variant = 'ghost',
  size = 'icon-xs',
  type = 'button',
  disabled,
  focusableWhenDisabled,
  className,
  children,
  ...props
}: MessageFeedbackTriggerProps): ReactElement {
  const ctx = useMessageFeedback('MessageFeedbackTrigger');
  const pressed = ctx.value === sentiment;
  const resolvedLabel =
    label ?? props['aria-label'] ?? (sentiment === 'up' ? 'Good response' : 'Needs improvement');
  const icon =
    sentiment === 'up' ? (
      <ThumbsUpIcon aria-hidden="true" />
    ) : (
      <ThumbsDownIcon aria-hidden="true" />
    );

  const renderBtn = (tp: ComponentProps<'button'>): ReactElement => (
    <Button
      {...tp}
      data-slot="message-feedback-trigger"
      data-sentiment={sentiment}
      data-pressed={pressed ? 'true' : undefined}
      type={type}
      variant={variant}
      size={size}
      className={mergeCn(cn(pressed && 'bg-accent text-foreground', tp.className), className)}
    >
      {children ?? icon}
    </Button>
  );

  if (sentiment === 'up') {
    return (
      <Toolbar.Button
        disabled={disabled}
        focusableWhenDisabled={focusableWhenDisabled}
        aria-label={resolvedLabel}
        aria-pressed={pressed}
        {...props}
        onClick={(e) => {
          props.onClick?.(e);
          if (!e.defaultPrevented) {
            ctx.setValue(pressed ? null : 'up');
            ctx.setOpenPopover(false);
          }
        }}
        render={renderBtn}
      />
    );
  }

  return (
    <PopoverTrigger
      disabled={disabled}
      {...props}
      render={(trigProps) => (
        <Toolbar.Button
          {...trigProps}
          focusableWhenDisabled={focusableWhenDisabled}
          aria-label={resolvedLabel}
          aria-pressed={pressed}
          render={renderBtn}
        />
      )}
    />
  );
}

export type MessageFeedbackContentProps = PopoverContentProps;

export function MessageFeedbackContent({
  className,
  ...props
}: MessageFeedbackContentProps): ReactElement {
  return (
    <PopoverContent
      data-slot="message-feedback-content"
      className={mergeCn('w-72 gap-2.5 p-3', className)}
      {...props}
    />
  );
}

export type MessageFeedbackReasonProps = Omit<ComponentProps<'button'>, 'value'> & {
  readonly value: string;
};

export function MessageFeedbackReason({
  value,
  type = 'button',
  className,
  onClick,
  ...props
}: MessageFeedbackReasonProps): ReactElement {
  const ctx = useMessageFeedback('MessageFeedbackReason');
  const selected = ctx.reasons.includes(value);
  return (
    <button
      data-slot="message-feedback-reason"
      data-selected={selected ? 'true' : undefined}
      type={type}
      aria-pressed={selected}
      className={cn(
        'inline-flex cursor-pointer items-center rounded-full border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground transition-[color,background-color,border-color] duration-[var(--duration-fast)] ease-[var(--ease-out)] hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/45 focus-visible:outline-none aria-pressed:border-foreground aria-pressed:bg-accent aria-pressed:text-foreground',
        className,
      )}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) ctx.toggleReason(value);
      }}
      {...props}
    />
  );
}

export type MessageFeedbackSubmitProps = ButtonProps;

export function MessageFeedbackSubmit({
  type = 'button',
  variant = 'default',
  size = 'sm',
  onClick,
  ...props
}: MessageFeedbackSubmitProps): ReactElement {
  const ctx = useMessageFeedback('MessageFeedbackSubmit');
  return (
    <Button
      data-slot="message-feedback-submit"
      type={type}
      variant={variant}
      size={size}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) ctx.submitFeedback();
      }}
      {...props}
    />
  );
}
