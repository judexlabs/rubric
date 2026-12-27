import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { InfoIcon } from 'lucide-react';
import { useState, type ReactElement } from 'react';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import {
  Banner,
  BannerActions,
  BannerContent,
  BannerDescription,
  BannerDismiss,
  BannerIcon,
  BannerTitle,
} from '@/components/ui/banner';
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
  NumberFieldScrubArea,
} from '@/components/ui/number-field';
import { SegmentedControl, SegmentedControlItem } from '@/components/ui/segmented-control';
import { RubricMotionProvider } from '@/lib/motion';

afterEach(() => {
  cleanup();
});

function ControlledSegmentedControl(): ReactElement {
  const [value, setValue] = useState('low');

  return (
    <div>
      <span data-testid="selected-value">{value}</span>
      <SegmentedControl
        aria-label="Reasoning effort"
        value={value}
        onValueChange={(next) => {
          setValue(String(next));
        }}
      >
        <SegmentedControlItem value="low">Low</SegmentedControlItem>
        <SegmentedControlItem value="medium">Medium</SegmentedControlItem>
        <SegmentedControlItem value="high">High</SegmentedControlItem>
      </SegmentedControl>
    </div>
  );
}

describe('NumberField', () => {
  it('steps by step on increment/decrement clicks and clamps at min/max', async () => {
    const user = userEvent.setup();

    render(
      <NumberField defaultValue={4} min={0} max={8} step={2}>
        <NumberFieldScrubArea>Quantity</NumberFieldScrubArea>
        <NumberFieldGroup prefix="$" suffix="USD">
          <NumberFieldDecrement />
          <NumberFieldInput aria-label="Quantity" />
          <NumberFieldIncrement />
        </NumberFieldGroup>
      </NumberField>,
    );

    const input = screen.getByRole('textbox', { name: 'Quantity' });
    const increment = screen.getByRole('button', { name: 'Increase' });
    const decrement = screen.getByRole('button', { name: 'Decrease' });
    const scrubArea = screen.getByText('Quantity');

    expect(input.dataset['slot']).toBe('number-field-input');
    expect(input.className).toContain('rubric-numeric');
    expect(input.className).toContain('tabular-nums');
    expect(scrubArea.dataset['slot']).toBe('number-field-scrub-area');
    expect(scrubArea.className).toContain('cursor-ew-resize');
    expect(screen.getByText('$').dataset['slot']).toBe('number-field-prefix');
    expect(screen.getByText('USD').dataset['slot']).toBe('number-field-suffix');
    expect(input).toHaveProperty('value', '4');

    await user.click(increment);
    expect(input).toHaveProperty('value', '6');

    await user.click(increment);
    expect(input).toHaveProperty('value', '8');
    expect(increment).toHaveProperty('disabled', true);

    await user.click(increment);
    expect(input).toHaveProperty('value', '8');

    await user.click(decrement);
    await user.click(decrement);
    await user.click(decrement);
    await user.click(decrement);
    expect(input).toHaveProperty('value', '0');
    expect(decrement).toHaveProperty('disabled', true);

    await user.click(decrement);
    expect(input).toHaveProperty('value', '0');
  });

  it('binds size tokens and honors aria-invalid and disabled styling', async () => {
    const user = userEvent.setup();

    const { container } = render(
      <div>
        <NumberField defaultValue={1} disabled>
          <NumberFieldGroup size="sm" aria-invalid="true" data-testid="group-sm">
            <NumberFieldDecrement />
            <NumberFieldInput aria-label="Disabled count" />
            <NumberFieldIncrement />
          </NumberFieldGroup>
        </NumberField>
        <NumberField defaultValue={2}>
          <NumberFieldGroup size="lg" data-testid="group-lg">
            <NumberFieldDecrement />
            <NumberFieldInput aria-label="Large count" aria-invalid="true" />
            <NumberFieldIncrement />
          </NumberFieldGroup>
        </NumberField>
      </div>,
    );

    const groupSm = screen.getByTestId('group-sm');
    const groupLg = screen.getByTestId('group-lg');
    const disabledInput = screen.getByRole('textbox', { name: 'Disabled count' });
    const invalidInput = screen.getByRole('textbox', { name: 'Large count' });

    expect(groupSm.dataset['slot']).toBe('number-field-group');
    expect(groupSm.className).toContain('h-[var(--control-h-sm)]');
    expect(groupSm.getAttribute('aria-invalid')).toBe('true');
    expect(groupSm.hasAttribute('data-disabled')).toBe(true);
    expect(groupSm.className).toContain('aria-invalid:border-destructive');
    expect(groupLg.className).toContain('h-[var(--control-h-lg)]');
    expect(groupLg.className).toContain('has-[[aria-invalid=true]]:border-destructive');
    expect(invalidInput.getAttribute('aria-invalid')).toBe('true');
    expect(disabledInput).toHaveProperty('disabled', true);

    const firstIncrement = container.querySelector(
      '[data-testid="group-sm"] [data-slot="number-field-increment"]',
    );
    if (firstIncrement !== null) {
      await user.click(firstIncrement);
    }
    expect(disabledInput).toHaveProperty('value', '1');
  });
});

