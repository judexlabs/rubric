import { AlertCircleIcon, CheckIcon, TerminalIcon } from 'lucide-react';
import type { ReactElement } from 'react';
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@/components/ui/trace';

function TraceDefaultDemo(): ReactElement {
  return (
    <Trace className="w-full max-w-md">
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
}

function TraceErrorDemo(): ReactElement {
  return (
    <Trace className="w-full max-w-md">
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
}

export const TRACE_DEMO = {
  primary: TraceDefaultDemo,
  examples: [TraceErrorDemo],
} as const;
