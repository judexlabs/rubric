'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import { XIcon } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ComponentProps,
  type ReactElement,
} from 'react';
import { Button, type ButtonProps } from '@/components/ui/button';
import { RUBRIC_MOTION, useControllableOpen, useRubricTransition } from '@/lib/motion';
import { AutoHeight } from '@/lib/motion-primitives/auto-height';
import { cn } from '@/lib/utils';

interface BannerContextValue {
  readonly dismiss: () => void;
}

const BannerContext = createContext<BannerContextValue | null>(null);

const bannerVariants = cva(
  'flex w-full min-w-0 flex-wrap items-center gap-x-3 gap-y-2 border-b px-4 py-2.5 text-sm',
  {
    variants: {
      variant: {
        default:
          'border-border bg-background text-foreground [&_[data-slot=banner-icon]]:text-foreground',
        muted:
          'border-border bg-muted text-foreground [&_[data-slot=banner-icon]]:text-muted-foreground',
        success:
          'border-success/35 bg-success/10 text-foreground [&_[data-slot=banner-icon]]:text-success',
        warning:
          'border-warning/35 bg-warning/10 text-foreground [&_[data-slot=banner-icon]]:text-warning',
        destructive:
          'border-destructive/35 bg-destructive/10 text-destructive [&_[data-slot=banner-icon]]:text-destructive',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export interface BannerProps extends ComponentProps<'div'>, VariantProps<typeof bannerVariants> {
  readonly open?: boolean;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly undoLabel?: string;
  readonly onUndo?: () => void;
  readonly dismissedLabel?: string;
}

export function Banner({
  className,
  variant = 'default',
  open,
  defaultOpen = true,
  onOpenChange,
  undoLabel,
  onUndo,
  dismissedLabel = 'Banner dismissed.',
  role,
  children,
  ...props
}: BannerProps): ReactElement {
  const [isOpen, setOpen] = useControllableOpen({ open, defaultOpen, onOpenChange });
  const [wasDismissed, setWasDismissed] = useState(false);
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  if (prevIsOpen !== isOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen) {
      setWasDismissed(false);
    }
  }
  const enterTransition = useRubricTransition(RUBRIC_MOTION.fade);
  const exitTransition = useRubricTransition(RUBRIC_MOTION.exit);
  const resolvedVariant = variant ?? 'default';
  const resolvedRole =
    role ??
    (resolvedVariant === 'destructive' || resolvedVariant === 'warning' ? 'alert' : 'status');

  const dismiss = useCallback((): void => {
    setWasDismissed(true);
    setOpen(false);
  }, [setOpen]);

  const restore = useCallback((): void => {
    setWasDismissed(false);
    setOpen(true);
    onUndo?.();
  }, [onUndo, setOpen]);

  const closeUndo = useCallback((): void => {
    setWasDismissed(false);
  }, []);

  const contextValue = useMemo<BannerContextValue>(() => ({ dismiss }), [dismiss]);
  const showUndoStrip = !isOpen && undoLabel !== undefined && wasDismissed;

  return (
    <AutoHeight>
      <AnimatePresence initial={false} mode="wait">
        {isOpen ? (
          <motion.div
            key="banner-open"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: enterTransition }}
            exit={{ opacity: 0, transition: exitTransition }}
          >
            <BannerContext.Provider value={contextValue}>
              <div
                data-slot="banner"
                data-variant={resolvedVariant}
                role={resolvedRole}
                className={cn(bannerVariants({ variant: resolvedVariant }), className)}
                {...props}
              >
                {children}
              </div>
            </BannerContext.Provider>
          </motion.div>
        ) : showUndoStrip ? (
          <motion.div
            key="banner-undo"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: enterTransition }}
            exit={{ opacity: 0, transition: exitTransition }}
          >
            <div
              data-slot="banner-undo"
              role="status"
              className="flex w-full min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1.5 border-b border-border bg-muted/60 px-4 py-2 text-xs text-muted-foreground"
            >
              <span className="min-w-0 flex-1">{dismissedLabel}</span>
              <div className="flex shrink-0 items-center gap-1">
                <Button type="button" variant="ghost" size="xs" onClick={restore}>
                  {undoLabel}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Close dismissed banner"
                  onClick={closeUndo}
                >
                  <XIcon aria-hidden="true" className="size-3.5" />
                </Button>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </AutoHeight>
  );
}

export function BannerIcon({ className, ...props }: ComponentProps<'span'>): ReactElement {
  return (
    <span
      data-slot="banner-icon"
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  );
}

export function BannerContent({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="banner-content"
      className={cn('flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-0.5', className)}
      {...props}
    />
  );
}

export function BannerTitle({ className, ...props }: ComponentProps<'span'>): ReactElement {
  return (
    <span
      data-slot="banner-title"
      className={cn('font-medium tracking-[-0.01em]', className)}
      {...props}
    />
  );
}

export function BannerDescription({ className, ...props }: ComponentProps<'span'>): ReactElement {
  return (
    <span
      data-slot="banner-description"
      className={cn('text-sm text-muted-foreground', className)}
      {...props}
    />
  );
}

export function BannerActions({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="banner-actions"
      className={cn('flex shrink-0 flex-wrap items-center gap-1.5', className)}
      {...props}
    />
  );
}

export function BannerDismiss({
  className,
  type = 'button',
  variant = 'ghost',
  size = 'icon-xs',
  'aria-label': ariaLabel = 'Dismiss banner',
  onClick,
  children,
  ...props
}: ButtonProps): ReactElement {
  const context = useContext(BannerContext);

  const handleClick: NonNullable<ButtonProps['onClick']> = (event): void => {
    onClick?.(event);
    if (!event.defaultPrevented) {
      context?.dismiss();
    }
  };

  return (
    <Button
      type={type}
      variant={variant}
      size={size}
      data-slot="banner-dismiss"
      aria-label={ariaLabel}
      onClick={handleClick}
      className={className}
      {...props}
    >
      {children ?? <XIcon aria-hidden="true" className="size-3.5" />}
    </Button>
  );
}
