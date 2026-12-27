import type { CatalogItemMeta } from '../../catalog-types.ts';

export const TOOL_CALL_META: CatalogItemMeta = {
  slug: 'tool-call',
  title: 'Tool Call',
  kind: 'component',
  group: 'ai-conversation',
  summary:
    'Expandable tool invocation card with animated status glyphs, monospace call metadata, and scrollable I/O sections.',
  previewMode: 'container',
  examples: [
    {
      id: 'default',
      title: 'Interactive Tool Invocation',
      description:
        'Toggle between pending, running, success, and error statuses with expandable I/O.',
      code: `import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  ToolCall,
  ToolCallContent,
  ToolCallMeta,
  ToolCallName,
  ToolCallSection,
  ToolCallStatus,
  ToolCallTrigger,
  type ToolCallStatusValue,
} from '@/components/ui/tool-call';

const STATUSES: readonly ToolCallStatusValue[] = ['pending', 'running', 'success', 'error'];

export function ToolCallExample() {
  const [status, setStatus] = useState<ToolCallStatusValue>('success');

  return (
    <div className="flex max-w-lg flex-col gap-2">
      <ToolCall status={status} defaultOpen>
        <ToolCallTrigger>
          <ToolCallStatus showLabel />
          <ToolCallName>registry.verify</ToolCallName>
          <ToolCallMeta>42 ms</ToolCallMeta>
        </ToolCallTrigger>
        <ToolCallContent>
          <ToolCallSection label="Arguments" code='{ "items": 123, "strict": true }' />
          <ToolCallSection
            label="Output"
            code={status === 'error' ? 'Error: missing @rubric/utils' : 'OK: 0 violations'}
          />
        </ToolCallContent>
      </ToolCall>
      <div className="flex flex-wrap gap-1.5">
        {STATUSES.map((next) => (
          <Button
            key={next}
            type="button"
            size="xs"
            variant={status === next ? 'default' : 'outline'}
            onClick={() => setStatus(next)}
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
      id: 'error',
      title: 'Collapsed Error Card',
      description:
        'Error state applies a subtle destructive border tint to stand out in dense logs.',
      code: `import {
  ToolCall,
  ToolCallContent,
  ToolCallMeta,
  ToolCallName,
  ToolCallSection,
  ToolCallStatus,
  ToolCallTrigger,
} from '@/components/ui/tool-call';

export function ToolCallErrorExample() {
  return (
    <ToolCall status="error" className="max-w-lg">
      <ToolCallTrigger>
        <ToolCallStatus showLabel />
        <ToolCallName>schema.validate</ToolCallName>
        <ToolCallMeta>8 ms</ToolCallMeta>
      </ToolCallTrigger>
      <ToolCallContent>
        <ToolCallSection label="Error" code="Unknown dependency @rubric/legacy" />
      </ToolCallContent>
    </ToolCall>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'ToolCall',
      description: 'Collapsible card shell providing status context and semantic error border.',
      inherits: 'ComponentProps<typeof Collapsible>',
      props: [
        {
          name: 'status',
          type: "'pending' | 'running' | 'success' | 'error'",
          defaultValue: "'pending'",
          description: 'Execution state propagated to status glyph and border tint.',
        },
      ],
    },
    {
      name: 'ToolCallTrigger',
      description: 'Full-width header button revealing or hiding call details.',
      inherits: 'ComponentProps<typeof CollapsibleTrigger>',
      props: [],
    },
    {
      name: 'ToolCallName',
      description: 'Truncating monospace tool identifier.',
      props: [],
    },
    {
      name: 'ToolCallStatus',
      description: 'Animated status icon with optional text label.',
      inherits: "ComponentProps<'span'>",
      props: [
        {
          name: 'status',
          type: "'pending' | 'running' | 'success' | 'error'",
          description: 'Overrides status read from enclosing ToolCall context.',
        },
        {
          name: 'showLabel',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Displays Pending, Running, Done, or Error next to the glyph.',
        },
      ],
    },
    {
      name: 'ToolCallMeta',
      description: 'Right-aligned tabular-nums duration or payload metadata.',
      props: [],
    },
    {
      name: 'ToolCallContent',
      description: 'AutoHeight body panel holding arguments, output, or custom nodes.',
      inherits: 'ComponentProps<typeof CollapsibleContent>',
      props: [],
    },
    {
      name: 'ToolCallSection',
      description: 'Labeled input/output block with optional scrollable monospace code panel.',
      inherits: "ComponentProps<'div'>",
      props: [
        { name: 'label', type: 'string', description: 'Optional uppercase section heading.' },
        { name: 'code', type: 'string', description: 'Optional preformatted payload snippet.' },
      ],
    },
  ],
  accessibility: {
    roles: ['button', 'region'],
    ariaNotes: [
      'Inherits Base UI Collapsible ARIA attributes and labels status text visibly when showLabel is set.',
    ],
    keyboard: [
      { key: 'Enter / Space', behavior: 'Expands or collapses tool call arguments and output.' },
    ],
    focusAndMotion: [
      'Status glyph morphs cleanly via SwapIcon; spinner honors motion-reduce:animate-none.',
    ],
    narrowScreenNotes: [
      'Code sections use local overflow-x-auto scrolling so wide JSON payloads never overflow the page.',
    ],
  },
};
