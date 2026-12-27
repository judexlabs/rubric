import { useState, type ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import {
  Thinking,
  ThinkingContent,
  ThinkingStep,
  ThinkingTimer,
  ThinkingTitle,
  ThinkingTrigger,
} from '@/components/ui/thinking';

function ThinkingDefaultDemo(): ReactElement {
  const [streaming, setStreaming] = useState(false);

  return (
    <div className="flex w-full max-w-md flex-col items-start gap-2">
      <Thinking streaming={streaming} collapseWhenDone defaultOpen>
        <ThinkingTrigger>
          <ThinkingTitle>{streaming ? 'Thinking...' : 'Thought through plan'}</ThinkingTitle>
          <ThinkingTimer />
        </ThinkingTrigger>
        <ThinkingContent>
          <ThinkingStep>Checked registry dependency graph.</ThinkingStep>
          <ThinkingStep>Verified neutral OKLCH contrast tokens.</ThinkingStep>
          <ThinkingStep>Confirmed reduced-motion fallbacks.</ThinkingStep>
        </ThinkingContent>
      </Thinking>
      <Button
        type="button"
        size="xs"
        variant="outline"
        onClick={() => setStreaming((prev) => !prev)}
      >
        {streaming ? 'Finish reasoning (auto-collapse)' : 'Start streaming'}
      </Button>
    </div>
  );
}

function ThinkingStaticDemo(): ReactElement {
  return (
    <Thinking className="w-full max-w-md">
      <ThinkingTrigger>
        <ThinkingTitle>Reasoning complete</ThinkingTitle>
        <ThinkingTimer seconds={14} />
      </ThinkingTrigger>
      <ThinkingContent>
        <ThinkingStep>Audited 12 new primitive manifests.</ThinkingStep>
        <ThinkingStep>Confirmed compiled JSON parity.</ThinkingStep>
      </ThinkingContent>
    </Thinking>
  );
}

export const THINKING_DEMO = {
  primary: ThinkingDefaultDemo,
  examples: [ThinkingStaticDemo],
} as const;
