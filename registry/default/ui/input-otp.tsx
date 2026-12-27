'use client';

import { OTPField as OTPFieldPrimitive } from '@base-ui/react/otp-field';
import { MinusIcon } from 'lucide-react';
import type { ComponentProps, ReactElement } from 'react';
import { cn } from '@/lib/utils';

const OTP_ROOT_CLASS =
  'flex items-center gap-2 has-[:disabled]:opacity-50 has-[[data-disabled]]:opacity-50';

const OTP_SLOT_CLASS = [
  'relative flex size-9 items-center justify-center rounded-none border-y border-r border-input bg-transparent text-center font-mono text-sm text-foreground outline-none rubric-numeric',
  'transition-[border-color,box-shadow] duration-[var(--duration-fast)] ease-[var(--ease-out)]',
  'first:rounded-l-md first:border-l last:rounded-r-md',
  'focus-visible:z-10 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/45',
  'disabled:cursor-not-allowed disabled:opacity-50',
  'aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20',
].join(' ');

export function InputOTP({ className, ...props }: OTPFieldPrimitive.Root.Props): ReactElement {
  const resolvedClassName: OTPFieldPrimitive.Root.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(OTP_ROOT_CLASS, className(state))
      : cn(OTP_ROOT_CLASS, className);

  return <OTPFieldPrimitive.Root data-slot="input-otp" className={resolvedClassName} {...props} />;
}

export function InputOTPGroup({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div data-slot="input-otp-group" className={cn('flex items-center', className)} {...props} />
  );
}

export function InputOTPSlot({ className, ...props }: OTPFieldPrimitive.Input.Props): ReactElement {
  const resolvedClassName: OTPFieldPrimitive.Input.Props['className'] =
    typeof className === 'function'
      ? (state) => cn(OTP_SLOT_CLASS, className(state))
      : cn(OTP_SLOT_CLASS, className);

  return (
    <OTPFieldPrimitive.Input data-slot="input-otp-slot" className={resolvedClassName} {...props} />
  );
}

export function InputOTPSeparator({
  className,
  ...props
}: OTPFieldPrimitive.Separator.Props): ReactElement {
  const resolvedClassName: OTPFieldPrimitive.Separator.Props['className'] =
    typeof className === 'function'
      ? (state) => cn('flex items-center text-muted-foreground', className(state))
      : cn('flex items-center text-muted-foreground', className);

  return (
    <OTPFieldPrimitive.Separator
      data-slot="input-otp-separator"
      className={resolvedClassName}
      {...props}
    >
      <MinusIcon className="size-3.5" aria-hidden="true" />
    </OTPFieldPrimitive.Separator>
  );
}
