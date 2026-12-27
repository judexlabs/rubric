import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
} from '@/components/ui/avatar';
import { Checkbox, CheckboxGroup } from '@/components/ui/checkbox';
import {
  DatePicker,
  DateRangePicker,
  type DatePickerPreset,
  type DateRangePreset,
} from '@/components/ui/date-picker';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from '@/components/ui/input-otp';
import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from '@/components/ui/progress';
import { Slider } from '@/components/ui/slider';
import { Toggle } from '@/components/ui/toggle';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { RubricMotionProvider } from '@/lib/motion';

afterEach(() => {
  cleanup();
});

describe('Wave 2 Base UI form, feedback, and disclosure primitives', () => {
  it('renders Field and FieldSet with accessible description and error alert', () => {
    render(
      <FieldSet>
        <FieldLegend>Account</FieldLegend>
        <FieldGroup>
          <Field invalid>
            <FieldLabel htmlFor="acct-email">Email</FieldLabel>
            <Input id="acct-email" aria-invalid="true" />
            <FieldDescription>Used for login notifications.</FieldDescription>
            <FieldError>Enter a valid email.</FieldError>
          </Field>
          <FieldSeparator>or</FieldSeparator>
        </FieldGroup>
      </FieldSet>,
    );
    expect(screen.getByText('Account')).toBeDefined();
    expect(screen.getByRole('alert').textContent).toBe('Enter a valid email.');
  });

  it('toggles Checkbox and manages CheckboxGroup values', async () => {
    const user = userEvent.setup();
    render(
      <RubricMotionProvider>
        <CheckboxGroup defaultValue={['a']}>
          <label className="flex items-center gap-2">
            <Checkbox value="a" aria-label="Option A" />A
          </label>
          <label className="flex items-center gap-2">
            <Checkbox value="b" aria-label="Option B" />B
          </label>
        </CheckboxGroup>
      </RubricMotionProvider>,
    );
    const cbA = screen.getByRole('checkbox', { name: 'Option A' });
    const cbB = screen.getByRole('checkbox', { name: 'Option B' });
    expect(cbA.getAttribute('aria-checked')).toBe('true');
    expect(cbB.getAttribute('aria-checked')).toBe('false');

    await user.click(cbB);
    expect(cbB.getAttribute('aria-checked')).toBe('true');
  });

  it('renders single and range Slider thumbs', () => {
    render(
      <div>
        <Slider defaultValue={40} aria-label="Volume" />
        <Slider defaultValue={[20, 80]} aria-label="Price range" />
      </div>,
    );
    expect(screen.getAllByRole('slider')).toHaveLength(3);
  });

  it('renders InputOTP slots using Base UI OTPField', async () => {
    const user = userEvent.setup();
    let latest = '';
    render(
      <div>
        <label htmlFor="otp-code">Verification code</label>
        <InputOTP
          id="otp-code"
          length={4}
          onValueChange={(value) => {
            latest = value;
          }}
        >
          <InputOTPGroup>
            <InputOTPSlot />
            <InputOTPSlot />
          </InputOTPGroup>
          <InputOTPSeparator />
          <InputOTPGroup>
            <InputOTPSlot />
            <InputOTPSlot />
          </InputOTPGroup>
        </InputOTP>
      </div>,
    );
    const first = screen.getAllByRole('textbox', { name: 'Verification code' })[0];
    if (first === undefined) {
      throw new Error('Expected OTP input slot.');
    }
    await user.click(first);
    await user.keyboard('1234');
    expect(latest).toBe('1234');
  });

  it('renders Avatar fallback, badge, and AvatarGroup', () => {
    render(
      <AvatarGroup>
        <Avatar size="lg">
          <AvatarFallback>JL</AvatarFallback>
          <AvatarBadge />
        </Avatar>
        <AvatarGroupCount>+3</AvatarGroupCount>
      </AvatarGroup>,
    );
    expect(screen.getByText('JL')).toBeDefined();
    expect(screen.getByText('+3')).toBeDefined();
  });

  it('renders determinate and indeterminate Progress bars', () => {
    render(
      <RubricMotionProvider>
        <Progress value={65}>
          <div className="flex items-center">
            <ProgressLabel>Uploading</ProgressLabel>
            <ProgressValue />
          </div>
          <ProgressTrack>
            <ProgressIndicator />
          </ProgressTrack>
        </Progress>
        <Progress value={null} aria-label="Indeterminate task" />
      </RubricMotionProvider>,
    );
    const bars = screen.getAllByRole('progressbar');
    expect(bars).toHaveLength(2);
    expect(bars[0]?.getAttribute('aria-valuenow')).toBe('65');
  });

  it('toggles Toggle and single-selection ToggleGroup', async () => {
    const user = userEvent.setup();
    render(
      <div>
        <Toggle aria-label="Bold">B</Toggle>
        <ToggleGroup defaultValue={['left']} variant="outline">
          <ToggleGroupItem value="left" aria-label="Align left">
            L
          </ToggleGroupItem>
          <ToggleGroupItem value="right" aria-label="Align right">
            R
          </ToggleGroupItem>
        </ToggleGroup>
      </div>,
    );

    const bold = screen.getByRole('button', { name: 'Bold' });
    await user.click(bold);
    expect(bold.getAttribute('aria-pressed')).toBe('true');

    const right = screen.getByRole('button', { name: 'Align right' });
    await user.click(right);
    expect(right.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('button', { name: 'Align left' }).getAttribute('aria-pressed')).toBe(
      'false',
    );
  });

  it('expands and collapses Accordion items via trigger click', async () => {
    const user = userEvent.setup();
    render(
      <RubricMotionProvider>
        <Accordion defaultValue={['one']}>
          <AccordionItem value="one">
            <AccordionTrigger>First item</AccordionTrigger>
            <AccordionContent>First answer</AccordionContent>
          </AccordionItem>
          <AccordionItem value="two">
            <AccordionTrigger>Second item</AccordionTrigger>
            <AccordionContent>Second answer</AccordionContent>
          </AccordionItem>
        </Accordion>
      </RubricMotionProvider>,
    );

    const first = screen.getByRole('button', { name: 'First item' });
    const second = screen.getByRole('button', { name: 'Second item' });
    expect(first.getAttribute('aria-expanded')).toBe('true');
    expect(second.getAttribute('aria-expanded')).toBe('false');

    await user.click(second);
    expect(second.getAttribute('aria-expanded')).toBe('true');
  });

  it('selects DatePicker and DateRangePicker presets and updates displayed labels', async () => {
    const user = userEvent.setup();
    const pickedDates: Array<Date | undefined> = [];
    const pickedRanges: Array<{ from?: Date; to?: Date } | undefined> = [];
    const targetDate = new Date(2026, 4, 14);
    const targetRange = { from: new Date(2026, 4, 10), to: new Date(2026, 4, 16) };
    const datePresets: readonly DatePickerPreset[] = [{ label: 'Launch day', value: targetDate }];
    const rangePresets: readonly DateRangePreset[] = [{ label: 'Sprint 1', value: targetRange }];

    render(
      <RubricMotionProvider>
        <div>
          <DatePicker
            presets={datePresets}
            onValueChange={(next) => {
              pickedDates.push(next);
            }}
          />
          <DateRangePicker
            presets={rangePresets}
            onValueChange={(next) => {
              pickedRanges.push(next);
            }}
          />
        </div>
      </RubricMotionProvider>,
    );

    const dateTrigger = document.querySelector<HTMLElement>('[data-slot="date-picker-trigger"]');
    if (dateTrigger === null) {
      throw new Error('Expected DatePicker trigger.');
    }
    await user.click(dateTrigger);
    await user.click(await screen.findByRole('button', { name: 'Launch day' }));

    expect(pickedDates).toEqual([targetDate]);
    expect(dateTrigger.textContent).toContain('May 14th, 2026');
    await waitFor(() => {
      expect(screen.queryByRole('button', { name: 'Launch day' })).toBeNull();
    });

    const rangeTrigger = document.querySelector<HTMLElement>(
      '[data-slot="date-range-picker-trigger"]',
    );
    if (rangeTrigger === null) {
      throw new Error('Expected DateRangePicker trigger.');
    }
    await user.click(rangeTrigger);
    await user.click(await screen.findByRole('button', { name: 'Sprint 1' }));

    expect(pickedRanges).toEqual([targetRange]);
    expect(rangeTrigger.textContent).toContain('May 10, 2026 – May 16, 2026');
  });

  it('switches the visible calendar month when selecting a DateRangePicker preset in a different month', async () => {
    const user = userEvent.setup();
    const initialRange = { from: new Date(2026, 4, 10), to: new Date(2026, 4, 16) };
    const laterPreset: DateRangePreset = {
      label: 'August sprint',
      value: { from: new Date(2026, 7, 3), to: new Date(2026, 7, 9) },
    };

    render(
      <RubricMotionProvider>
        <DateRangePicker defaultValue={initialRange} presets={[laterPreset]} />
      </RubricMotionProvider>,
    );

    const rangeTrigger = document.querySelector<HTMLElement>(
      '[data-slot="date-range-picker-trigger"]',
    );
    if (rangeTrigger === null) {
      throw new Error('Expected DateRangePicker trigger.');
    }
    await user.click(rangeTrigger);
    expect(await screen.findByText('May 2026')).toBeDefined();

    await user.click(await screen.findByRole('button', { name: 'August sprint' }));
    await waitFor(() => {
      expect(screen.getByText('August 2026')).toBeDefined();
    });
  });
});
