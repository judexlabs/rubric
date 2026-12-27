import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState, type ReactElement } from 'react';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import {
  FilterMenu,
  FilterMenuChip,
  FilterMenuChips,
  FilterMenuClear,
  FilterMenuContent,
  FilterMenuCount,
  FilterMenuTrigger,
  type FilterMenuField,
  type FilterMenuFilter,
} from '@/components/ui/filter-menu';
import {
  Stepper,
  StepperContent,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperList,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from '@/components/ui/stepper';
import { RubricMotionProvider } from '@/lib/motion';

afterEach(() => {
  cleanup();
});

const SAMPLE_FIELDS: readonly FilterMenuField[] = [
  {
    key: 'status',
    label: 'Status',
    options: [
      { value: 'open', label: 'Open', count: 12 },
      { value: 'closed', label: 'Closed', count: 5 },
    ],
  },
  {
    key: 'priority',
    label: 'Priority',
    operators: ['equals', 'not'],
    options: [
      { value: 'high', label: 'High', count: 3 },
      { value: 'low', label: 'Low', count: 9 },
    ],
  },
];

function LinearStepperHarness(): ReactElement {
  const [step, setStep] = useState(0);

  return (
    <RubricMotionProvider>
      <button
        type="button"
        onClick={() => {
          setStep((current) => Math.min(current + 1, 2));
        }}
      >
        Advance
      </button>
      <Stepper value={step} onValueChange={setStep} linear>
        <StepperList>
          <StepperItem step={0}>
            <StepperTrigger>
              <StepperIndicator />
              <StepperTitle>Account</StepperTitle>
            </StepperTrigger>
          </StepperItem>
          <StepperSeparator step={0} />
          <StepperItem step={1}>
            <StepperTrigger>
              <StepperIndicator />
              <StepperTitle>Workspace</StepperTitle>
            </StepperTrigger>
          </StepperItem>
          <StepperSeparator step={1} />
          <StepperItem step={2}>
            <StepperTrigger>
              <StepperIndicator />
              <StepperTitle>Review</StepperTitle>
            </StepperTrigger>
          </StepperItem>
        </StepperList>
        <StepperContent step={0}>Account details</StepperContent>
        <StepperContent step={1}>Workspace setup</StepperContent>
        <StepperContent step={2}>Final review</StepperContent>
      </Stepper>
    </RubricMotionProvider>
  );
}

describe('Stepper', () => {
  it('renders 3 steps with aria-current on the active step and only active StepperContent', async () => {
    const user = userEvent.setup();
    const changes: number[] = [];

    render(
      <RubricMotionProvider>
        <Stepper
          defaultValue={0}
          onValueChange={(next) => {
            changes.push(next);
          }}
        >
          <StepperList>
            <StepperItem step={0}>
              <StepperTrigger>
                <StepperIndicator />
                <span>
                  <StepperTitle>Plan</StepperTitle>
                  <StepperDescription>Choose scope</StepperDescription>
                </span>
              </StepperTrigger>
            </StepperItem>
            <StepperSeparator step={0} />
            <StepperItem step={1}>
              <StepperTrigger>
                <StepperIndicator />
                <StepperTitle>Build</StepperTitle>
              </StepperTrigger>
            </StepperItem>
            <StepperSeparator step={1} />
            <StepperItem step={2}>
              <StepperTrigger>
                <StepperIndicator />
                <StepperTitle>Ship</StepperTitle>
              </StepperTrigger>
            </StepperItem>
          </StepperList>
          <StepperContent step={0}>Plan panel</StepperContent>
          <StepperContent step={1}>Build panel</StepperContent>
          <StepperContent step={2}>Ship panel</StepperContent>
        </Stepper>
      </RubricMotionProvider>,
    );

    const list = screen.getByRole('list');
    expect(list.dataset['slot']).toBe('stepper-list');
    expect(list.dataset['orientation']).toBe('horizontal');

    const step0 = screen.getByRole('button', { name: /Plan/ });
    const step1 = screen.getByRole('button', { name: /Build/ });
    const step2 = screen.getByRole('button', { name: /Ship/ });

    expect(step0.getAttribute('aria-current')).toBe('step');
    expect(step1.getAttribute('aria-current')).toBeNull();
    expect(step2.getAttribute('aria-current')).toBeNull();
    expect(step0.closest<HTMLElement>('[data-slot="stepper-item"]')?.dataset['status']).toBe(
      'active',
    );
    expect(step1.closest<HTMLElement>('[data-slot="stepper-item"]')?.dataset['status']).toBe(
      'upcoming',
    );
    expect(screen.getByText('Plan panel')).toBeTruthy();
    expect(screen.queryByText('Build panel')).toBeNull();
    expect(screen.queryByText('Ship panel')).toBeNull();
    expect(step0.querySelector('[data-slot="stepper-indicator"]')?.textContent).toBe('1');
    expect(step0.querySelector('[data-slot="stepper-indicator"] svg')).toBeNull();

    await user.click(step1);

    expect(changes).toEqual([1]);
    expect(step0.getAttribute('aria-current')).toBeNull();
    expect(step1.getAttribute('aria-current')).toBe('step');
    expect(step0.closest<HTMLElement>('[data-slot="stepper-item"]')?.dataset['status']).toBe(
      'complete',
    );
    expect(screen.queryByText('Plan panel')).toBeNull();
    expect(screen.getByText('Build panel')).toBeTruthy();

    await waitFor(() => {
      expect(step0.querySelector('[data-slot="stepper-indicator"] svg')).not.toBeNull();
    });

    const separators = list.querySelectorAll<HTMLElement>('[data-slot="stepper-separator"]');
    expect(separators).toHaveLength(2);
    expect(separators[0]?.dataset['status']).toBe('complete');
    expect(separators[1]?.dataset['status']).toBe('upcoming');
    expect(separators[0]?.className).not.toMatch(/transition-all/);
  });

  it('enforces linear progression while allowing backward navigation to reached steps', async () => {
    const user = userEvent.setup();

    render(<LinearStepperHarness />);

    const account = screen.getByRole('button', { name: /Account/ });
    const workspace = screen.getByRole('button', { name: /Workspace/ });
    const review = screen.getByRole('button', { name: /Review/ });

    expect(workspace).toHaveProperty('disabled', true);
    expect(review).toHaveProperty('disabled', true);

    await user.click(review);
    expect(account.getAttribute('aria-current')).toBe('step');
    expect(screen.getByText('Account details')).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Advance' }));
    expect(workspace.getAttribute('aria-current')).toBe('step');
    expect(workspace).toHaveProperty('disabled', false);
    expect(review).toHaveProperty('disabled', true);
    expect(screen.getByText('Workspace setup')).toBeTruthy();

    await user.click(account);
    expect(account.getAttribute('aria-current')).toBe('step');
    expect(workspace).toHaveProperty('disabled', false);
    expect(review).toHaveProperty('disabled', true);

    await user.click(workspace);
    expect(workspace.getAttribute('aria-current')).toBe('step');
  });

  it('moves focus across enabled triggers with arrow keys, Home, and End', async () => {
    const user = userEvent.setup();

    render(
      <Stepper defaultValue={0} orientation="vertical">
        <StepperList>
          <StepperItem step={0}>
            <StepperTrigger>
              <StepperIndicator />
              <StepperTitle>First</StepperTitle>
            </StepperTrigger>
          </StepperItem>
          <StepperItem step={1} disabled>
            <StepperTrigger>
              <StepperIndicator />
              <StepperTitle>Disabled</StepperTitle>
            </StepperTrigger>
          </StepperItem>
          <StepperItem step={2}>
            <StepperTrigger>
              <StepperIndicator />
              <StepperTitle>Third</StepperTitle>
            </StepperTrigger>
          </StepperItem>
          <StepperItem step={3}>
            <StepperTrigger>
              <StepperIndicator />
              <StepperTitle>Fourth</StepperTitle>
            </StepperTrigger>
          </StepperItem>
        </StepperList>
      </Stepper>,
    );

    expect(screen.getByRole('list').dataset['orientation']).toBe('vertical');

    const first = screen.getByRole('button', { name: /First/ });
    const third = screen.getByRole('button', { name: /Third/ });
    const fourth = screen.getByRole('button', { name: /Fourth/ });

    first.focus();
    await user.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(third);

    await user.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(fourth);

    await user.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(first);

    await user.keyboard('{End}');
    expect(document.activeElement).toBe(fourth);

    await user.keyboard('{ArrowUp}');
    expect(document.activeElement).toBe(third);

    await user.keyboard('{ArrowLeft}');
    expect(document.activeElement).toBe(first);

    await user.keyboard('{End}');
    expect(document.activeElement).toBe(fourth);

    await user.keyboard('{Home}');
    expect(document.activeElement).toBe(first);
  });
});

describe('FilterMenu', () => {
  it('drills into options, supports ArrowLeft and Escape back navigation, and closes on second Escape', async () => {
    const user = userEvent.setup();

    render(
      <RubricMotionProvider>
        <FilterMenu fields={SAMPLE_FIELDS}>
          <FilterMenuTrigger />
          <FilterMenuContent />
        </FilterMenu>
      </RubricMotionProvider>,
    );

    await user.click(screen.getByRole('button', { name: /Filter/ }));
    expect(await screen.findByRole('button', { name: 'Status' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Priority' })).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Status' }));
    expect(await screen.findByRole('button', { name: /Open/ })).toBeTruthy();
    expect(screen.getByText('12')).toBeTruthy();

    const searchInput = screen.getByRole('searchbox');
    searchInput.focus();
    await user.keyboard('{ArrowLeft}');
    expect(await screen.findByRole('button', { name: 'Priority' })).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Priority' }));
    expect(await screen.findByRole('button', { name: /High/ })).toBeTruthy();
    await user.click(screen.getByRole('button', { name: /Back/ }));
    expect(await screen.findByRole('button', { name: 'Status' })).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Status' }));
    expect(await screen.findByRole('button', { name: /Open/ })).toBeTruthy();
    await user.keyboard('{Escape}');
    expect(await screen.findByRole('button', { name: 'Priority' })).toBeTruthy();

    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('button', { name: 'Priority' })).toBeNull();
    });
  });

  it('replaces existing filter for the same field, toggles negate, removes chip, clears all, and updates count', async () => {
    const user = userEvent.setup();
    const snapshots: Array<readonly FilterMenuFilter[]> = [];

    render(
      <RubricMotionProvider>
        <FilterMenu
          fields={SAMPLE_FIELDS}
          onFiltersChange={(next) => {
            snapshots.push(next);
          }}
        >
          <FilterMenuTrigger />
          <FilterMenuContent />
          <FilterMenuCount data-testid="count" />
          <FilterMenuChips />
          <FilterMenuClear />
        </FilterMenu>
      </RubricMotionProvider>,
    );

    expect(screen.getByTestId('count').textContent).toBe('0');
    expect(screen.queryByRole('button', { name: 'Clear' })).toBeNull();

    await user.click(screen.getByRole('button', { name: /Filter/ }));
    await user.click(await screen.findByRole('button', { name: 'Status' }));
    await user.click(await screen.findByRole('button', { name: /Open/ }));

    expect(await screen.findByText('Open')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'is' })).toBeTruthy();
    await waitFor(() => {
      expect(screen.getByTestId('count').textContent).toBe('1');
    });

    await user.click(await screen.findByRole('button', { name: 'Status' }));
    await user.click(await screen.findByRole('button', { name: /Closed/ }));

    await waitFor(() => {
      expect(screen.queryByText('Open')).toBeNull();
      expect(screen.getByText('Closed')).toBeTruthy();
      expect(screen.getByTestId('count').textContent).toBe('1');
    });

    await user.click(screen.getByRole('button', { name: 'is' }));
    expect(screen.getByRole('button', { name: 'is not' })).toBeTruthy();
    await waitFor(() => {
      expect(screen.queryByRole('button', { name: 'Priority' })).toBeNull();
    });

    await user.click(screen.getByRole('button', { name: /Filter/ }));
    await user.click(await screen.findByRole('button', { name: 'Priority' }));
    await user.click(await screen.findByRole('button', { name: /High/ }));

    await waitFor(() => {
      expect(screen.getByText('High')).toBeTruthy();
      expect(screen.getByRole('button', { name: 'equals' })).toBeTruthy();
      expect(screen.getByTestId('count').textContent).toBe('2');
    });

    await user.click(await screen.findByRole('button', { name: 'Status' }));
    const optionSearch = screen.getByRole('searchbox');
    await user.type(optionSearch, 'cl');
    expect(screen.getByRole('button', { name: /^Closed/ })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /^Open/ })).toBeNull();
    await user.keyboard('{Escape}');
    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('button', { name: 'Priority' })).toBeNull();
    });

    await user.click(screen.getByRole('button', { name: 'equals' }));
    expect(screen.getByRole('button', { name: 'not' })).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Remove High filter' }));
    await waitFor(() => {
      expect(screen.queryByText('High')).toBeNull();
      expect(screen.getByTestId('count').textContent).toBe('1');
    });

    await user.click(screen.getByRole('button', { name: 'Clear' }));
    await waitFor(() => {
      expect(screen.queryByText('Closed')).toBeNull();
      expect(screen.getByTestId('count').textContent).toBe('0');
      expect(screen.queryByRole('button', { name: 'Clear' })).toBeNull();
    });

    expect(snapshots[0]).toEqual([{ field: 'status', value: 'open' }]);
    expect(snapshots[1]).toEqual([{ field: 'status', value: 'closed' }]);
    expect(snapshots[2]).toEqual([{ field: 'status', value: 'closed', negate: true }]);
    expect(snapshots.at(-1)).toEqual([]);
  });

  it('supports custom FilterMenuChips children override and alwaysVisible clear', async () => {
    const user = userEvent.setup();
    let removed = false;
    let toggled = false;

    render(
      <RubricMotionProvider>
        <FilterMenu fields={SAMPLE_FIELDS}>
          <FilterMenuChips>
            <FilterMenuChip
              field="status"
              value="open"
              onRemove={() => {
                removed = true;
              }}
              onToggleNegate={() => {
                toggled = true;
              }}
            />
          </FilterMenuChips>
          <FilterMenuClear alwaysVisible />
        </FilterMenu>
      </RubricMotionProvider>,
    );

    expect(screen.getByRole('button', { name: 'Clear' })).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'is' }));
    await user.click(screen.getByRole('button', { name: 'Remove Open filter' }));
    expect(toggled).toBe(true);
    expect(removed).toBe(true);
  });

  it('applies function className on FilterMenuContent and exposes group role on options step', async () => {
    const user = userEvent.setup();

    render(
      <RubricMotionProvider>
        <FilterMenu fields={SAMPLE_FIELDS}>
          <FilterMenuTrigger />
          <FilterMenuContent className={(state) => (state.open ? 'custom-open-menu' : undefined)} />
        </FilterMenu>
      </RubricMotionProvider>,
    );

    await user.click(screen.getByRole('button', { name: /Filter/ }));
    const content = await screen.findByRole('dialog');
    expect(content.dataset['slot']).toBe('filter-menu-content');
    expect(content.className).toContain('custom-open-menu');

    await user.click(screen.getByRole('button', { name: 'Status' }));
    const group = await screen.findByRole('group', { name: 'Status' });
    expect(group).toBeTruthy();
  });
});
