import fs from 'node:fs';
import path from 'node:path';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState, type ReactElement } from 'react';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import {
  Composer,
  ComposerActions,
  ComposerAttachments,
  ComposerFooter,
  ComposerInput,
  ComposerSubmit,
  ComposerTools,
} from '@/components/ui/composer';
import {
  StatusPill,
  StatusPillAction,
  StatusPillGlyph,
  StatusPillLabel,
  StatusPillMeta,
  StatusPillProgress,
  type StatusPillState,
} from '@/components/ui/status-pill';
import {
  Thinking,
  ThinkingContent,
  ThinkingStep,
  ThinkingTimer,
  ThinkingTitle,
  ThinkingTrigger,
} from '@/components/ui/thinking';
import {
  ToolCall,
  ToolCallContent,
  ToolCallMeta,
  ToolCallName,
  ToolCallSection,
  ToolCallStatus,
  ToolCallTrigger,
  type ToolCallStatusValue,
} from '@/components/ui/tool-call';
import { RubricMotionProvider } from '@/lib/motion';

afterEach(() => {
  cleanup();
});

function ControlledComposer({
  onSubmit,
  onStop,
  busy = false,
}: {
  readonly onSubmit: (value: string) => void;
  readonly onStop?: () => void;
  readonly busy?: boolean;
}): ReactElement {
  const [value, setValue] = useState('Draft prompt');

  return (
    <RubricMotionProvider>
      <Composer
        value={value}
        onValueChange={setValue}
        onSubmit={onSubmit}
        busy={busy}
        onStop={onStop}
      >
        <ComposerInput aria-label="Prompt" placeholder="Ask anything..." />
        <ComposerFooter>
          <ComposerTools>
            <span data-testid="tool-slot">Attach</span>
          </ComposerTools>
          <ComposerActions>
            <ComposerSubmit />
          </ComposerActions>
        </ComposerFooter>
      </Composer>
      <span data-testid="controlled-value">{value}</span>
    </RubricMotionProvider>
  );
}

