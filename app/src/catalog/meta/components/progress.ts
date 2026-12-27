import type { CatalogItemMeta } from '../../catalog-types.ts';

export const PROGRESS_META: CatalogItemMeta = {
  slug: 'progress',
  title: 'Progress',
  kind: 'component',
  group: 'actions-feedback',
  summary:
    'Determinate and indeterminate progress bar built on Base UI Progress with Motion-smoothed indicator width.',
  previewMode: 'container',
  examples: [
    {
      id: 'determinate',
      title: 'Labeled Progress',
      description: 'Pairs ProgressLabel, tabular ProgressValue, and animated ProgressIndicator.',
      code: `import { Progress, ProgressIndicator, ProgressLabel, ProgressTrack, ProgressValue } from '@/components/ui/progress';

export function ProgressDeterminateExample() {
  return (
    <Progress value={68} className="w-full max-w-xs">
      <div className="flex items-center">
        <ProgressLabel>Uploading bundle</ProgressLabel>
        <ProgressValue />
      </div>
      <ProgressTrack>
        <ProgressIndicator />
      </ProgressTrack>
    </Progress>
  );
}`,
    },
    {
      id: 'indeterminate',
      title: 'Indeterminate',
      description: 'Pass value={null} when total completion time is unknown.',
      code: `import { Progress } from '@/components/ui/progress';

export function ProgressIndeterminateExample() {
  return <Progress value={null} aria-label="Indexing repository" className="w-full max-w-xs" />;
}`,
    },
  ],
  apis: [
    {
      name: 'Progress',
      description: 'Root container wrapping @base-ui/react/progress.',
      props: [
        {
          name: 'value',
          type: 'number | null',
          description: 'Current progress value or null for indeterminate.',
        },
        { name: 'min', type: 'number', defaultValue: '0', description: 'Minimum scale bound.' },
        { name: 'max', type: 'number', defaultValue: '100', description: 'Maximum scale bound.' },
      ],
    },
    {
      name: 'ProgressTrack',
      description: 'Background capsule track.',
      props: [{ name: 'className', type: 'string | function', description: 'Additional classes.' }],
    },
    {
      name: 'ProgressIndicator',
      description: 'Motion-animated fill bar.',
      props: [{ name: 'className', type: 'string | function', description: 'Additional classes.' }],
    },
    {
      name: 'ProgressLabel',
      description: 'Accessible label wired to progressbar.',
      props: [{ name: 'className', type: 'string | function', description: 'Additional classes.' }],
    },
    {
      name: 'ProgressValue',
      description: 'Formatted tabular percentage readout.',
      props: [{ name: 'className', type: 'string | function', description: 'Additional classes.' }],
    },
  ],
  accessibility: {
    roles: ['progressbar'],
    ariaNotes: [
      'Base UI sets aria-valuemin, aria-valuemax, aria-valuenow, and aria-valuetext automatically.',
    ],
    keyboard: [{ key: 'None', behavior: 'Non-interactive status indicator.' }],
    focusAndMotion: [
      'Determinate updates spring via RUBRIC_MOTION.snappy and collapse under prefers-reduced-motion.',
    ],
    narrowScreenNotes: ['Spans w-full fluidly inside any container width.'],
  },
};
