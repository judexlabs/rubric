import type { CatalogItemMeta } from '../../catalog-types.ts';

export const STEPPER_META: CatalogItemMeta = {
  slug: 'stepper',
  title: 'Stepper',
  kind: 'component',
  group: 'navigation-disclosure',
  summary:
    'Horizontal or vertical multi-step progression indicator with linear gating, animated progress rails, and SwapIcon checkmarks.',
  previewMode: 'container',
  examples: [
    {
      id: 'default',
      title: 'Linear Progression Stepper',
      description: 'Prevents jumping ahead of the furthest reached step while animating rail fill.',
      code: `import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Stepper,
  StepperContent,
  StepperIndicator,
  StepperItem,
  StepperList,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from '@/components/ui/stepper';

export function StepperExample() {
  const [step, setStep] = useState(0);

  return (
    <Stepper value={step} onValueChange={setStep} linear>
      <StepperList>
        <StepperItem step={0}>
          <StepperTrigger>
            <StepperIndicator />
            <StepperTitle>Configure</StepperTitle>
          </StepperTrigger>
        </StepperItem>
        <StepperSeparator step={0} />
        <StepperItem step={1}>
          <StepperTrigger>
            <StepperIndicator />
            <StepperTitle>Verify</StepperTitle>
          </StepperTrigger>
        </StepperItem>
        <StepperSeparator step={1} />
        <StepperItem step={2}>
          <StepperTrigger>
            <StepperIndicator />
            <StepperTitle>Publish</StepperTitle>
          </StepperTrigger>
        </StepperItem>
      </StepperList>
      <StepperContent step={0}>Select registry target and options.</StepperContent>
      <StepperContent step={1}>Run lint and contract verification.</StepperContent>
      <StepperContent step={2}>Promote compiled JSON artifacts.</StepperContent>
      <div className="flex gap-2">
        <Button size="sm" variant="outline" disabled={step === 0} onClick={() => setStep(step - 1)}>
          Back
        </Button>
        <Button size="sm" disabled={step === 2} onClick={() => setStep(step + 1)}>
          Continue
        </Button>
      </div>
    </Stepper>
  );
}`,
    },
    {
      id: 'vertical',
      title: 'Vertical Checklist Layout',
      description: 'Stack step titles, descriptions, and vertical connectors for narrow layouts.',
      code: `import {
  Stepper,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperList,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from '@/components/ui/stepper';

export function StepperVerticalExample() {
  return (
    <Stepper defaultValue={1} orientation="vertical" className="max-w-sm">
      <StepperList>
        <StepperItem step={0}>
          <StepperTrigger>
            <StepperIndicator />
            <span>
              <StepperTitle>Install tokens</StepperTitle>
              <StepperDescription>Add @rubric/style variables.</StepperDescription>
            </span>
          </StepperTrigger>
          <StepperSeparator step={0} />
        </StepperItem>
        <StepperItem step={1}>
          <StepperTrigger>
            <StepperIndicator />
            <span>
              <StepperTitle>Mount provider</StepperTitle>
              <StepperDescription>Wrap app root with ThemeProvider.</StepperDescription>
            </span>
          </StepperTrigger>
        </StepperItem>
      </StepperList>
    </Stepper>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Stepper',
      description:
        'Root step controller supporting controlled or uncontrolled progression and linear gating.',
      inherits: "Omit<ComponentProps<'div'>, 'defaultValue'>",
      props: [
        { name: 'value', type: 'number', description: 'Controlled active step index (0-based).' },
        {
          name: 'defaultValue',
          type: 'number',
          defaultValue: '0',
          description: 'Initial uncontrolled active step index.',
        },
        {
          name: 'onValueChange',
          type: '(step: number) => void',
          description: 'Called when an enabled step trigger is activated.',
        },
        {
          name: 'orientation',
          type: "'horizontal' | 'vertical'",
          defaultValue: "'horizontal'",
          description: 'Arranges step items and connector rails horizontally or vertically.',
        },
        {
          name: 'linear',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Disables jumping forward past the furthest reached step.',
        },
      ],
    },
    {
      name: 'StepperList',
      description: 'Semantic list wrapper for step items and separators.',
      props: [],
    },
    {
      name: 'StepperItem',
      description: 'Listitem wrapper deriving complete, active, or upcoming status.',
      inherits: "ComponentProps<'div'>",
      props: [
        { name: 'step', type: 'number', description: 'Zero-based step index.' },
        { name: 'completed', type: 'boolean', description: 'Overrides derived completion state.' },
        {
          name: 'disabled',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Disables this step trigger.',
        },
      ],
    },
    {
      name: 'StepperTrigger',
      description: 'Interactive step button with aria-current="step" and roving arrow focus.',
      inherits: "ComponentProps<'button'>",
      props: [],
    },
    {
      name: 'StepperIndicator',
      description: 'Circular marker swapping between step numeral and check icon.',
      props: [],
    },
    {
      name: 'StepperTitle',
      description: 'Step headline highlighted when active or complete.',
      props: [],
    },
    { name: 'StepperDescription', description: 'Secondary step detail copy.', props: [] },
    {
      name: 'StepperSeparator',
      description: 'Animated connector rail scaling along the active orientation.',
      inherits: "ComponentProps<'div'>",
      props: [
        { name: 'step?', type: 'number', description: 'Step index represented by this connector.' },
        { name: 'completed', type: 'boolean', description: 'Overrides completion fill state.' },
      ],
    },
    {
      name: 'StepperContent',
      description: 'AutoHeight panel rendered only when its step index matches the active step.',
      inherits: "ComponentProps<'div'>",
      props: [{ name: 'step', type: 'number', description: 'Step index that reveals this panel.' }],
    },
  ],
  accessibility: {
    roles: ['list', 'listitem', 'button', 'presentation'],
    ariaNotes: [
      'Active StepperTrigger sets aria-current="step".',
      'Separators render with role="presentation" and aria-hidden="true".',
    ],
    keyboard: [
      { key: 'ArrowRight / ArrowDown', behavior: 'Moves focus to the next enabled step trigger.' },
      { key: 'ArrowLeft / ArrowUp', behavior: 'Moves focus to the previous enabled step trigger.' },
      { key: 'Home / End', behavior: 'Moves focus to the first or last enabled step trigger.' },
      { key: 'Enter / Space', behavior: 'Activates the focused step when allowed.' },
    ],
    focusAndMotion: [
      'Connectors animate via scaleX/scaleY with RUBRIC_MOTION.snappy; indicator icons swap with SwapIcon.',
    ],
    narrowScreenNotes: [
      'Switch to orientation="vertical" or allow horizontal wrapping on compact mobile viewports.',
    ],
  },
};
