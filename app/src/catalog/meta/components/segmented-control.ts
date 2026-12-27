import type { CatalogItemMeta } from '../../catalog-types.ts';

export const SEGMENTED_CONTROL_META: CatalogItemMeta = {
  slug: 'segmented-control',
  title: 'Segmented Control',
  kind: 'component',
  group: 'navigation-disclosure',
  summary:
    'Single-choice segmented switcher with a shared-layout spring indicator built on Base UI RadioGroup and Motion.',
  previewMode: 'container',
  examples: [
    {
      id: 'default',
      title: 'Horizontal View Switcher',
      description: 'Compact radio-backed segments with a tactile sliding thumb.',
      code: `import { useState } from 'react';
import { SegmentedControl, SegmentedControlItem } from '@/components/ui/segmented-control';

export function SegmentedControlExample() {
  const [range, setRange] = useState('7d');

  return (
    <SegmentedControl value={range} onValueChange={setRange} aria-label="Time range">
      <SegmentedControlItem value="24h">24h</SegmentedControlItem>
      <SegmentedControlItem value="7d">7 days</SegmentedControlItem>
      <SegmentedControlItem value="30d">30 days</SegmentedControlItem>
    </SegmentedControl>
  );
}`,
    },
    {
      id: 'vertical',
      title: 'Vertical & Full-Width',
      description: 'Switch orientation or stretch segments to fill the container.',
      code: `import { useState } from 'react';
import { SegmentedControl, SegmentedControlItem } from '@/components/ui/segmented-control';

export function SegmentedControlVerticalExample() {
  const [mode, setMode] = useState('balanced');

  return (
    <SegmentedControl
      orientation="vertical"
      size="sm"
      value={mode}
      onValueChange={setMode}
      aria-label="Response mode"
      className="w-44"
    >
      <SegmentedControlItem value="concise">Concise</SegmentedControlItem>
      <SegmentedControlItem value="balanced">Balanced</SegmentedControlItem>
      <SegmentedControlItem value="thorough">Thorough</SegmentedControlItem>
    </SegmentedControl>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'SegmentedControl',
      description: 'Single-selection group wrapping Base UI RadioGroup with layoutId scoping.',
      inherits: 'RadioGroupPrimitive.Props<Value>',
      props: [
        {
          name: 'size',
          type: "'xs' | 'sm' | 'default'",
          defaultValue: "'default'",
          description: 'Binds track and item heights to Rubric control-height tokens.',
        },
        {
          name: 'orientation',
          type: "'horizontal' | 'vertical'",
          defaultValue: "'horizontal'",
          description: 'Switches flex direction and item stretching axis.',
        },
        {
          name: 'fullWidth',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Expands track width and gives horizontal segments equal flex width.',
        },
      ],
    },
    {
      name: 'SegmentedControlItem',
      description: 'Radio segment rendering the animated shared-layout active indicator.',
      inherits: 'RadioPrimitive.Root.Props<Value>',
      props: [],
    },
  ],
  accessibility: {
    roles: ['radiogroup', 'radio'],
    ariaNotes: [
      'Provide aria-label or aria-labelledby on SegmentedControl to describe the selection group.',
      'Uses Base UI RadioGroup so selection state maps cleanly to aria-checked.',
    ],
    keyboard: [
      { key: 'Tab', behavior: 'Moves focus into and out of the active segment.' },
      { key: 'Arrow keys', behavior: 'Moves selection between enabled segments.' },
      { key: 'Space / Enter', behavior: 'Selects the focused segment when not already checked.' },
    ],
    focusAndMotion: [
      'Slides the active background using RUBRIC_MOTION.tactile via useRubricTransition with reduced-motion fallback.',
    ],
    narrowScreenNotes: [
      'Container applies max-w-full; switch to orientation="vertical" or size="xs" when options exceed mobile width.',
    ],
  },
};
