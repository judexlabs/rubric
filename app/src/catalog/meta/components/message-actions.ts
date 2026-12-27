import type { CatalogItemMeta } from '../../catalog-types.ts';

export const MESSAGE_ACTIONS_META: CatalogItemMeta = {
  slug: 'message-actions',
  title: 'Message Actions',
  kind: 'component',
  group: 'ai-conversation',
  summary:
    'Roving-focus AI message toolbar with clipboard copy status, rolling version switcher, and feedback reason popover.',
  previewMode: 'container',
  examples: [
    {
      id: 'default',
      title: 'Full Response Toolbar',
      description:
        'Combines copy status feedback, version stepping, thumbs voting, and reason capture.',
      code: `import { useState } from 'react';
import {
  MessageActionCopy,
  MessageActions,
  MessageFeedback,
  MessageFeedbackContent,
  MessageFeedbackReason,
  MessageFeedbackSubmit,
  MessageFeedbackTrigger,
  MessageVersions,
} from '@/components/ui/message-actions';

export function MessageActionsExample() {
  const [version, setVersion] = useState(2);

  return (
    <MessageActions aria-label="Message actions">
      <MessageActionCopy text="Rubric neutral OKLCH tokens." />
      <MessageVersions value={version} total={3} onValueChange={setVersion} />
      <MessageFeedback onFeedbackSubmit={() => {}}>
        <MessageFeedbackTrigger sentiment="up" />
        <MessageFeedbackTrigger sentiment="down" />
        <MessageFeedbackContent>
          <p className="text-xs font-medium text-foreground">What missed the mark?</p>
          <div className="flex flex-wrap gap-1.5">
            <MessageFeedbackReason value="accuracy">Accuracy</MessageFeedbackReason>
            <MessageFeedbackReason value="brevity">Too verbose</MessageFeedbackReason>
            <MessageFeedbackReason value="formatting">Formatting</MessageFeedbackReason>
          </div>
          <MessageFeedbackSubmit>Send feedback</MessageFeedbackSubmit>
        </MessageFeedbackContent>
      </MessageFeedback>
    </MessageActions>
  );
}`,
    },
    {
      id: 'custom-hook',
      title: 'Custom Comment Input with useMessageFeedback',
      description: 'Access feedback context state to bind a controlled note inside the popover.',
      code: `import { Textarea } from '@/components/ui/textarea';
import {
  MessageActions,
  MessageFeedback,
  MessageFeedbackContent,
  MessageFeedbackSubmit,
  MessageFeedbackTrigger,
  useMessageFeedback,
} from '@/components/ui/message-actions';

function FeedbackCommentField() {
  const { comment, setComment } = useMessageFeedback('FeedbackCommentField');
  return (
    <Textarea
      rows={2}
      value={comment}
      onChange={(event) => setComment(event.target.value)}
      placeholder="Optional note..."
      aria-label="Feedback comment"
    />
  );
}

export function MessageFeedbackExample() {
  return (
    <MessageActions aria-label="Feedback toolbar">
      <MessageFeedback onFeedbackSubmit={() => {}}>
        <MessageFeedbackTrigger sentiment="up" />
        <MessageFeedbackTrigger sentiment="down" />
        <MessageFeedbackContent>
          <FeedbackCommentField />
          <MessageFeedbackSubmit>Submit</MessageFeedbackSubmit>
        </MessageFeedbackContent>
      </MessageFeedback>
    </MessageActions>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'MessageActions',
      description: 'Roving-focus toolbar container wrapping Base UI Toolbar.Root.',
      inherits: 'Toolbar.Root.Props',
      props: [],
    },
    {
      name: 'MessageAction',
      description: 'Icon action button wired to Base UI Toolbar.Button.',
      inherits: "Omit<ButtonProps, 'render'>",
      props: [
        {
          name: 'focusableWhenDisabled',
          type: 'boolean',
          description: 'Keeps disabled button reachable via arrow roving focus.',
        },
      ],
    },
    {
      name: 'MessageActionCopy',
      description:
        'Clipboard copy button with SwapIcon confirmation and polite screen-reader announcements.',
      inherits: "Omit<MessageActionProps, 'children'>",
      props: [
        { name: 'text', type: 'string', description: 'Text written to the clipboard.' },
        {
          name: 'label',
          type: 'string',
          defaultValue: "'Copy response'",
          description: 'Idle accessible label.',
        },
        {
          name: 'copiedLabel',
          type: 'string',
          defaultValue: "'Copied'",
          description: 'Success accessible label and live status.',
        },
        {
          name: 'errorLabel',
          type: 'string',
          defaultValue: "'Copy failed'",
          description: 'Failure accessible label and live status.',
        },
        {
          name: 'writeText',
          type: '(value: string) => Promise<void>',
          description: 'Optional clipboard writer injection for custom environments or tests.',
        },
        {
          name: 'resetDelay',
          type: 'number',
          defaultValue: '1600',
          description: 'Milliseconds before resetting back to idle icon.',
        },
      ],
    },
    {
      name: 'MessageVersions',
      description: 'Previous/next response version stepper with RollingNumber counter.',
      inherits: "Omit<ComponentProps<'div'>, 'children'>",
      props: [
        { name: 'value', type: 'number', description: 'Active 1-based version number.' },
        { name: 'total', type: 'number', description: 'Total available versions.' },
        {
          name: 'onValueChange',
          type: '(next: number) => void',
          description: 'Called when stepping versions.',
        },
        {
          name: 'previousLabel',
          type: 'string',
          defaultValue: "'Previous version'",
          description: 'Accessible label for back button.',
        },
        {
          name: 'nextLabel',
          type: 'string',
          defaultValue: "'Next version'",
          description: 'Accessible label for forward button.',
        },
      ],
    },
    {
      name: 'MessageFeedback',
      description:
        'Feedback state provider managing sentiment, reason pills, comment, and popover.',
      props: [
        {
          name: 'value',
          type: "'up' | 'down' | null",
          description: 'Controlled sentiment selection.',
        },
        {
          name: 'defaultValue',
          type: "'up' | 'down' | null",
          defaultValue: 'null',
          description: 'Initial uncontrolled sentiment.',
        },
        {
          name: 'onValueChange',
          type: '(value: MessageFeedbackValue) => void',
          description: 'Called when sentiment changes.',
        },
        { name: 'comment', type: 'string', description: 'Controlled comment text.' },
        {
          name: 'onCommentChange',
          type: '(comment: string) => void',
          description: 'Called when comment updates.',
        },
        {
          name: 'onFeedbackSubmit',
          type: '(payload: MessageFeedbackPayload) => void',
          description: 'Called when submitting negative feedback details.',
        },
      ],
    },
    {
      name: 'useMessageFeedback',
      description:
        'Context hook returning current sentiment, reasons, comment, popover controls, and submitFeedback.',
      props: [
        {
          name: 'name',
          type: 'string',
          defaultValue: "'useMessageFeedback'",
          description: 'Component label used in missing-provider error messages.',
        },
      ],
    },
    {
      name: 'MessageFeedbackTrigger',
      description: 'Thumbs-up toggle or thumbs-down popover trigger wired to Toolbar.Button.',
      inherits: "Omit<MessageActionProps, 'aria-pressed'>",
      props: [
        {
          name: 'sentiment',
          type: "'up' | 'down'",
          description: 'Sentiment controlled by this trigger.',
        },
        { name: 'label', type: 'string', description: 'Optional accessible label override.' },
      ],
    },
    {
      name: 'MessageFeedbackContent',
      description: 'Popover panel for selecting reasons and notes.',
      inherits: 'PopoverContentProps',
      props: [],
    },
    {
      name: 'MessageFeedbackReason',
      description: 'Toggleable reason chip with aria-pressed state.',
      inherits: "Omit<ComponentProps<'button'>, 'value'>",
      props: [
        {
          name: 'value',
          type: 'string',
          description: 'Reason identifier included in submission payload.',
        },
      ],
    },
    {
      name: 'MessageFeedbackSubmit',
      description: 'Button submitting the collected negative feedback payload.',
      inherits: 'ButtonProps',
      props: [],
    },
  ],
  accessibility: {
    roles: ['toolbar', 'button', 'group', 'status', 'dialog'],
    ariaNotes: [
      'MessageActions uses Base UI Toolbar roving tabindex across enabled action buttons.',
      'MessageActionCopy announces copied/error results through an sr-only polite live region.',
    ],
    keyboard: [
      { key: 'ArrowLeft / ArrowRight', behavior: 'Moves focus across toolbar actions.' },
      { key: 'Enter / Space', behavior: 'Copies text, steps versions, or opens feedback popover.' },
    ],
    focusAndMotion: [
      'Copy icons swap via SwapIcon and version counts roll via RollingNumber with reduced-motion fallback.',
    ],
    narrowScreenNotes: [
      'Toolbar applies flex-wrap so controls stay reachable inside narrow mobile chat bubbles.',
    ],
  },
};
