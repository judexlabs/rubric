import type { CatalogItemMeta } from '../../catalog-types.ts';

export const THINKING_META: CatalogItemMeta = {
  slug: 'thinking',
  title: 'Thinking',
  kind: 'component',
  group: 'ai-conversation',
  summary:
    'Collapsible AI reasoning disclosure with shimmer streaming state, rolling elapsed timer, and auto-collapse when done.',
  previewMode: 'container',
  examples: [
    {
      id: 'default',
      title: 'Streaming Reasoning with Auto-Collapse',
      description:
        'Shimmers while streaming, increments elapsed seconds, and collapses after settling.',
      code: `import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Thinking,
  ThinkingContent,
  ThinkingStep,
  ThinkingTimer,
  ThinkingTitle,
  ThinkingTrigger,
} from '@/components/ui/thinking';

export function ThinkingExample() {
  const [streaming, setStreaming] = useState(false);

  return (
    <div className="flex max-w-md flex-col items-start gap-2">
      <Thinking streaming={streaming} collapseWhenDone defaultOpen>
        <ThinkingTrigger>
          <ThinkingTitle>{streaming ? 'Thinking...' : 'Thought through plan'}</ThinkingTitle>
          <ThinkingTimer />
        </ThinkingTrigger>
        <ThinkingContent>
          <ThinkingStep>Checked registry dependency graph.</ThinkingStep>
          <ThinkingStep>Verified neutral OKLCH contrast tokens.</ThinkingStep>
        </ThinkingContent>
      </Thinking>
      <Button type="button" size="xs" variant="outline" onClick={() => setStreaming((prev) => !prev)}>
        {streaming ? 'Finish reasoning' : 'Start streaming'}
      </Button>
    </div>
  );
}`,
    },
    {
      id: 'fixed-duration',
      title: 'Static Duration Summary',
      description: 'Pass an explicit seconds value for completed historical reasoning steps.',
      code: `import {
  Thinking,
  ThinkingContent,
  ThinkingStep,
  ThinkingTimer,
  ThinkingTitle,
  ThinkingTrigger,
} from '@/components/ui/thinking';

export function ThinkingStaticExample() {
  return (
    <Thinking className="max-w-md">
      <ThinkingTrigger>
        <ThinkingTitle>Reasoning complete</ThinkingTitle>
        <ThinkingTimer seconds={14} />
      </ThinkingTrigger>
      <ThinkingContent>
        <ThinkingStep>Audited 12 new primitive manifests.</ThinkingStep>
        <ThinkingStep>Confirmed reduced-motion fallbacks.</ThinkingStep>
      </ThinkingContent>
    </Thinking>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Thinking',
      description:
        'Collapsible root tracking streaming state and optional post-stream auto-collapse.',
      inherits: 'ComponentProps<typeof Collapsible>',
      props: [
        {
          name: 'streaming',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Enables title shimmer and live elapsed timer ticking.',
        },
        {
          name: 'collapseWhenDone',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Automatically collapses an uncontrolled panel 400ms after streaming stops.',
        },
      ],
    },
    {
      name: 'ThinkingTrigger',
      description: 'Disclosure trigger row with rotating chevron icon.',
      inherits: 'ComponentProps<typeof CollapsibleTrigger>',
      props: [],
    },
    {
      name: 'ThinkingTitle',
      description: 'Reasoning headline displaying .rubric-shimmer while streaming.',
      props: [],
    },
    {
      name: 'ThinkingTimer',
      description: 'Elapsed duration readout using RollingNumber under 60 seconds.',
      inherits: "ComponentProps<'span'>",
      props: [
        {
          name: 'seconds',
          type: 'number',
          description: 'Optional fixed elapsed duration in seconds.',
        },
      ],
    },
    {
      name: 'ThinkingContent',
      description: 'AutoHeight collapsible body container for reasoning steps.',
      inherits: 'ComponentProps<typeof CollapsibleContent>',
      props: [],
    },
    {
      name: 'ThinkingStep',
      description: 'Single reasoning line inside ThinkingContent.',
      props: [],
    },
  ],
  accessibility: {
    roles: ['button', 'region'],
    ariaNotes: [
      'Inherits Base UI Collapsible aria-expanded and aria-controls wiring.',
      'Manual toggling cancels any pending auto-collapse timer.',
    ],
    keyboard: [{ key: 'Enter / Space', behavior: 'Toggles reasoning panel visibility.' }],
    focusAndMotion: [
      'Shimmer stops under prefers-reduced-motion; chevron uses explicit transition-transform.',
    ],
    narrowScreenNotes: [
      'Title truncates cleanly while ThinkingTimer remains shrink-0 at the end of the row.',
    ],
  },
};
