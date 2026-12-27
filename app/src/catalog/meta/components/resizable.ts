import type { CatalogItemMeta } from '../../catalog-types.ts';

export const RESIZABLE_META: CatalogItemMeta = {
  slug: 'resizable',
  title: 'Resizable',
  kind: 'component',
  group: 'layout-data',
  summary:
    'Split-pane layout primitives wrapping react-resizable-panels v4 Group, Panel, and Separator with keyboard-accessible handles.',
  previewMode: 'container',
  examples: [
    {
      id: 'default',
      title: 'Horizontal Split',
      description: 'Two resizable panes separated by a handle with a grip indicator.',
      code: `import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';

export function ResizableExample() {
  return (
    <ResizablePanelGroup orientation="horizontal" className="min-h-40 w-full rounded-lg border border-border">
      <ResizablePanel defaultSize="35%">
        <div className="flex h-full items-center justify-center p-4 text-sm font-medium">Navigation</div>
      </ResizablePanel>
      <ResizableHandle withHandle />
      <ResizablePanel defaultSize="65%">
        <div className="flex h-full items-center justify-center p-4 text-sm text-muted-foreground">Workspace</div>
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}`,
    },
    {
      id: 'vertical',
      title: 'Vertical Stack',
      description: 'Stacked panes split along the vertical axis.',
      code: `import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';

export function ResizableVerticalExample() {
  return (
    <ResizablePanelGroup orientation="vertical" className="min-h-48 w-full rounded-lg border border-border">
      <ResizablePanel defaultSize="60%">
        <div className="flex h-full items-center justify-center p-4 text-sm font-medium">Editor</div>
      </ResizablePanel>
      <ResizableHandle />
      <ResizablePanel defaultSize="40%">
        <div className="flex h-full items-center justify-center p-4 text-sm text-muted-foreground">Output</div>
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'ResizablePanelGroup',
      description: 'Flex container wrapping react-resizable-panels Group.',
      props: [
        {
          name: 'orientation',
          type: "'horizontal' | 'vertical'",
          defaultValue: "'horizontal'",
          description: 'Axis along which child panels are arranged.',
        },
      ],
    },
    {
      name: 'ResizablePanel',
      description: 'Individual resizable region with min-w-0 clipping.',
      props: [
        {
          name: 'defaultSize',
          type: 'number | string',
          description: 'Initial panel size percentage or pixel value.',
        },
      ],
    },
    {
      name: 'ResizableHandle',
      description: 'Accessible Separator bar between panels.',
      props: [
        {
          name: 'withHandle',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Renders a visible grip pill centered on the divider.',
        },
      ],
    },
  ],
  accessibility: {
    roles: ['separator'],
    ariaNotes: ['react-resizable-panels exposes separator orientation and value bounds.'],
    keyboard: [
      { key: 'Arrow keys', behavior: 'Resizes adjacent panels along the split axis.' },
      { key: 'Home / End', behavior: 'Collapses or expands panels to configured bounds.' },
    ],
    focusAndMotion: ['Shows a high-contrast focus ring on the active separator bar.'],
    narrowScreenNotes: ['Applies min-w-0 to panels so inner content wraps instead of overflowing.'],
  },
};
