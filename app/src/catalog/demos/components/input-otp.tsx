import type { ReactElement } from 'react';
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from '@/components/ui/input-otp';

function InputOTPDemo(): ReactElement {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor="demo-otp-six" className="text-xs font-medium text-muted-foreground">
        Verification code
      </label>
      <InputOTP id="demo-otp-six" length={6}>
        <InputOTPGroup>
          <InputOTPSlot />
          <InputOTPSlot />
          <InputOTPSlot />
        </InputOTPGroup>
        <InputOTPSeparator />
        <InputOTPGroup>
          <InputOTPSlot />
          <InputOTPSlot />
          <InputOTPSlot />
        </InputOTPGroup>
      </InputOTP>
    </div>
  );
}

function InputOTPMaskedDemo(): ReactElement {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor="demo-otp-pin" className="text-xs font-medium text-muted-foreground">
        PIN
      </label>
      <InputOTP id="demo-otp-pin" length={4} mask>
        <InputOTPGroup>
          <InputOTPSlot />
          <InputOTPSlot />
          <InputOTPSlot />
          <InputOTPSlot />
        </InputOTPGroup>
      </InputOTP>
    </div>
  );
}

export const INPUT_OTP_DEMO = {
  primary: InputOTPDemo,
  examples: [InputOTPMaskedDemo],
} as const;
