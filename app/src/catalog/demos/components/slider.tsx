import { useState, type ReactElement } from 'react';
import { Slider } from '@/components/ui/slider';

function SliderSingleDemo(): ReactElement {
  const [value, setValue] = useState(40);
  return (
    <div className="w-full max-w-xs space-y-2">
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>Opacity</span>
        <span className="font-mono rubric-numeric">{value}%</span>
      </div>
      <Slider
        aria-label="Opacity"
        value={value}
        onValueChange={(next) => {
          setValue(typeof next === 'number' ? next : (next[0] ?? 0));
        }}
      />
    </div>
  );
}

function SliderRangeDemo(): ReactElement {
  return (
    <Slider
      className="w-full max-w-xs"
      aria-label="Range"
      defaultValue={[25, 75]}
      minStepsBetweenValues={10}
    />
  );
}

export const SLIDER_DEMO = {
  primary: SliderSingleDemo,
  examples: [SliderRangeDemo],
} as const;
