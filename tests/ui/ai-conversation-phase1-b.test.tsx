import fs from 'node:fs';
import path from 'node:path';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState, type ReactElement } from 'react';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import {
  Citation,
  CitationContent,
  CitationFooter,
  CitationHeader,
  CitationQuote,
  CitationTitle,
  CitationTrigger,
  SourceStack,
  SourceStackContent,
  SourceStackItem,
  SourceStackTrigger,
} from '@/components/ui/citation';
import {
  MessageAction,
  MessageActionCopy,
  MessageActions,
  MessageFeedback,
  MessageFeedbackContent,
  MessageFeedbackReason,
  MessageFeedbackSubmit,
  MessageFeedbackTrigger,
  MessageVersions,
  useMessageFeedback,
  type MessageFeedbackPayload,
} from '@/components/ui/message-actions';
import {
  ModelPicker,
  ModelPickerContent,
  ModelPickerEffort,
  ModelPickerItem,
  ModelPickerList,
  ModelPickerMetric,
  ModelPickerNote,
  ModelPickerTrigger,
} from '@/components/ui/model-picker';
import { RubricMotionProvider } from '@/lib/motion';

afterEach(() => {
  cleanup();
});

function FeedbackNotesInput(): ReactElement {
  const { comment, setComment } = useMessageFeedback();
  return (
    <textarea
      aria-label="Notes"
      placeholder="Optional details"
      value={comment}
      onChange={(event) => setComment(event.target.value)}
    />
  );
}

function ControlledVersions(): ReactElement {
  const [version, setVersion] = useState(1);

  return (
    <RubricMotionProvider>
      <MessageActions aria-label="Message controls">
        <MessageVersions value={version} total={3} onValueChange={setVersion} />
      </MessageActions>
      <span data-testid="current-version">{String(version)}</span>
    </RubricMotionProvider>
  );
}

function ControlledModelPicker({
  onSelectLog,
  onEffortLog,
  closeOnSelect = true,
}: {
  readonly onSelectLog: string[];
  readonly onEffortLog: string[];
  readonly closeOnSelect?: boolean;
}): ReactElement {
  const [model, setModel] = useState('alpha');
  const [effort, setEffort] = useState('medium');

  return (
    <RubricMotionProvider>
      <ModelPicker
        value={model}
        onValueChange={(next) => {
          setModel(next);
          onSelectLog.push(next);
        }}
        effort={effort}
        onEffortChange={(next) => {
          setEffort(next);
          onEffortLog.push(next);
        }}
        closeOnSelect={closeOnSelect}
      >
        <ModelPickerTrigger>{model}</ModelPickerTrigger>
        <ModelPickerContent className={() => 'custom-picker-content'}>
          <ModelPickerList aria-label="Models">
            <ModelPickerItem value="alpha">
              <span>Alpha</span>
              <ModelPickerMetric label="Speed" value={4} />
            </ModelPickerItem>
            <ModelPickerItem
              value="disabled-model"
              disabled
              status="checking"
              statusText="Checking"
            >
              <span>Disabled</span>
            </ModelPickerItem>
            <ModelPickerItem value="beta" status="busy" statusText="High demand">
              <span>Beta</span>
            </ModelPickerItem>
          </ModelPickerList>
          <ModelPickerEffort />
          <ModelPickerNote>Effort applies to the next turn.</ModelPickerNote>
        </ModelPickerContent>
      </ModelPicker>
      <span data-testid="selected-model">{model}</span>
      <span data-testid="selected-effort">{effort}</span>
    </RubricMotionProvider>
  );
}