describe('SegmentedControl', () => {
  it('renders radiogroup semantics, updates via click and arrow keys, and skips disabled items', async () => {
    const user = userEvent.setup();
    const changes: string[] = [];

    render(
      <RubricMotionProvider>
        <SegmentedControl
          aria-label="View mode"
          defaultValue="grid"
          onValueChange={(next) => {
            changes.push(String(next));
          }}
        >
          <SegmentedControlItem value="grid">Grid</SegmentedControlItem>
          <SegmentedControlItem value="list">List</SegmentedControlItem>
          <SegmentedControlItem value="table" disabled>
            Table
          </SegmentedControlItem>
        </SegmentedControl>
      </RubricMotionProvider>,
    );

    const group = screen.getByRole('radiogroup', { name: 'View mode' });
    const grid = screen.getByRole('radio', { name: 'Grid' });
    const list = screen.getByRole('radio', { name: 'List' });
    const table = screen.getByRole('radio', { name: 'Table' });

    expect(group.dataset['slot']).toBe('segmented-control');
    expect(group.dataset['orientation']).toBe('horizontal');
    expect(grid.dataset['slot']).toBe('segmented-control-item');
    expect(grid.getAttribute('aria-checked')).toBe('true');
    expect(list.getAttribute('aria-checked')).toBe('false');
    expect(table.getAttribute('aria-checked')).toBe('false');
    expect(grid.querySelector('[data-slot="segmented-control-indicator"]')).not.toBeNull();
    expect(list.querySelector('[data-slot="segmented-control-indicator"]')).toBeNull();

    await user.click(list);
    expect(list.getAttribute('aria-checked')).toBe('true');
    expect(grid.getAttribute('aria-checked')).toBe('false');
    expect(list.querySelector('[data-slot="segmented-control-indicator"]')).not.toBeNull();

    await user.click(table);
    expect(table.getAttribute('aria-checked')).toBe('false');
    expect(list.getAttribute('aria-checked')).toBe('true');

    list.focus();
    await user.keyboard('{ArrowLeft}');
    expect(grid.getAttribute('aria-checked')).toBe('true');
    expect(list.getAttribute('aria-checked')).toBe('false');
    expect(changes).toEqual(['list', 'grid']);
  });

  it('supports controlled value updates and vertical orientation data attribute', async () => {
    const user = userEvent.setup();

    render(
      <div>
        <ControlledSegmentedControl />
        <SegmentedControl aria-label="Direction" orientation="vertical" defaultValue="top">
          <SegmentedControlItem value="top">Top</SegmentedControlItem>
          <SegmentedControlItem value="bottom">Bottom</SegmentedControlItem>
        </SegmentedControl>
      </div>,
    );

    const medium = screen.getByRole('radio', { name: 'Medium' });
    await user.click(medium);
    expect(medium.getAttribute('aria-checked')).toBe('true');
    expect(screen.getByTestId('selected-value').textContent).toBe('medium');

    const verticalGroup = screen.getByRole('radiogroup', { name: 'Direction' });
    expect(verticalGroup.dataset['orientation']).toBe('vertical');
  });

  it('scopes flex-1 to horizontal fullWidth items only', () => {
    render(
      <div>
        <SegmentedControl aria-label="Horizontal full" fullWidth defaultValue="a">
          <SegmentedControlItem value="a">Alpha</SegmentedControlItem>
          <SegmentedControlItem value="b">Beta</SegmentedControlItem>
        </SegmentedControl>
        <SegmentedControl
          aria-label="Vertical full"
          orientation="vertical"
          fullWidth
          defaultValue="x"
        >
          <SegmentedControlItem value="x">X-ray</SegmentedControlItem>
          <SegmentedControlItem value="y">Yankee</SegmentedControlItem>
        </SegmentedControl>
      </div>,
    );

    const alpha = screen.getByRole('radio', { name: 'Alpha' });
    const xray = screen.getByRole('radio', { name: 'X-ray' });
    expect(alpha.className.split(/\s+/)).toContain('flex-1');
    expect(xray.className.split(/\s+/)).not.toContain('flex-1');
    expect(xray.className.split(/\s+/)).toContain('w-full');
  });
});

