import { useState, type ReactElement } from 'react';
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

function ToolCallDefaultDemo(): ReactElement {
  const [status, setStatus] = useState<ToolCallStatusValue>('success');

  return (
    <div className="flex w-full max-w-lg flex-col gap-2">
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
}

function ToolCallErrorDemo(): ReactElement {
  return (
    <ToolCall status="error" className="w-full max-w-lg">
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
}

export const TOOL_CALL_DEMO = {
  primary: ToolCallDefaultDemo,
  examples: [ToolCallErrorDemo],
} as const;
