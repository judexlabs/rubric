import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
  AttachmentTrigger,
} from '@/components/ui/attachment';
import { Bubble, BubbleContent, BubbleGroup, BubbleReactions } from '@/components/ui/bubble';
import { Marker, MarkerContent, MarkerIcon } from '@/components/ui/marker';
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageGroup,
  MessageHeader,
} from '@/components/ui/message';
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerViewport,
} from '@/components/ui/message-scroller';
import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireError,
  QuestionnaireInput,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSkip,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from '@/components/ui/questionnaire';
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@/components/ui/trace';
import { RubricMotionProvider } from '@/lib/motion';

afterEach(() => {
  cleanup();
});

describe('Wave 6 AI & Conversation primitives', () => {
  it('renders Attachment with trigger, error status, and actions', () => {
    render(
      <AttachmentGroup>
        <Attachment status="error">
          <AttachmentTrigger>
            <AttachmentMedia>Doc</AttachmentMedia>
            <AttachmentContent>
              <AttachmentTitle>report.pdf</AttachmentTitle>
              <AttachmentDescription>Upload failed</AttachmentDescription>
            </AttachmentContent>
          </AttachmentTrigger>
          <AttachmentActions>
            <AttachmentAction aria-label="Remove report.pdf">X</AttachmentAction>
          </AttachmentActions>
        </Attachment>
      </AttachmentGroup>,
    );
    const root = screen.getByRole('list').firstElementChild;
    expect(root?.getAttribute('data-status')).toBe('error');
    expect(screen.getByRole('button', { name: 'Remove report.pdf' })).toBeDefined();
  });

  it('renders Bubble, Marker, and Message with accessible roles', () => {
    render(
      <MessageGroup>
        <Marker variant="separator">
          <MarkerIcon>*</MarkerIcon>
          <MarkerContent>Today</MarkerContent>
        </Marker>
        <Message from="assistant">
          <MessageAvatar>A</MessageAvatar>
          <MessageContent>
            <MessageHeader>Assistant</MessageHeader>
            <BubbleGroup side="start">
              <Bubble side="start">
                <BubbleContent side="start" variant="muted">
                  Ready.
                </BubbleContent>
                <BubbleReactions>
                  <button type="button">+1 1</button>
                </BubbleReactions>
              </Bubble>
            </BubbleGroup>
            <MessageFooter>Done</MessageFooter>
          </MessageContent>
        </Message>
      </MessageGroup>,
    );
    expect(screen.getByRole('separator')).toBeDefined();
    expect(screen.getByRole('article').getAttribute('data-from')).toBe('assistant');
    expect(screen.getByRole('group', { name: 'Message reactions' })).toBeDefined();
  });

  it('pauses MessageScroller on upward scroll and resumes via jump button', () => {
    const { container } = render(
      <RubricMotionProvider>
        <MessageScroller threshold={32}>
          <MessageScrollerViewport>
            <MessageScrollerContent>
              <MessageScrollerItem>Hello</MessageScrollerItem>
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton />
        </MessageScroller>
      </RubricMotionProvider>,
    );
    const root = container.querySelector('[data-slot="message-scroller"]');
    const viewport = screen.getByRole('log');
    Object.defineProperty(viewport, 'scrollHeight', { value: 600, configurable: true });
    Object.defineProperty(viewport, 'clientHeight', { value: 200, configurable: true });
    Object.defineProperty(viewport, 'scrollTop', { value: 0, writable: true, configurable: true });

    fireEvent.scroll(viewport);
    expect(root?.getAttribute('data-auto-scroll-paused')).toBe('true');

    const jumpBtn = screen.getByRole('button', { name: 'Scroll to latest message' });
    fireEvent.click(jumpBtn);
    expect(root?.getAttribute('data-auto-scroll-paused')).toBe('false');
    expect(viewport.scrollTop).toBe(600);
  });

  it('runs Questionnaire single, validation, multiple, freeform, and skip flows', () => {
    let completedAnswers: Record<string, string | readonly string[]> | null = null;
    let completedSkipped: readonly string[] = [];

    render(
      <RubricMotionProvider>
        <Questionnaire
          onComplete={(answers, skipped) => {
            completedAnswers = answers;
            completedSkipped = skipped;
          }}
        >
          <QuestionnaireProgress />
          <QuestionnaireItem name="surface" mode="single" required>
            <QuestionnaireTitle>Target</QuestionnaireTitle>
            <QuestionnaireDescription>Select one.</QuestionnaireDescription>
            <QuestionnaireChoices>
              <QuestionnaireChoice value="web">Web</QuestionnaireChoice>
              <QuestionnaireChoice value="cli">CLI</QuestionnaireChoice>
            </QuestionnaireChoices>
          </QuestionnaireItem>
          <QuestionnaireItem name="tags" mode="multiple">
            <QuestionnaireTitle>Tags</QuestionnaireTitle>
            <QuestionnaireChoices>
              <QuestionnaireChoice value="a11y">A11y</QuestionnaireChoice>
              <QuestionnaireChoice value="motion">Motion</QuestionnaireChoice>
            </QuestionnaireChoices>
          </QuestionnaireItem>
          <QuestionnaireItem name="notes" mode="freeform">
            <QuestionnaireTitle>Notes</QuestionnaireTitle>
            <QuestionnaireInput aria-label="Notes" />
          </QuestionnaireItem>
          <QuestionnaireError />
          <QuestionnaireActions>
            <QuestionnairePrevious />
            <QuestionnaireSkip />
            <QuestionnaireNext />
            <QuestionnaireSubmit />
          </QuestionnaireActions>
        </Questionnaire>
      </RubricMotionProvider>,
    );

    expect(screen.queryByRole('button', { name: 'Submit' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('alert').textContent).toContain('Please answer');

    fireEvent.click(screen.getByRole('radio', { name: 'Web' }));
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('checkbox', { name: 'A11y' })).toBeDefined();

    fireEvent.click(screen.getByRole('checkbox', { name: 'A11y' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Motion' }));
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));

    expect(screen.queryByRole('button', { name: 'Next' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Submit' })).toBeDefined();
    fireEvent.change(screen.getByRole('textbox', { name: 'Notes' }), {
      target: { value: 'Strict OKLCH' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    fireEvent.click(screen.getByRole('button', { name: 'Skip' }));

    expect(completedAnswers).toEqual({
      surface: 'web',
      tags: ['a11y', 'motion'],
      notes: 'Strict OKLCH',
    });
    expect(completedSkipped).toEqual(['notes']);
  });

  it('renders Trace timeline with collapsible step', () => {
    render(
      <RubricMotionProvider>
        <Trace>
          <TraceLine>
            <TraceIcon status="success">OK</TraceIcon>
            <div>
              <TraceTitle>Build</TraceTitle>
              <TraceDescription>Passed</TraceDescription>
            </div>
          </TraceLine>
          <TraceLine>
            <TraceIcon status="error">!</TraceIcon>
            <TraceCollapsible>
              <TraceCollapsibleTrigger>Logs</TraceCollapsibleTrigger>
              <TraceCollapsibleContent>Stack details</TraceCollapsibleContent>
            </TraceCollapsible>
          </TraceLine>
        </Trace>
      </RubricMotionProvider>,
    );
    expect(screen.getByText('Build')).toBeDefined();
    const trigger = screen.getByRole('button', { name: 'Logs' });
    fireEvent.click(trigger);
    expect(screen.getByText('Stack details')).toBeDefined();
  });
});
