import { useState, type ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import {
  StatusPill,
  StatusPillAction,
  StatusPillGlyph,
  StatusPillLabel,
  StatusPillMeta,
  StatusPillProgress,
  type StatusPillState,
} from '@/components/ui/status-pill';

const STATES: readonly StatusPillState[] = [
  'idle',
  'thinking',
  'reading',
  'working',
  'waiting',
  'done',
];

const STATE_LABELS: Record<StatusPillState, string> = {
  idle: 'Ready',
  thinking: 'Thinking...',
  reading: 'Reading files',
  working: 'Applying edits',
  waiting: 'Awaiting input',
  done: 'Completed',
};

function StatusPillDefaultDemo(): ReactElement {
  const [state, setState] = useState<StatusPillState>('thinking');

  return (
    <div className="flex flex-col items-start gap-3">
      <StatusPill state={state}>
        <StatusPillGlyph />
        <StatusPillLabel>{STATE_LABELS[state]}</StatusPillLabel>
        <StatusPillMeta>{state === 'done' ? '1.4s' : 'live'}</StatusPillMeta>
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
}

function StatusPillBarDemo(): ReactElement {
  const [progress, setProgress] = useState<number | undefined>(68);

  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <StatusPill state={progress === 100 ? 'done' : 'working'} variant="bar">
        <StatusPillGlyph />
        <StatusPillLabel>Indexing catalog</StatusPillLabel>
        <StatusPillMeta>{progress !== undefined ? `${progress}%` : 'Working...'}</StatusPillMeta>
        <StatusPillAction onClick={() => setProgress((prev) => (prev === undefined ? 68 : 100))}>
          {progress === 100 ? 'Done' : 'Boost'}
        </StatusPillAction>
        <StatusPillProgress value={progress} />
      </StatusPill>
      <div className="flex gap-1.5">
        <Button type="button" size="xs" variant="outline" onClick={() => setProgress(68)}>
          68%
        </Button>
        <Button type="button" size="xs" variant="outline" onClick={() => setProgress(undefined)}>
          Indeterminate
        </Button>
      </div>
    </div>
  );
}

export const STATUS_PILL_DEMO = {
  primary: StatusPillDefaultDemo,
  examples: [StatusPillBarDemo],
} as const;
