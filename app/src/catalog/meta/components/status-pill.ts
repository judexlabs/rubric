import type { CatalogItemMeta } from '../../catalog-types.ts';

export const STATUS_PILL_META: CatalogItemMeta = {
  slug: 'status-pill',
  title: 'Status Pill',
  kind: 'component',
  group: 'ai-conversation',
  summary:
    'Live AI task status pill and progress bar with shimmer labels, pure-CSS ambient glyphs, and reduced-motion fallbacks.',
  previewMode: 'container',
  examples: [
    {
      id: 'default',
      title: 'Interactive State Pill',
      description: 'Cycles through idle, thinking, reading, working, waiting, and done states.',
      code: `import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  StatusPill,
  StatusPillGlyph,
  StatusPillLabel,
  StatusPillMeta,
  type StatusPillState,
} from '@/components/ui/status-pill';

const STATES: readonly StatusPillState[] = ['idle', 'thinking', 'reading', 'working', 'waiting', 'done'];

export function StatusPillExample() {
  const [state, setState] = useState<StatusPillState>('thinking');

  return (
    <div className="flex flex-col items-start gap-3">
      <StatusPill state={state}>
        <StatusPillGlyph />
        <StatusPillLabel>{state === 'done' ? 'Completed' : state}</StatusPillLabel>
        <StatusPillMeta>1.4s</StatusPillMeta>
      </StatusPill>
      <div className="flex flex-wrap gap-1.5">
        {STATES.map((next) => (
          <Button
            key={next}
            type="button"
            size="xs"
            variant={state === next ? 'default' : 'outline'}
            onClick={() => setState(next)}
          >
            {next}
          </Button>
        ))}
      </div>
    </div>
  );
}`,
    },
    {
      id: 'bar',
      title: 'Progress Bar Variant',
      description: 'Full-width bar layout with determinate or indeterminate bottom progress track.',
      code: `import {
  StatusPill,
  StatusPillAction,
  StatusPillGlyph,
  StatusPillLabel,
  StatusPillMeta,
  StatusPillProgress,
} from '@/components/ui/status-pill';

export function StatusPillBarExample() {
  return (
    <StatusPill state="working" variant="bar" className="max-w-md">
      <StatusPillGlyph />
      <StatusPillLabel>Indexing catalog</StatusPillLabel>
      <StatusPillMeta>68%</StatusPillMeta>
      <StatusPillAction>Cancel</StatusPillAction>
      <StatusPillProgress value={68} />
    </StatusPill>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'StatusPill',
      description: 'Polite live-region pill or bar container exposing the current task state.',
      inherits: "ComponentProps<'div'>",
      props: [
        {
          name: 'state',
          type: "'idle' | 'thinking' | 'reading' | 'working' | 'waiting' | 'done'",
          defaultValue: "'idle'",
          description: 'Drives glyph animation, shimmer styling, and semantic status color.',
        },
        {
          name: 'variant',
          type: "'pill' | 'bar'",
          defaultValue: "'pill'",
          description: 'Selects compact pill or full-width bar chrome.',
        },
      ],
    },
    {
      name: 'StatusPillGlyph',
      description: 'Decorative state indicator swapping between pure-CSS ambient glyphs.',
      props: [],
    },
    {
      name: 'StatusPillLabel',
      description: 'Cross-fading label applying .rubric-shimmer during active states.',
      props: [],
    },
    {
      name: 'StatusPillMeta',
      description: 'Truncating tabular-nums metadata slot for elapsed time or percentages.',
      props: [],
    },
    {
      name: 'StatusPillAction',
      description: 'Trailing ghost button aligned to the end of the pill or bar.',
      inherits: 'ButtonProps',
      props: [],
    },
    {
      name: 'StatusPillProgress',
      description: 'Bottom progressbar track supporting determinate scaleX or indeterminate pulse.',
      inherits: "Omit<ComponentProps<'div'>, 'children'>",
      props: [
        {
          name: 'value',
          type: 'number',
          description: 'Optional progress percentage clamped between 0 and 100.',
        },
      ],
    },
  ],
  accessibility: {
    roles: ['status', 'progressbar', 'button'],
    ariaNotes: [
      'Defaults to role="status" and aria-live="polite" to announce state transitions unobtrusively.',
      'StatusPillProgress exposes role="progressbar" with aria-valuemin, aria-valuemax, and aria-valuenow.',
    ],
    keyboard: [{ key: 'Enter / Space', behavior: 'Activates optional StatusPillAction controls.' }],
    focusAndMotion: [
      'Ambient keyframes and .rubric-shimmer automatically halt under prefers-reduced-motion: reduce.',
    ],
    narrowScreenNotes: [
      'Pill enforces max-w-full and StatusPillMeta truncates cleanly on compact viewports.',
    ],
  },
};
