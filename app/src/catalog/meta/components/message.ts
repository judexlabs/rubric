import type { CatalogItemMeta } from '../../catalog-types.ts';

export const MESSAGE_META: CatalogItemMeta = {
  slug: 'message',
  title: 'Message',
  kind: 'component',
  group: 'ai-conversation',
  summary:
    'Zero-dependency article layout primitives structuring sender avatar, header metadata, body content, and footer actions for AI conversations.',
  previewMode: 'container',
  examples: [
    {
      id: 'default',
      title: 'Assistant & User Turns',
      description: 'Reverse row alignment automatically for user turns via data-from.',
      code: `import { Message, MessageAvatar, MessageContent, MessageFooter, MessageGroup, MessageHeader } from '@/components/ui/message';

export function MessageExample() {
  return (
    <MessageGroup className="max-w-md">
      <Message from="user">
        <MessageAvatar>
          <span className="flex size-7 items-center justify-center rounded-full bg-primary text-xs font-medium text-primary-foreground">U</span>
        </MessageAvatar>
        <MessageContent>
          <MessageHeader>You · 09:41</MessageHeader>
          <p className="rounded-lg bg-muted px-3 py-2">Summarize the test results.</p>
        </MessageContent>
      </Message>
      <Message from="assistant">
        <MessageAvatar>
          <span className="flex size-7 items-center justify-center rounded-full border border-border bg-card text-xs font-medium">A</span>
        </MessageAvatar>
        <MessageContent>
          <MessageHeader>Assistant · 09:41</MessageHeader>
          <p>All 81 UI tests and chart token contrast checks passed.</p>
          <MessageFooter>0 errors · 0 warnings</MessageFooter>
        </MessageContent>
      </Message>
    </MessageGroup>
  );
}`,
    },
    {
      id: 'system',
      title: 'System Notice',
      description: 'Centered turn layout for system-level messages.',
      code: `import { Message, MessageContent } from '@/components/ui/message';

export function MessageSystemExample() {
  return (
    <Message from="system" className="max-w-md rounded-md border border-border bg-muted/50 px-3 py-2">
      <MessageContent className="items-center text-xs text-muted-foreground">
        Connected to local MCP relay.
      </MessageContent>
    </Message>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Message',
      description: 'Semantic article container representing one conversation turn.',
      props: [
        {
          name: 'from',
          type: "'user' | 'assistant' | 'system'",
          defaultValue: "'assistant'",
          description:
            'Sets data-from attribute and directional alignment without invalid ARIA roles.',
        },
      ],
    },
    { name: 'MessageGroup', description: 'Vertical stack of conversation messages.', props: [] },
    {
      name: 'MessageAvatar',
      description: 'Fixed-width avatar slot aligned with message top.',
      props: [],
    },
    { name: 'MessageHeader', description: 'Sender name and timestamp metadata line.', props: [] },
    { name: 'MessageContent', description: 'Flexible message body column.', props: [] },
    { name: 'MessageFooter', description: 'Secondary actions or telemetry footer.', props: [] },
  ],
  accessibility: {
    roles: ['article'],
    ariaNotes: ['Uses semantic <article> with data-from rather than overriding ARIA role.'],
    keyboard: [
      {
        key: 'Tab',
        behavior:
          'Container is non-focusable; interactive links, buttons, or attachments inside remain in natural tab order.',
      },
    ],
    focusAndMotion: ['Pure structural CSS layout with zero external dependencies.'],
    narrowScreenNotes: [
      'Uses min-w-0 flex-1 so nested code blocks or attachments never force overflow.',
    ],
  },
};
