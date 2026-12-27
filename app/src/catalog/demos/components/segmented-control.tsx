import { useState, type ReactElement } from 'react';
import { SegmentedControl, SegmentedControlItem } from '@/components/ui/segmented-control';

function SegmentedControlDefaultDemo(): ReactElement {
  const [range, setRange] = useState('7d');

  return (
    <div className="flex flex-col items-start gap-2">
      <SegmentedControl<string> value={range} onValueChange={setRange} aria-label="Time range">
        <SegmentedControlItem<string> value="24h">24h</SegmentedControlItem>
        <SegmentedControlItem<string> value="7d">7 days</SegmentedControlItem>
        <SegmentedControlItem<string> value="30d">30 days</SegmentedControlItem>
      </SegmentedControl>
      <p className="text-xs text-muted-foreground">Selected window: {range}</p>
    </div>
  );
}

function SegmentedControlVerticalDemo(): ReactElement {
  const [mode, setMode] = useState('balanced');

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <SegmentedControl<string>
        orientation="vertical"
        size="sm"
        value={mode}
        onValueChange={setMode}
        aria-label="Response mode"
        className="w-44"
      >
        <SegmentedControlItem<string> value="concise">Concise</SegmentedControlItem>
        <SegmentedControlItem<string> value="balanced">Balanced</SegmentedControlItem>
        <SegmentedControlItem<string> value="thorough">Thorough</SegmentedControlItem>
      </SegmentedControl>
      <SegmentedControl<string>
        fullWidth
        size="xs"
        value={mode}
        onValueChange={setMode}
        aria-label="Compact full-width mode"
      >
        <SegmentedControlItem<string> value="concise">Concise</SegmentedControlItem>
        <SegmentedControlItem<string> value="balanced">Balanced</SegmentedControlItem>
        <SegmentedControlItem<string> value="thorough">Thorough</SegmentedControlItem>
      </SegmentedControl>
    </div>
  );
}

export const SEGMENTED_CONTROL_DEMO = {
  primary: SegmentedControlDefaultDemo,
  examples: [SegmentedControlVerticalDemo],
} as const;
