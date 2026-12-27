import { ShieldCheckIcon } from 'lucide-react';
import type { ReactElement } from 'react';
import { Marker, MarkerContent, MarkerIcon } from '@/components/ui/marker';

function MarkerDefaultDemo(): ReactElement {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Marker variant="separator">
        <MarkerContent>Today</MarkerContent>
      </Marker>
      <Marker variant="muted">
        <MarkerContent>Context compacted · 42 KB saved</MarkerContent>
      </Marker>
    </div>
  );
}

function MarkerIconDemo(): ReactElement {
  return (
    <Marker variant="outline">
      <MarkerIcon>
        <ShieldCheckIcon />
      </MarkerIcon>
      <MarkerContent>Sandbox verified</MarkerContent>
    </Marker>
  );
}

export const MARKER_DEMO = {
  primary: MarkerDefaultDemo,
  examples: [MarkerIconDemo],
} as const;
