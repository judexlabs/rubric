import type { ReactElement } from 'react';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';

function ResizableDefaultDemo(): ReactElement {
  return (
    <ResizablePanelGroup
      orientation="horizontal"
      className="min-h-40 w-full rounded-lg border border-border"
    >
      <ResizablePanel defaultSize="35%">
        <div className="flex h-full items-center justify-center p-4 text-sm font-medium">
          Navigation
        </div>
      </ResizablePanel>
      <ResizableHandle withHandle />
      <ResizablePanel defaultSize="65%">
        <div className="flex h-full items-center justify-center p-4 text-sm text-muted-foreground">
          Workspace
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}

function ResizableVerticalDemo(): ReactElement {
  return (
    <ResizablePanelGroup
      orientation="vertical"
      className="min-h-48 w-full rounded-lg border border-border"
    >
      <ResizablePanel defaultSize="60%">
        <div className="flex h-full items-center justify-center p-4 text-sm font-medium">
          Editor
        </div>
      </ResizablePanel>
      <ResizableHandle />
      <ResizablePanel defaultSize="40%">
        <div className="flex h-full items-center justify-center p-4 text-sm text-muted-foreground">
          Output
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}

export const RESIZABLE_DEMO = {
  primary: ResizableDefaultDemo,
  examples: [ResizableVerticalDemo],
} as const;
