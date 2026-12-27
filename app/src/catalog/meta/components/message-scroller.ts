import type { CatalogItemMeta } from '../../catalog-types.ts';

export const MESSAGE_SCROLLER_META: CatalogItemMeta = {
  slug: 'message-scroller',
  title: 'Message Scroller',
  kind: 'component',
  group: 'ai-conversation',
  summary:
    'Auto-anchoring streaming conversation viewport that pauses auto-scroll when reading older turns and animates a jump-to-latest control.',
  previewMode: 'container',
  examples: [
    {
      id: 'default',
      title: 'Streaming Transcript',
      description: 'Append messages while staying pinned to the bottom until scrolled upward.',
      code: `import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { MessageScroller, MessageScrollerButton, MessageScrollerContent, MessageScrollerItem, MessageScrollerViewport } from '@/components/ui/message-scroller';

export function MessageScrollerExample() {
  const [items, setItems] = useState(['Ready to verify.', 'Loaded 76 registry manifests.']);
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <div className="flex h-44 flex-col rounded-lg border border-border">
        <MessageScroller>
          <MessageScrollerViewport>
            <MessageScrollerContent>
              {items.map((text, idx) => (
                <MessageScrollerItem key={idx} className="rounded-md bg-muted px-3 py-2 text-sm">
                  {text}
                </MessageScrollerItem>
              ))}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton />
        </MessageScroller>
      </div>
      <Button size="sm" variant="outline" onClick={() => setItems((prev) => [...prev, \`Event #\${prev.length + 1}\`])}>
        Append message
      </Button>
    </div>
  );
}`,
    },
    {
      id: 'threshold',
      title: 'Custom Threshold',
      description: 'Tune bottom-snap sensitivity with the threshold prop.',
      code: `import { MessageScroller, MessageScrollerButton, MessageScrollerContent, MessageScrollerItem, MessageScrollerViewport } from '@/components/ui/message-scroller';

export function MessageScrollerThresholdExample() {
  return (
    <div className="flex h-36 w-full max-w-md flex-col rounded-lg border border-border">
      <MessageScroller threshold={64}>
        <MessageScrollerViewport>
          <MessageScrollerContent>
            {['First turn', 'Second turn', 'Third turn', 'Latest turn'].map((label) => (
              <MessageScrollerItem key={label} className="text-sm text-muted-foreground">
                {label}
              </MessageScrollerItem>
            ))}
          </MessageScrollerContent>
        </MessageScrollerViewport>
        <MessageScrollerButton />
      </MessageScroller>
    </div>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'MessageScroller',
      description: 'State provider tracking bottom proximity and auto-scroll pause state.',
      props: [
        {
          name: 'threshold',
          type: 'number',
          defaultValue: '32',
          description: 'Pixel distance from the bottom still considered pinned.',
        },
      ],
    },
    {
      name: 'MessageScrollerViewport',
      description: 'Polite ARIA log scroll container.',
      props: [],
    },
    {
      name: 'MessageScrollerContent',
      description: 'Observed flex column hosting turns.',
      props: [],
    },
    {
      name: 'MessageScrollerItem',
      description: 'Min-width-safe wrapper for each turn.',
      props: [],
    },
    {
      name: 'MessageScrollerButton',
      description: 'Animated jump-to-latest button shown when scrolled away from bottom.',
      props: [],
    },
    {
      name: 'useMessageScroller',
      description: 'Hook exposing scrollToBottom, pauseAutoScroll, and bottom flags.',
      props: [],
    },
  ],
  accessibility: {
    roles: ['log', 'button'],
    ariaNotes: [
      'Viewport sets role="log" and aria-live="polite" for streaming message updates.',
      'Jump button provides aria-label="Scroll to latest message".',
    ],
    keyboard: [{ key: 'Enter / Space', behavior: 'Activates the jump-to-latest button.' }],
    focusAndMotion: ['Uses RUBRIC_MOTION.snappy and respects prefers-reduced-motion.'],
    narrowScreenNotes: ['Guards ResizeObserver availability and uses overflow-y-auto clipping.'],
  },
};
