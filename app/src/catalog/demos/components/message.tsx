import type { ReactElement } from 'react';
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageGroup,
  MessageHeader,
} from '@/components/ui/message';

function MessageDefaultDemo(): ReactElement {
  return (
    <MessageGroup className="w-full max-w-md">
      <Message from="user">
        <MessageAvatar>
          <span className="flex size-7 items-center justify-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
            U
          </span>
        </MessageAvatar>
        <MessageContent>
          <MessageHeader>You · 09:41</MessageHeader>
          <p className="rounded-lg bg-muted px-3 py-2">Summarize the test results.</p>
        </MessageContent>
      </Message>
      <Message from="assistant">
        <MessageAvatar>
          <span className="flex size-7 items-center justify-center rounded-full border border-border bg-card text-xs font-medium">
            A
          </span>
        </MessageAvatar>
        <MessageContent>
          <MessageHeader>Assistant · 09:41</MessageHeader>
          <p>All 81 UI tests and chart token contrast checks passed.</p>
          <MessageFooter>0 errors · 0 warnings</MessageFooter>
        </MessageContent>
      </Message>
    </MessageGroup>
  );
}

function MessageSystemDemo(): ReactElement {
  return (
    <Message
      from="system"
      className="w-full max-w-md rounded-md border border-border bg-muted/50 px-3 py-2"
    >
      <MessageContent className="items-center text-xs text-muted-foreground">
        Connected to local MCP relay.
      </MessageContent>
    </Message>
  );
}

export const MESSAGE_DEMO = {
  primary: MessageDefaultDemo,
  examples: [MessageSystemDemo],
} as const;