describe('Citation and SourceStack', () => {
  it('renders CitationTrigger as a focusable button, opens pure-React quote, and restores focus on Escape', async () => {
    const user = userEvent.setup();

    render(
      <RubricMotionProvider>
        <Citation>
          <CitationTrigger>[1]</CitationTrigger>
          <CitationContent className={() => 'custom-citation-content'}>
            <CitationHeader>docs.example.com</CitationHeader>
            <CitationTitle>Accessibility Notes</CitationTitle>
            <CitationQuote>
              Popovers stay <mark>keyboard-focusable</mark> on touch and desktop viewports.
            </CitationQuote>
            <CitationFooter>Section 2.4</CitationFooter>
          </CitationContent>
        </Citation>
      </RubricMotionProvider>,
    );

    const trigger = screen.getByRole<HTMLButtonElement>('button', { name: '[1]' });
    expect(trigger.tagName).toBe('BUTTON');
    expect(trigger.type).toBe('button');

    trigger.focus();
    expect(document.activeElement).toBe(trigger);

    await user.click(trigger);

    const content = await waitFor(() => {
      const node = document.querySelector('[data-slot="citation-content"]');
      if (node === null) {
        throw new Error('Expected citation content to mount');
      }
      return node;
    });

    expect(content.classList.contains('custom-citation-content')).toBe(true);
    expect(screen.getByText('docs.example.com')).toBeDefined();
    expect(screen.getByText('Accessibility Notes')).toBeDefined();
    expect(screen.getByText('keyboard-focusable').tagName).toBe('MARK');
    expect(screen.getByText('Section 2.4')).toBeDefined();

    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(document.querySelector('[data-slot="citation-content"]')).toBeNull();
    });
    expect(document.activeElement).toBe(trigger);
  });

  it('opens SourceStackContent with hover glide and renders anchor vs button items', async () => {
    const user = userEvent.setup();

    render(
      <RubricMotionProvider>
        <SourceStack>
          <SourceStackTrigger>2 sources</SourceStackTrigger>
          <SourceStackContent>
            <SourceStackItem href="https://example.com/spec">Spec doc</SourceStackItem>
            <SourceStackItem>Local note</SourceStackItem>
          </SourceStackContent>
        </SourceStack>
      </RubricMotionProvider>,
    );

    const trigger = screen.getByRole('button', { name: '2 sources' });
    await user.click(trigger);

    const content = await waitFor(() => {
      const node = document.querySelector('[data-slot="source-stack-content"]');
      if (node === null) {
        throw new Error('Expected source stack content to mount');
      }
      return node;
    });

    expect(content.getAttribute('data-hover-glide')).toBe('true');

    const anchorItem = screen.getByRole('link', { name: 'Spec doc' });
    const buttonItem = screen.getByRole<HTMLButtonElement>('button', { name: 'Local note' });
    expect(anchorItem.getAttribute('href')).toBe('https://example.com/spec');
    expect(anchorItem.getAttribute('data-slot')).toBe('source-stack-item');
    expect(buttonItem.type).toBe('button');
    expect(buttonItem.getAttribute('data-slot')).toBe('source-stack-item');
  });
});

