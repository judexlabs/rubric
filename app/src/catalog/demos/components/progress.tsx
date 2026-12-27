import type { ReactElement } from 'react';
import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from '@/components/ui/progress';

function ProgressDeterminateDemo(): ReactElement {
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
}

function ProgressIndeterminateDemo(): ReactElement {
  return <Progress value={null} aria-label="Indexing repository" className="w-full max-w-xs" />;
}

export const PROGRESS_DEMO = {
  primary: ProgressDeterminateDemo,
  examples: [ProgressIndeterminateDemo],
} as const;
