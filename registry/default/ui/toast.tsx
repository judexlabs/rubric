'use client';

import { Toast as ToastPrimitive } from '@base-ui/react/toast';
import { AlertTriangleIcon, CheckCircle2Icon, InfoIcon, OctagonXIcon, XIcon } from 'lucide-react';
import type { ReactElement } from 'react';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export const createToastManager = ToastPrimitive.createToastManager;
export const useToastManager = ToastPrimitive.useToastManager;
export const toast = createToastManager();

export function ToastProvider(props: ToastPrimitive.Provider.Props): ReactElement {
  return <ToastPrimitive.Provider {...props} />;
}

export function ToastPortal(props: ToastPrimitive.Portal.Props): ReactElement {
  return <ToastPrimitive.Portal {...props} />;
}

export function ToastViewport({
  className,
  ...props
}: ToastPrimitive.Viewport.Props): ReactElement {
  const baseClass =
    'fixed right-4 bottom-4 z-50 flex w-full max-w-[min(22rem,calc(100%-2rem))] flex-col gap-2 outline-none';
  const resolvedClassName: ToastPrimitive.Viewport.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(baseClass, className(state))
      : cn(baseClass, className);

  return (
    <ToastPrimitive.Viewport data-slot="toast-viewport" className={resolvedClassName} {...props} />
  );
}

const TOAST_BASE_CLASS = [
  'group relative flex w-full items-start gap-3 rounded-lg border border-border bg-popover p-3.5 text-sm text-popover-foreground shadow-lg outline-none select-none',
  'transition-[transform,opacity] duration-[var(--duration-normal)] ease-[var(--ease-out)]',
  'data-[starting-style]:translate-y-2 data-[starting-style]:opacity-0',
  'data-[ending-style]:translate-x-4 data-[ending-style]:opacity-0',
  'data-[type=success]:border-success/40 data-[type=warning]:border-warning/45 data-[type=destructive]:border-destructive/40',
].join(' ');

export function Toast({ className, ...props }: ToastPrimitive.Root.Props): ReactElement {
  const resolvedClassName: ToastPrimitive.Root.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(TOAST_BASE_CLASS, className(state))
      : cn(TOAST_BASE_CLASS, className);

  return <ToastPrimitive.Root data-slot="toast" className={resolvedClassName} {...props} />;
}

export function ToastContent({ className, ...props }: ToastPrimitive.Content.Props): ReactElement {
  const resolvedClassName: ToastPrimitive.Content.Props['className'] =
    typeof className === 'function'
      ? (state) => cn('flex min-w-0 flex-1 flex-col gap-0.5', className(state))
      : cn('flex min-w-0 flex-1 flex-col gap-0.5', className);

  return (
    <ToastPrimitive.Content data-slot="toast-content" className={resolvedClassName} {...props} />
  );
}

export function ToastTitle({ className, ...props }: ToastPrimitive.Title.Props): ReactElement {
  const resolvedClassName: ToastPrimitive.Title.Props['className'] =
    typeof className === 'function'
      ? (state) => cn('text-sm leading-snug font-semibold text-foreground', className(state))
      : cn('text-sm leading-snug font-semibold text-foreground', className);

  return <ToastPrimitive.Title data-slot="toast-title" className={resolvedClassName} {...props} />;
}

export function ToastDescription({
  className,
  ...props
}: ToastPrimitive.Description.Props): ReactElement {
  const resolvedClassName: ToastPrimitive.Description.Props['className'] =
    typeof className === 'function'
      ? (state) => cn('text-xs leading-relaxed text-muted-foreground', className(state))
      : cn('text-xs leading-relaxed text-muted-foreground', className);

  return (
    <ToastPrimitive.Description
      data-slot="toast-description"
      className={resolvedClassName}
      {...props}
    />
  );
}

export function ToastAction({ className, ...props }: ToastPrimitive.Action.Props): ReactElement {
  const classes = buttonVariants({ variant: 'outline', size: 'xs' });
  const resolvedClassName: ToastPrimitive.Action.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(classes, 'mt-1.5 w-fit', className(state))
      : cn(classes, 'mt-1.5 w-fit', className);

  return (
    <ToastPrimitive.Action data-slot="toast-action" className={resolvedClassName} {...props} />
  );
}

export function ToastClose({
  className,
  children,
  ...props
}: ToastPrimitive.Close.Props): ReactElement {
  const classes = buttonVariants({ variant: 'ghost', size: 'icon-xs' });
  const resolvedClassName: ToastPrimitive.Close.Props['className'] =
    typeof className === 'function'
      ? (state) =>
          cn(classes, 'shrink-0 text-muted-foreground hover:text-foreground', className(state))
      : cn(classes, 'shrink-0 text-muted-foreground hover:text-foreground', className);

  return (
    <ToastPrimitive.Close
      data-slot="toast-close"
      aria-label="Close notification"
      className={resolvedClassName}
      {...props}
    >
      {children ?? <XIcon className="size-3.5" aria-hidden="true" />}
    </ToastPrimitive.Close>
  );
}

function ToastTypeIcon({ type }: { readonly type: string | undefined }): ReactElement {
  switch (type) {
    case 'success':
      return (
        <CheckCircle2Icon className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
      );
    case 'warning':
      return (
        <AlertTriangleIcon className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
      );
    case 'destructive':
      return (
        <OctagonXIcon className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
      );
    default:
      return (
        <InfoIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      );
  }
}

function ToasterList(): ReactElement {
  const { toasts } = useToastManager();
  return (
    <>
      {toasts.map((item) => (
        <Toast key={item.id} toast={item}>
          <ToastTypeIcon type={item.type} />
          <ToastContent>
            {item.title !== undefined ? <ToastTitle>{item.title}</ToastTitle> : null}
            {item.description !== undefined ? (
              <ToastDescription>{item.description}</ToastDescription>
            ) : null}
            {item.actionProps !== undefined ? <ToastAction {...item.actionProps} /> : null}
          </ToastContent>
          <ToastClose />
        </Toast>
      ))}
    </>
  );
}

export type ToasterProps = Omit<ToastPrimitive.Provider.Props, 'children'> & {
  readonly viewportClassName?: string;
};

export function Toaster({
  toastManager = toast,
  timeout = 5000,
  limit = 4,
  viewportClassName,
}: ToasterProps): ReactElement {
  return (
    <ToastProvider toastManager={toastManager} timeout={timeout} limit={limit}>
      <ToastPortal>
        <ToastViewport className={cn('max-w-[min(22rem,calc(100%-2rem))]', viewportClassName)}>
          <ToasterList />
        </ToastViewport>
      </ToastPortal>
    </ToastProvider>
  );
}