describe('Banner', () => {
  it('renders all 5 semantic variants with appropriate ARIA roles and compound slots', () => {
    const variants = ['default', 'muted', 'success', 'warning', 'destructive'] as const;

    render(
      <div>
        {variants.map((variant) => (
          <Banner key={variant} variant={variant}>
            <BannerIcon>
              <InfoIcon />
            </BannerIcon>
            <BannerContent>
              <BannerTitle>{`Title ${variant}`}</BannerTitle>
              <BannerDescription>{`Description ${variant}`}</BannerDescription>
            </BannerContent>
            <BannerActions>
              <button type="button">{`Action ${variant}`}</button>
            </BannerActions>
          </Banner>
        ))}
      </div>,
    );

    const statuses = screen.getAllByRole('status');
    const alerts = screen.getAllByRole('alert');
    expect(statuses).toHaveLength(3);
    expect(alerts).toHaveLength(2);

    for (const variant of variants) {
      const title = screen.getByText(`Title ${variant}`);
      const description = screen.getByText(`Description ${variant}`);
      const banner = title.closest<HTMLElement>('[data-slot="banner"]');
      expect(banner?.dataset['variant']).toBe(variant);
      expect(title.dataset['slot']).toBe('banner-title');
      expect(description.dataset['slot']).toBe('banner-description');
      expect(banner?.querySelector('[data-slot="banner-icon"]')?.getAttribute('aria-hidden')).toBe(
        'true',
      );
      expect(banner?.querySelector('[data-slot="banner-content"]')).not.toBeNull();
      expect(banner?.querySelector('[data-slot="banner-actions"]')).not.toBeNull();
      expect(banner?.className).not.toMatch(/emerald|amber|bg-white|bg-zinc-|transition-all/);
    }
  });

  it('dismisses banner and calls onOpenChange(false) when BannerDismiss is clicked', async () => {
    const user = userEvent.setup();
    const events: boolean[] = [];

    render(
      <RubricMotionProvider>
        <Banner
          onOpenChange={(open) => {
            events.push(open);
          }}
        >
          <BannerContent>
            <BannerTitle>Scheduled maintenance</BannerTitle>
          </BannerContent>
          <BannerDismiss />
        </Banner>
      </RubricMotionProvider>,
    );

    expect(screen.getByText('Scheduled maintenance')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Dismiss banner' }));

    expect(events).toEqual([false]);
    await waitFor(() => {
      expect(screen.queryByText('Scheduled maintenance')).toBeNull();
    });
    expect(screen.queryByRole('button', { name: 'Undo' })).toBeNull();
  });

  it('shows undo strip on dismissal and restores banner when Undo is clicked', async () => {
    const user = userEvent.setup();
    const events: boolean[] = [];
    let undoCount = 0;

    render(
      <RubricMotionProvider>
        <Banner
          undoLabel="Undo"
          dismissedLabel="Notice dismissed."
          onOpenChange={(open) => {
            events.push(open);
          }}
          onUndo={() => {
            undoCount += 1;
          }}
        >
          <BannerContent>
            <BannerTitle>API keys rotated</BannerTitle>
          </BannerContent>
          <BannerDismiss />
        </Banner>
      </RubricMotionProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Dismiss banner' }));
    expect(events).toEqual([false]);

    await waitFor(() => {
      expect(screen.getByText('Notice dismissed.')).toBeTruthy();
    });

    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(undoCount).toBe(1);
    expect(events).toEqual([false, true]);

    await waitFor(() => {
      expect(screen.getByText('API keys rotated')).toBeTruthy();
    });

    await user.click(screen.getByRole('button', { name: 'Dismiss banner' }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Close dismissed banner' })).toBeTruthy();
    });
    await user.click(screen.getByRole('button', { name: 'Close dismissed banner' }));
    await waitFor(() => {
      expect(screen.queryByText('Notice dismissed.')).toBeNull();
    });
  });

  it('does not render undo strip on initial closed mount or controlled close without dismiss', async () => {
    const user = userEvent.setup();

    function ControlledBanner(): ReactElement {
      const [open, setOpen] = useState(true);
      return (
        <div>
          <button
            type="button"
            onClick={() => {
              setOpen(true);
            }}
          >
            Reopen
          </button>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
            }}
          >
            Hide externally
          </button>
          <Banner open={open} onOpenChange={setOpen} undoLabel="Undo">
            <BannerContent>
              <BannerTitle>Controlled banner</BannerTitle>
            </BannerContent>
            <BannerDismiss />
          </Banner>
        </div>
      );
    }

    render(
      <RubricMotionProvider>
        <div>
          <Banner defaultOpen={false} undoLabel="Undo" />
          <Banner open={false} undoLabel="Undo" />
          <ControlledBanner />
        </div>
      </RubricMotionProvider>,
    );

    expect(screen.queryByText('Banner dismissed.')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Undo' })).toBeNull();

    await user.click(screen.getByRole('button', { name: 'Dismiss banner' }));
    await waitFor(() => {
      expect(screen.getByText('Banner dismissed.')).toBeTruthy();
    });

    await user.click(screen.getByRole('button', { name: 'Reopen' }));
    await waitFor(() => {
      expect(screen.getByText('Controlled banner')).toBeTruthy();
    });

    await user.click(screen.getByRole('button', { name: 'Hide externally' }));
    await waitFor(() => {
      expect(screen.queryByText('Controlled banner')).toBeNull();
    });
    expect(screen.queryByText('Banner dismissed.')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Undo' })).toBeNull();
  });
});
