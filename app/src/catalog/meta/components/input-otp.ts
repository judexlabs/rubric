import type { CatalogItemMeta } from '../../catalog-types.ts';

export const INPUT_OTP_META: CatalogItemMeta = {
  slug: 'input-otp',
  title: 'Input OTP',
  kind: 'component',
  group: 'form-controls',
  summary:
    'Zero-dependency one-time passcode input built directly on Base UI OTPField with segmented groups and paste handling.',
  previewMode: 'container',
  examples: [
    {
      id: 'six-digit',
      title: 'Six-Digit Code',
      description: 'Two grouped triplets joined with InputOTPSeparator.',
      code: `import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from '@/components/ui/input-otp';

export function InputOTPExample() {
  return (
    <InputOTP length={6}>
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
  );
}`,
    },
    {
      id: 'masked',
      title: 'Masked PIN',
      description: 'Obscures entered characters for sensitive verification codes.',
      code: `import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';

export function InputOTPMaskedExample() {
  return (
    <InputOTP length={4} mask>
      <InputOTPGroup>
        <InputOTPSlot />
        <InputOTPSlot />
        <InputOTPSlot />
        <InputOTPSlot />
      </InputOTPGroup>
    </InputOTP>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'InputOTP',
      description: 'Root container wrapping @base-ui/react/otp-field Root.',
      props: [
        { name: 'length', type: 'number', description: 'Required count of OTP character slots.' },
        {
          name: 'mask',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Masks entered digits.',
        },
        {
          name: 'validationType',
          type: "'numeric' | 'alpha' | 'alphanumeric' | 'none'",
          defaultValue: "'numeric'",
          description: 'Allowed character filter.',
        },
        {
          name: 'onValueChange',
          type: '(value: string, eventDetails) => void',
          description: 'Called on input changes.',
        },
      ],
    },
    {
      name: 'InputOTPGroup',
      description: 'Visual grouping wrapper joining adjacent slot borders.',
      props: [{ name: 'className', type: 'string', description: 'Additional classes.' }],
    },
    {
      name: 'InputOTPSlot',
      description: 'Individual OTP character input.',
      props: [
        { name: 'aria-label', type: 'string', description: 'Accessible label for the slot.' },
      ],
    },
    {
      name: 'InputOTPSeparator',
      description: 'Decorative divider between OTP groups.',
      props: [{ name: 'className', type: 'string | function', description: 'Additional classes.' }],
    },
  ],
  accessibility: {
    roles: ['group containing individual textbox inputs'],
    ariaNotes: [
      'Supports native autocomplete="one-time-code" and smart clipboard paste distribution across slots.',
    ],
    keyboard: [
      { key: 'ArrowLeft / ArrowRight', behavior: 'Moves focus between OTP slots.' },
      { key: 'Backspace', behavior: 'Clears current slot and moves backward.' },
    ],
    focusAndMotion: ['Active slot elevates via z-10 with explicit border/ring focus transition.'],
    narrowScreenNotes: ['Compact 36px square slots fit comfortably within 320px viewports.'],
  },
};
