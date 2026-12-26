import { useState, type ReactElement } from 'react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

function RadioGroupThemeSelectionDemo(): ReactElement {
  const [selected, setSelected] = useState('system');

  return (
    <RadioGroup
      aria-label="Theme mode"
      value={selected}
      onValueChange={(value) => {
        if (typeof value === 'string') {
          setSelected(value);
        }
      }}
      className="flex flex-col gap-2.5"
    >
      <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-foreground">
        <RadioGroupItem value="light" />
        <span>Light</span>
      </label>
      <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-foreground">
        <RadioGroupItem value="dark" />
        <span>Dark</span>
      </label>
      <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-foreground">
        <RadioGroupItem value="system" />
        <span>System preference</span>
      </label>
    </RadioGroup>
  );
}

function RadioGroupDisabledOptionDemo(): ReactElement {
  return (
    <RadioGroup
      aria-label="Surface preset"
      defaultValue="neutral"
      className="flex flex-col gap-2.5"
    >
      <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-foreground">
        <RadioGroupItem value="neutral" />
        <span>Neutral OKLCH</span>
      </label>
      <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-foreground">
        <RadioGroupItem value="paper" />
        <span>Paper &amp; Obsidian</span>
      </label>
      <label className="inline-flex cursor-not-allowed items-center gap-2.5 text-sm text-muted-foreground opacity-60">
        <RadioGroupItem value="legacy" disabled />
        <span>Legacy palette (unavailable)</span>
      </label>
    </RadioGroup>
  );
}

export const RADIO_GROUP_DEMO = {
  primary: RadioGroupThemeSelectionDemo,
  examples: [RadioGroupDisabledOptionDemo],
} as const;
