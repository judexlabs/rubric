import type { CatalogItemMeta } from '../../catalog-types.ts';

export const TRACE_META: CatalogItemMeta = {
  slug: 'trace',
  title: 'Trace',
  kind: 'component',
  group: 'ai-conversation',
  summary:
    'Vertical agent execution timeline and collapsible reasoning log built on Rubric Collapsible with semantic status markers.',
  previewMode: 'container',
  examples: [
    {
      id: 'default',
      title: 'Tool Execution Trace',
      description: 'Sequential steps joined by a vertical rail with expandable output.',
      code: `import { CheckIcon, TerminalIcon } from 'lucide-react';
import { Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger, TraceDescription, TraceIcon, TraceLine, TraceTitle } from '@/components/ui/trace';

export function TraceExample() {
  return (
    <Trace className="max-w-md">
      <TraceLine>
        <TraceIcon status="success">
          <CheckIcon />
        </TraceIcon>
        <div className="min-w-0 flex-1">
          <TraceTitle>Read registry.json</TraceTitle>
          <TraceDescription>Parsed 76 registry items in 4 ms.</TraceDescription>
        </div>
      </TraceLine>
      <TraceLine>
        <TraceIcon status="running">
          <TerminalIcon />
        </TraceIcon>
        <TraceCollapsible defaultOpen>
          <TraceCollapsibleTrigger>Run registry check</TraceCollapsibleTrigger>
          <TraceCollapsibleContent>
            <code className="font-mono text-xs">Registry check passed.</code>
          </TraceCollapsibleContent>
        </TraceCollapsible>
      </TraceLine>
    </Trace>
  );
}`,
    },
    {
      id: 'error',
      title: 'Error Step',
      description: 'Highlight failed tool calls with semantic destructive tokens.',
      code: `import { AlertCircleIcon } from 'lucide-react';
import { Trace, TraceDescription, TraceIcon, TraceLine, TraceTitle } from '@/components/ui/trace';

export function TraceErrorExample() {
  return (
    <Trace className="max-w-md">
      <TraceLine>
        <TraceIcon status="error">
          <AlertCircleIcon />
        </TraceIcon>
        <div className="min-w-0 flex-1">
          <TraceTitle>Lint check failed</TraceTitle>
          <TraceDescription>Missing aria-label on icon-only trigger.</TraceDescription>
        </div>
      </TraceLine>
    </Trace>
  );
}`,
    },
  ],
  apis: [
    { name: 'Trace', description: 'Ordered list container for timeline steps.', props: [] },
    {
      name: 'TraceLine',
      description: 'Step item rendering the connecting vertical rail.',
      props: [],
    },
    {
      name: 'TraceIcon',
      description: 'Circular status indicator positioned on the timeline rail.',
      props: [
        {
          name: 'status',
          type: "'pending' | 'running' | 'success' | 'error'",
          defaultValue: "'success'",
          description: 'Applies semantic neutral or destructive border and tint.',
        },
      ],
    },
    { name: 'TraceTitle', description: 'Concise step headline.', props: [] },
    { name: 'TraceDescription', description: 'Secondary step metadata or summary.', props: [] },
    {
      name: 'TraceCollapsible',
      description: 'Rubric Collapsible wrapper for step details.',
      props: [],
    },
    {
      name: 'TraceCollapsibleTrigger',
      description: 'Trigger row with rotating chevron icon.',
      props: [],
    },
    {
      name: 'TraceCollapsibleContent',
      description: 'Animated detail drawer for tool output.',
      props: [],
    },
  ],
  accessibility: {
    roles: ['list', 'listitem', 'button'],
    ariaNotes: ['Uses semantic <ol> / <li> elements and inherits Base UI Collapsible ARIA wiring.'],
    keyboard: [{ key: 'Enter / Space', behavior: 'Expands or collapses trace detail sections.' }],
    focusAndMotion: [
      'Rotates chevron with explicit transition-transform and animates panel height via Motion.',
    ],
    narrowScreenNotes: ['Wraps long descriptions and clips collapsible content cleanly.'],
  },
};