describe('MessageActions', () => {
  it('renders a toolbar, copies via writeText with live announcements, and handles errors', async () => {
    const user = userEvent.setup();
    const copiedValues: string[] = [];

    const { rerender } = render(
      <RubricMotionProvider>
        <MessageActions aria-label="Response actions">
          <MessageActionCopy
            text="Hello world"
            resetDelay={4000}
            writeText={async (value) => {
              copiedValues.push(value);
            }}
          />
          <MessageAction aria-label="Retry">R</MessageAction>
        </MessageActions>
      </RubricMotionProvider>,
    );

    expect(screen.getByRole('toolbar', { name: 'Response actions' })).toBeDefined();
    expect(screen.getByRole('button', { name: 'Retry' }).getAttribute('data-slot')).toBe(
      'message-action',
    );

    const copyButton = screen.getByRole<HTMLButtonElement>('button', { name: 'Copy response' });
    expect(copyButton.dataset['copyStatus']).toBe('idle');

    await user.click(copyButton);
    await waitFor(() => {
      expect(copyButton.dataset['copyStatus']).toBe('copied');
    });
    expect(copiedValues).toEqual(['Hello world']);

    const statusRegion = screen.getByRole('status');
    expect(statusRegion.getAttribute('aria-live')).toBe('polite');
    const firstAnnouncement = statusRegion.textContent;
    expect(firstAnnouncement?.trim()).toBe('Copied');

    await user.click(copyButton);
    await waitFor(() => {
      expect(statusRegion.textContent).not.toBe(firstAnnouncement);
    });
    expect(copiedValues).toEqual(['Hello world', 'Hello world']);
    expect(statusRegion.textContent?.trim()).toBe('Copied');

    rerender(
      <RubricMotionProvider>
        <MessageActions aria-label="Response actions">
          <MessageActionCopy
            text="Fail me"
            resetDelay={4000}
            writeText={async () => {
              throw new Error('Clipboard unavailable');
            }}
          />
        </MessageActions>
      </RubricMotionProvider>,
    );

    const failButton = document.querySelector<HTMLButtonElement>(
      '[data-slot="message-action-copy"]',
    );
    if (failButton === null) {
      throw new Error('Expected copy button');
    }
    fireEvent.click(failButton);
    await waitFor(() => {
      expect(failButton.dataset['copyStatus']).toBe('error');
    });
    expect(screen.getByRole('status').textContent?.trim()).toBe('Copy failed');
  });

  it('steps MessageVersions 1 -> 2 -> 3 with boundary disabling', async () => {
    const user = userEvent.setup();
    render(<ControlledVersions />);

    const prev = screen.getByRole<HTMLButtonElement>('button', { name: 'Previous version' });
    const next = screen.getByRole<HTMLButtonElement>('button', { name: 'Next version' });

    expect(prev.disabled).toBe(true);
    expect(next.disabled).toBe(false);
    expect(screen.getByTestId('current-version').textContent).toBe('1');

    await user.click(next);
    expect(prev.disabled).toBe(false);
    expect(next.disabled).toBe(false);
    expect(screen.getByTestId('current-version').textContent).toBe('2');

    await user.click(next);
    expect(prev.disabled).toBe(false);
    expect(next.disabled).toBe(true);
    expect(screen.getByTestId('current-version').textContent).toBe('3');

    await user.click(prev);
    expect(screen.getByTestId('current-version').textContent).toBe('2');
  });

  it('toggles thumbs-up without opening popover and submits thumbs-down reasons from popover', async () => {
    const user = userEvent.setup();
    const submitted: MessageFeedbackPayload[] = [];

    render(
      <RubricMotionProvider>
        <MessageActions aria-label="Feedback actions">
          <MessageFeedback
            onFeedbackSubmit={(payload) => {
              submitted.push(payload);
            }}
          >
            <MessageFeedbackTrigger sentiment="up" />
            <MessageFeedbackTrigger sentiment="down" id="down-btn" />
            <MessageFeedbackContent>
              <MessageFeedbackReason value="inaccurate">Inaccurate</MessageFeedbackReason>
              <MessageFeedbackReason value="incomplete">Incomplete</MessageFeedbackReason>
              <FeedbackNotesInput />
              <MessageFeedbackSubmit>Send</MessageFeedbackSubmit>
            </MessageFeedbackContent>
          </MessageFeedback>
        </MessageActions>
      </RubricMotionProvider>,
    );

    const upButton = screen.getByRole<HTMLButtonElement>('button', { name: 'Good response' });
    const downButton = screen.getByRole<HTMLButtonElement>('button', { name: 'Needs improvement' });

    expect(downButton.id).toBe('down-btn');
    expect(downButton.getAttribute('aria-haspopup')).toBe('dialog');
    expect(downButton.getAttribute('aria-expanded')).toBe('false');

    expect(upButton.getAttribute('aria-pressed')).toBe('false');
    await user.click(upButton);
    expect(upButton.getAttribute('aria-pressed')).toBe('true');
    expect(document.querySelector('[data-slot="message-feedback-content"]')).toBeNull();

    await user.click(upButton);
    expect(upButton.getAttribute('aria-pressed')).toBe('false');

    await user.click(downButton);
    await waitFor(() => {
      expect(document.querySelector('[data-slot="message-feedback-content"]')).not.toBeNull();
    });
    expect(downButton.getAttribute('aria-pressed')).toBe('true');
    expect(downButton.getAttribute('aria-expanded')).toBe('true');
    expect(downButton.getAttribute('aria-controls')).toBeTruthy();

    const inaccurate = screen.getByRole('button', { name: 'Inaccurate' });
    await user.click(inaccurate);
    expect(inaccurate.getAttribute('aria-pressed')).toBe('true');

    const notes = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Notes' });
    await user.type(notes, 'Missed edge case');

    await user.click(screen.getByRole('button', { name: 'Send' }));

    await waitFor(() => {
      expect(document.querySelector('[data-slot="message-feedback-content"]')).toBeNull();
    });
    expect(submitted).toEqual([
      {
        value: 'down',
        reasons: ['inaccurate'],
        comment: 'Missed edge case',
      },
    ]);

    await user.click(downButton);
    await waitFor(() => {
      expect(screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Notes' }).value).toBe('');
    });
  });
});

describe('ModelPicker', () => {
  it('supports controlled model selection, keyboard roving focus, metrics, effort, and busy status', async () => {
    const user = userEvent.setup();
    const selectLog: string[] = [];
    const effortLog: string[] = [];

    render(<ControlledModelPicker onSelectLog={selectLog} onEffortLog={effortLog} />);

    const trigger = screen.getByRole('button', { name: /alpha/i });
    await user.click(trigger);

    const content = await waitFor(() => {
      const node = document.querySelector('[data-slot="model-picker-content"]');
      if (node === null) {
        throw new Error('Expected model picker content to mount');
      }
      return node;
    });

    expect(content.classList.contains('custom-picker-content')).toBe(true);
    expect(screen.getByRole('listbox', { name: 'Models' }).getAttribute('data-hover-glide')).toBe(
      'true',
    );
    expect(screen.getByRole('img', { name: 'Speed: 4 of 5' })).toBeDefined();
    expect(screen.getByText('High demand')).toBeDefined();
    expect(screen.getByText('Effort applies to the next turn.')).toBeDefined();

    const alphaOption = screen.getByRole('option', { name: /Alpha/i });
    const betaOption = screen.getByRole('option', { name: /Beta/i });
    expect(alphaOption.getAttribute('aria-selected')).toBe('true');
    expect(betaOption.getAttribute('aria-selected')).toBe('false');
    expect(betaOption.getAttribute('data-status')).toBe('busy');

    alphaOption.focus();
    await user.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(betaOption);

    await user.keyboard('{ArrowUp}');
    expect(document.activeElement).toBe(alphaOption);

    await user.click(screen.getByRole('radio', { name: 'High' }));
    expect(effortLog).toEqual(['high']);
    expect(screen.getByTestId('selected-effort').textContent).toBe('high');

    await user.click(betaOption);
    await waitFor(() => {
      expect(document.querySelector('[data-slot="model-picker-content"]')).toBeNull();
    });
    expect(selectLog).toEqual(['beta']);
    expect(screen.getByTestId('selected-model').textContent).toBe('beta');
  });

  it('prevents disabled ModelPickerTrigger from opening the popover', async () => {
    const user = userEvent.setup();
    render(
      <RubricMotionProvider>
        <ModelPicker defaultValue="alpha">
          <ModelPickerTrigger disabled>alpha</ModelPickerTrigger>
          <ModelPickerContent>
            <ModelPickerList aria-label="Models">
              <ModelPickerItem value="alpha">Alpha</ModelPickerItem>
            </ModelPickerList>
          </ModelPickerContent>
        </ModelPicker>
      </RubricMotionProvider>,
    );

    const trigger = screen.getByRole<HTMLButtonElement>('button', { name: /alpha/i });
    expect(trigger.disabled).toBe(true);
    await user.click(trigger);
    expect(document.querySelector('[data-slot="model-picker-content"]')).toBeNull();
  });

  it('keeps source files free of relative imports and banned patterns', () => {
    const files = ['citation.tsx', 'message-actions.tsx', 'model-picker.tsx'];
    for (const file of files) {
      const source = fs.readFileSync(
        path.resolve(import.meta.dirname, '../../registry/default/ui', file),
        'utf8',
      );
      expect(source).not.toMatch(/from\s+['"]\.\.?\//);
      expect(source).not.toMatch(
        /transition-all|animate-in|animate-out|dangerouslySetInnerHTML|bg-white|bg-zinc-|emerald-|amber-|filter:\s*blur\(|100vw|overflow-x:\s*hidden|\/Users\/|file:\.\.\//,
      );
    }
    const citationSource = fs.readFileSync(
      path.resolve(import.meta.dirname, '../../registry/default/ui/citation.tsx'),
      'utf8',
    );
    expect(citationSource).not.toMatch(/PreviewCard|HoverCard/i);
  });
});
