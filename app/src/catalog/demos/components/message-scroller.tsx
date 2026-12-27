import { useState, type ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerViewport,
} from '@/components/ui/message-scroller';

function MessageScrollerDefaultDemo(): ReactElement {
  const [items, setItems] = useState([
    'Ready to verify.',
    'Loaded 76 registry manifests.',
    'Waiting for next turn.',
  ]);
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
      <Button
        size="sm"
        variant="outline"
        onClick={() => setItems((prev) => [...prev, `Event #${prev.length + 1}`])}
      >
        Append message
      </Button>
    </div>
  );
}

function MessageScrollerThresholdDemo(): ReactElement {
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
}

export const MESSAGE_SCROLLER_DEMO = {
  primary: MessageScrollerDefaultDemo,
  examples: [MessageScrollerThresholdDemo],
} as const;