describe('Composer', () => {
  it('submits non-empty uncontrolled input on Enter and clears value', async () => {
    const user = userEvent.setup();
    const submitted: string[] = [];

    render(
      <RubricMotionProvider>
        <Composer
          onSubmit={(value) => {
            submitted.push(value);
          }}
        >
          <ComposerAttachments>
            <span>brief.md</span>
          </ComposerAttachments>
          <ComposerInput aria-label="Message" placeholder="Write a message" />
          <ComposerFooter>
            <ComposerTools>
              <span>Tools</span>
            </ComposerTools>
            <ComposerActions>
              <ComposerSubmit />
            </ComposerActions>
          </ComposerFooter>
        </Composer>
      </RubricMotionProvider>,
    );

    const input = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Message' });
    const submit = screen.getByRole<HTMLButtonElement>('button', { name: 'Send message' });
    expect(submit.disabled).toBe(true);
    expect(submit.dataset['state']).toBe('idle');
    expect(
      screen.getByText('brief.md').closest('[data-slot="composer-attachments"]'),
    ).not.toBeNull();

    await user.type(input, 'Ship it');
    expect(submit.disabled).toBe(false);

    await user.keyboard('{Enter}');
    expect(submitted).toEqual(['Ship it']);
    expect(input.value).toBe('');
    expect(submit.disabled).toBe(true);
  });

  it('does not submit on Shift+Enter, empty/whitespace, IME composition, or busy state', () => {
    const submitted: string[] = [];
    const stopped: string[] = [];

    const { rerender } = render(
      <RubricMotionProvider>
        <Composer
          onSubmit={(value) => {
            submitted.push(value);
          }}
          onStop={() => {
            stopped.push('stop');
          }}
        >
          <ComposerInput aria-label="Message" />
          <ComposerFooter>
            <ComposerActions>
              <ComposerSubmit />
            </ComposerActions>
          </ComposerFooter>
        </Composer>
      </RubricMotionProvider>,
    );

    const input = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Message' });

    fireEvent.change(input, { target: { value: '   ' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(submitted).toEqual([]);

    fireEvent.change(input, { target: { value: 'Line 1' } });
    fireEvent.keyDown(input, { key: 'Enter', shiftKey: true });
    expect(submitted).toEqual([]);

    fireEvent.keyDown(input, { key: 'Enter', isComposing: true });
    expect(submitted).toEqual([]);

    rerender(
      <RubricMotionProvider>
        <Composer
          defaultValue="Working prompt"
          busy
          onSubmit={(value) => {
            submitted.push(value);
          }}
          onStop={() => {
            stopped.push('stop');
          }}
        >
          <ComposerInput aria-label="Message" />
          <ComposerFooter>
            <ComposerActions>
              <ComposerSubmit />
            </ComposerActions>
          </ComposerFooter>
        </Composer>
      </RubricMotionProvider>,
    );

    fireEvent.keyDown(input, { key: 'Enter' });
    expect(submitted).toEqual([]);

    const stopButton = screen.getByRole<HTMLButtonElement>('button', { name: 'Stop generating' });
    expect(stopButton.type).toBe('button');
    expect(stopButton.disabled).toBe(false);
    expect(stopButton.dataset['state']).toBe('busy');

    fireEvent.click(stopButton);
    expect(stopped).toEqual(['stop']);
    expect(submitted).toEqual([]);
  });

  it('supports controlled value and leaves clearing to the parent on submit', async () => {
    const user = userEvent.setup();
    const submitted: string[] = [];

    render(
      <ControlledComposer
        onSubmit={(value) => {
          submitted.push(value);
        }}
      />,
    );

    const input = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Prompt' });
    expect(input.value).toBe('Draft prompt');

    await user.click(screen.getByRole('button', { name: 'Send message' }));
    expect(submitted).toEqual(['Draft prompt']);
    expect(screen.getByTestId('controlled-value').textContent).toBe('Draft prompt');
  });

  it('propagates disabled state to input and submit button', () => {
    render(
      <RubricMotionProvider>
        <Composer defaultValue="Blocked" disabled onSubmit={() => {}}>
          <ComposerInput aria-label="Blocked prompt" />
          <ComposerFooter>
            <ComposerActions>
              <ComposerSubmit />
            </ComposerActions>
          </ComposerFooter>
        </Composer>
      </RubricMotionProvider>,
    );

    const input = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Blocked prompt' });
    const submit = screen.getByRole<HTMLButtonElement>('button', { name: 'Send message' });
    expect(input.disabled).toBe(true);
    expect(submit.disabled).toBe(true);
  });
});

describe('StatusPill', () => {
  it('emits data-state for all 6 states and applies shimmer only to active states', () => {
    const cases: readonly { readonly state: StatusPillState; readonly shimmer: boolean }[] = [
      { state: 'idle', shimmer: false },
      { state: 'thinking', shimmer: true },
      { state: 'reading', shimmer: true },
      { state: 'working', shimmer: true },
      { state: 'waiting', shimmer: false },
      { state: 'done', shimmer: false },
    ];

    for (const { state, shimmer } of cases) {
      const { container, unmount } = render(
        <RubricMotionProvider>
          <StatusPill state={state} variant="pill">
            <StatusPillGlyph />
            <StatusPillLabel>{`State: ${state}`}</StatusPillLabel>
            <StatusPillMeta>2s</StatusPillMeta>
          </StatusPill>
        </RubricMotionProvider>,
      );

      const root = container.querySelector('[data-slot="status-pill"]');
      const label = container.querySelector('[data-slot="status-pill-label"]');
      expect(root?.getAttribute('role')).toBe('status');
      expect(root?.getAttribute('aria-live')).toBe('polite');
      expect(root?.getAttribute('data-state')).toBe(state);
      expect(root?.getAttribute('data-variant')).toBe('pill');
      expect(label?.classList.contains('rubric-shimmer')).toBe(false);
      expect(Boolean(label?.querySelector('.rubric-shimmer'))).toBe(shimmer);
      unmount();
    }
  });

  it('renders bar variant with action and determinate progressbar', () => {
    const actions: string[] = [];

    const { container } = render(
      <RubricMotionProvider>
        <StatusPill state="working" variant="bar">
          <StatusPillGlyph />
          <StatusPillLabel>Indexing workspace</StatusPillLabel>
          <StatusPillMeta>42%</StatusPillMeta>
          <StatusPillAction
            onClick={() => {
              actions.push('cancel');
            }}
          >
            Cancel
          </StatusPillAction>
          <StatusPillProgress value={42} />
        </StatusPill>
      </RubricMotionProvider>,
    );

    const root = container.querySelector('[data-slot="status-pill"]');
    const progress = screen.getByRole('progressbar');
    expect(root?.getAttribute('data-variant')).toBe('bar');
    expect(progress.getAttribute('aria-valuenow')).toBe('42');
    expect(progress.getAttribute('aria-valuemin')).toBe('0');
    expect(progress.getAttribute('aria-valuemax')).toBe('100');

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(actions).toEqual(['cancel']);
  });

  it('renders indeterminate progressbar with a full-width pulsing fill', () => {
    render(
      <RubricMotionProvider>
        <StatusPill state="working" variant="bar">
          <StatusPillGlyph />
          <StatusPillLabel>Analyzing files</StatusPillLabel>
          <StatusPillProgress />
        </StatusPill>
      </RubricMotionProvider>,
    );

    const progress = screen.getByRole('progressbar');
    const fill = progress.firstElementChild;
    expect(progress.hasAttribute('aria-valuenow')).toBe(false);
    expect(fill?.classList.contains('w-full')).toBe(true);
    expect(fill?.classList.contains('w-1/3')).toBe(false);
    expect(fill?.className).toContain('rubric-bar-pulse');
  });
});

describe('Thinking', () => {
  it('toggles open/closed via trigger and formats timer with rubric-numeric', async () => {
    const user = userEvent.setup();

    render(
      <RubricMotionProvider>
        <Thinking streaming>
          <ThinkingTrigger>
            <ThinkingTitle>Reasoning</ThinkingTitle>
            <ThinkingTimer seconds={12} />
          </ThinkingTrigger>
          <ThinkingContent>
            <ThinkingStep>Inspecting schema constraints</ThinkingStep>
          </ThinkingContent>
        </Thinking>
      </RubricMotionProvider>,
    );

    const trigger = screen.getByRole('button', { name: /Reasoning/ });
    const title = screen.getByText('Reasoning');
    const timer = title
      .closest('[data-slot="thinking-trigger"]')
      ?.querySelector('[data-slot="thinking-timer"]');

    expect(title.classList.contains('rubric-shimmer')).toBe(true);
    expect(timer?.className).toContain('rubric-numeric');
    expect(timer?.textContent).toBe('12s');
    expect(screen.queryByText('Inspecting schema constraints')).toBeNull();

    await user.click(trigger);
    expect(screen.getByText('Inspecting schema constraints')).toBeDefined();

    await user.click(trigger);
    await waitFor(() => {
      expect(screen.queryByText('Inspecting schema constraints')).toBeNull();
    });
  });

  it('auto-collapses after streaming transitions true -> false when collapseWhenDone is set', async () => {
    const { rerender } = render(
      <RubricMotionProvider>
        <Thinking defaultOpen streaming collapseWhenDone>
          <ThinkingTrigger>
            <ThinkingTitle>Planning edits</ThinkingTitle>
            <ThinkingTimer seconds={65} />
          </ThinkingTrigger>
          <ThinkingContent>
            <ThinkingStep>Checking types</ThinkingStep>
          </ThinkingContent>
        </Thinking>
      </RubricMotionProvider>,
    );

    const trigger = screen.getByRole('button', { name: /Planning edits/ });
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByText('1m 05s')).toBeDefined();

    rerender(
      <RubricMotionProvider>
        <Thinking defaultOpen streaming={false} collapseWhenDone>
          <ThinkingTrigger>
            <ThinkingTitle>Planning edits</ThinkingTitle>
            <ThinkingTimer seconds={65} />
          </ThinkingTrigger>
          <ThinkingContent>
            <ThinkingStep>Checking types</ThinkingStep>
          </ThinkingContent>
        </Thinking>
      </RubricMotionProvider>,
    );

    expect(screen.getByText('Planning edits').classList.contains('rubric-shimmer')).toBe(false);
    await waitFor(
      () => {
        expect(trigger.getAttribute('aria-expanded')).toBe('false');
      },
      { timeout: 1200 },
    );
  });
});

describe('ToolCall', () => {
  it('emits data-status for all 4 statuses and toggles input/output sections', async () => {
    const user = userEvent.setup();
    const statuses: readonly ToolCallStatusValue[] = ['pending', 'running', 'success', 'error'];
    const statusLabels: Record<ToolCallStatusValue, string> = {
      pending: 'Pending',
      running: 'Running',
      success: 'Done',
      error: 'Error',
    };

    for (const status of statuses) {
      const { container, unmount } = render(
        <RubricMotionProvider>
          <ToolCall status={status}>
            <ToolCallTrigger>
              <ToolCallStatus />
              <ToolCallName>read_file</ToolCallName>
              <ToolCallMeta>14ms</ToolCallMeta>
            </ToolCallTrigger>
            <ToolCallContent>
              <ToolCallSection label="Input" code='{"path":"README.md"}' />
              <ToolCallSection label="Output" code='{"ok":true}' />
            </ToolCallContent>
          </ToolCall>
        </RubricMotionProvider>,
      );

      const root = container.querySelector('[data-slot="tool-call"]');
      const srLabel = container.querySelector('[data-slot="tool-call-status"] .sr-only');
      expect(root?.getAttribute('data-status')).toBe(status);
      expect(root?.className.includes('border-destructive/40') ?? false).toBe(status === 'error');
      expect(srLabel?.textContent).toBe(statusLabels[status]);
      unmount();
    }

    render(
      <RubricMotionProvider>
        <ToolCall status="success">
          <ToolCallTrigger>
            <ToolCallStatus />
            <ToolCallName>search_docs</ToolCallName>
            <ToolCallMeta>28ms</ToolCallMeta>
          </ToolCallTrigger>
          <ToolCallContent>
            <ToolCallSection label="Input" code='{"query":"motion"}' />
            <ToolCallSection label="Output" code='{"hits":3}' />
          </ToolCallContent>
        </ToolCall>
      </RubricMotionProvider>,
    );

    const trigger = screen.getByRole('button', { name: /search_docs/ });
    expect(screen.queryByText('{"query":"motion"}')).toBeNull();

    await user.click(trigger);
    expect(screen.getByText('Input')).toBeDefined();
    expect(screen.getByText('{"query":"motion"}').tagName).toBe('CODE');
    expect(screen.getByText('{"hits":3}').closest('pre')).not.toBeNull();

    await user.click(trigger);
    await waitFor(() => {
      expect(screen.queryByText('{"query":"motion"}')).toBeNull();
    });
  });

  it('keeps tool-call.tsx free of shiki and highlight imports', () => {
    const sourcePath = path.resolve(import.meta.dirname, '../../registry/default/ui/tool-call.tsx');
    const source = fs.readFileSync(sourcePath, 'utf8');
    expect(source).not.toMatch(/shiki|@\/lib\/highlight|@\/lib\/code-tokens/i);
  });
});
