import { useState, type ReactElement } from 'react';
import {
  MessageActionCopy,
  MessageActions,
  MessageFeedback,
  MessageFeedbackContent,
  MessageFeedbackReason,
  MessageFeedbackSubmit,
  MessageFeedbackTrigger,
  MessageVersions,
  useMessageFeedback,
} from '@/components/ui/message-actions';
import { Textarea } from '@/components/ui/textarea';

function MessageActionsDefaultDemo(): ReactElement {
  const [version, setVersion] = useState(2);
  const [submitted, setSubmitted] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-start gap-2">
      <MessageActions aria-label="Message actions">
        <MessageActionCopy text="Rubric neutral OKLCH tokens." />
        <MessageVersions value={version} total={3} onValueChange={setVersion} />
        <MessageFeedback
          onFeedbackSubmit={(payload) => {
            setSubmitted(
              payload.reasons.length > 0 ? payload.reasons.join(', ') : 'general feedback',
            );
          }}
        >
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
      {submitted !== null ? (
        <p className="text-xs text-muted-foreground">Feedback recorded: {submitted}</p>
      ) : null}
    </div>
  );
}

function FeedbackCommentField(): ReactElement {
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

function MessageFeedbackHookDemo(): ReactElement {
  const [note, setNote] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-start gap-2">
      <MessageActions aria-label="Feedback toolbar">
        <MessageFeedback onFeedbackSubmit={(payload) => setNote(payload.comment || 'Empty note')}>
          <MessageFeedbackTrigger sentiment="up" />
          <MessageFeedbackTrigger sentiment="down" />
          <MessageFeedbackContent>
            <FeedbackCommentField />
            <MessageFeedbackSubmit>Submit</MessageFeedbackSubmit>
          </MessageFeedbackContent>
        </MessageFeedback>
      </MessageActions>
      {note !== null ? <p className="text-xs text-muted-foreground">Submitted: {note}</p> : null}
    </div>
  );
}

export const MESSAGE_ACTIONS_DEMO = {
  primary: MessageActionsDefaultDemo,
  examples: [MessageFeedbackHookDemo],
} as const;
