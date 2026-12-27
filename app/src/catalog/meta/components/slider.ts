import type { CatalogItemMeta } from '../../catalog-types.ts';

export const SLIDER_META: CatalogItemMeta = {
  slug: 'slider',
  title: 'Slider',
  kind: 'component',
  group: 'form-controls',
  summary:
    'Accessible single-value and dual-thumb range slider built on Base UI Slider with horizontal and vertical orientations.',
  previewMode: 'container',
  examples: [
    {
      id: 'single',
      title: 'Single Thumb',
      description: 'Basic numeric slider with tabular readout.',
      code: `import { useState } from 'react';
import { Slider } from '@/components/ui/slider';

export function SliderSingleExample() {
  const [value, setValue] = useState(40);
  return (
    <div className="w-full max-w-xs space-y-2">
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>Opacity</span>
        <span className="font-mono rubric-numeric">{value}%</span>
      </div>
      <Slider value={value} onValueChange={(next) => setValue(typeof next === 'number' ? next : next[0] ?? 0)} />
    </div>
  );
}`,
    },
    {
      id: 'range',
      title: 'Range Slider',
      description: 'Automatically renders two thumbs when passed a tuple array.',
      code: `import { Slider } from '@/components/ui/slider';

export function SliderRangeExample() {
  return <Slider className="w-full max-w-xs" defaultValue={[25, 75]} minStepsBetweenValues={10} />;
}`,
    },
  ],
  apis: [
    {
      name: 'Slider',
      description: 'Single or range slider wrapping @base-ui/react/slider.',
      inherits: 'SliderPrimitive.Root.Props',
      props: [
        {
          name: 'value',
          type: 'number | readonly number[]',
          description: 'Controlled value or range tuple.',
        },
        {
          name: 'defaultValue',
          type: 'number | readonly number[]',
          description: 'Initial uncontrolled value.',
        },
        { name: 'min', type: 'number', defaultValue: '0', description: 'Minimum allowed value.' },
        { name: 'max', type: 'number', defaultValue: '100', description: 'Maximum allowed value.' },
        { name: 'step', type: 'number', defaultValue: '1', description: 'Increment step size.' },
        {
          name: 'orientation',
          type: "'horizontal' | 'vertical'",
          defaultValue: "'horizontal'",
          description: 'Track orientation.',
        },
      ],
    },
  ],
  accessibility: {
    roles: ['slider'],
    ariaNotes: [
      'Exposes aria-valuemin, aria-valuemax, aria-valuenow, and aria-orientation on each thumb.',
    ],
    keyboard: [
      { key: 'ArrowLeft / ArrowRight', behavior: 'Decrements or increments by step.' },
      { key: 'Home / End', behavior: 'Jumps to min or max value.' },
    ],
    focusAndMotion: [
      'Uses explicit transition-[box-shadow,transform] with hover/focus ring halos.',
    ],
    narrowScreenNotes: [
      'Uses touch-none and w-full so pointer drags behave reliably on mobile viewports.',
    ],
  },
};
