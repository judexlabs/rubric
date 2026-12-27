import { ScrollArea as ScrollAreaPrimitive } from '@base-ui/react/scroll-area';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge, badgeVariants } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Kbd } from '@/components/ui/kbd';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';

afterEach(() => {
  cleanup();
});

describe('Button', () => {
  it('renders with data-slot, density-bound height, and zero transition-all classes', () => {
    render(<Button>Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' });

    expect(button.dataset['slot']).toBe('button');
    expect(button.className).toContain('h-[var(--control-h-md)]');
    expect(button.className).toContain('cursor-pointer');
    expect(button.className).toContain('disabled:cursor-not-allowed');
    expect(button.className).toContain('aria-disabled:cursor-not-allowed');
    expect(button.className).not.toContain('disabled:pointer-events-none');
    expect(button.className).not.toContain('aria-disabled:pointer-events-none');
    expect(button.className).toContain('active:scale-[0.985]');
    expect(button.className).not.toContain('transition-all');
  });

  it('supports all variants and density-bound sizes without transition-all', () => {
    const variants = ['default', 'secondary', 'outline', 'ghost', 'destructive', 'link'] as const;
    const sizes = ['xs', 'sm', 'default', 'lg', 'icon-xs', 'icon-sm', 'icon', 'icon-lg'] as const;

    for (const variant of variants) {
      const classes = buttonVariants({ variant });
      expect(classes).not.toContain('transition-all');
    }

    for (const size of sizes) {
      const classes = buttonVariants({ size });
      expect(classes).toContain('--control-h-');
    }
  });

  it('supports polymorphic render prop without nesting a button inside an anchor', () => {
    const { container } = render(
      <Button nativeButton={false} render={<a href="/docs" />}>
        Documentation
      </Button>,
    );

    const link = container.querySelector('a');
    expect(link).not.toBeNull();
    expect(link?.textContent).toBe('Documentation');
    expect(link?.getAttribute('href')).toBe('/docs');
    expect(link?.dataset['slot']).toBe('button');
    expect(link?.getAttribute('role')).toBe('button');
    expect(container.querySelectorAll('button')).toHaveLength(0);
  });

  it('respects disabled state and suppresses click callbacks', async () => {
    const user = userEvent.setup();
    const clicks: number[] = [];

    render(
      <Button
        disabled
        onClick={() => {
          clicks.push(1);
        }}
      >
        Disabled
      </Button>,
    );

    const button = screen.getByRole('button', { name: 'Disabled' });
    expect(button).toHaveProperty('disabled', true);
    await user.click(button);
    expect(clicks).toEqual([]);
  });
});

describe('Badge', () => {
  it('renders all 6 semantic variants using pure OKLCH tokens', () => {
    const variants = [
      'default',
      'secondary',
      'outline',
      'destructive',
      'success',
      'warning',
    ] as const;

    for (const variant of variants) {
      render(<Badge variant={variant}>{variant}</Badge>);
      const badge = screen.getByText(variant);
      expect(badge.dataset['slot']).toBe('badge');
      expect(badge.className).not.toMatch(/emerald|amber|bg-white|bg-zinc-/);
      expect(badgeVariants({ variant })).not.toMatch(/emerald|amber|bg-white|bg-zinc-/);
    }
  });
});

describe('Switch', () => {
  it('toggles aria-checked and data-checked on click and Space key', async () => {
    const user = userEvent.setup();
    const changes: boolean[] = [];

    const { container } = render(
      <Switch
        aria-label="Enable notifications"
        onCheckedChange={(checked) => {
          changes.push(checked);
        }}
      />,
    );

    const toggle = screen.getByRole('switch', { name: 'Enable notifications' });
    const thumb = container.querySelector('[data-slot="switch-thumb"]');
    expect(toggle.dataset['slot']).toBe('switch');
    expect(toggle.className).toContain('h-5');
    expect(toggle.className).toContain('w-9');
    expect(toggle.className).toContain('p-0.5');
    expect(thumb).not.toBeNull();
    expect(thumb?.className).toContain('size-3.5');
    expect(toggle.getAttribute('aria-checked')).toBe('false');
    expect(toggle.hasAttribute('data-unchecked')).toBe(true);

    await user.click(toggle);
    expect(toggle.getAttribute('aria-checked')).toBe('true');
    expect(toggle.hasAttribute('data-checked')).toBe(true);

    toggle.focus();
    await user.keyboard(' ');
    expect(toggle.getAttribute('aria-checked')).toBe('false');
    expect(toggle.hasAttribute('data-unchecked')).toBe(true);
    expect(changes).toEqual([true, false]);
  });

  it('does not toggle when disabled', async () => {
    const user = userEvent.setup();
    const changes: boolean[] = [];

    render(
      <Switch
        aria-label="Locked toggle"
        disabled
        onCheckedChange={(checked) => {
          changes.push(checked);
        }}
      />,
    );

    const toggle = screen.getByRole('switch', { name: 'Locked toggle' });
    await user.click(toggle);
    expect(toggle.getAttribute('aria-checked')).toBe('false');
    expect(changes).toEqual([]);
  });
});

describe('RadioGroup and RadioGroupItem', () => {
  it('selects values on click and keyboard arrow navigation', async () => {
    const user = userEvent.setup();
    const changes: string[] = [];

    render(
      <RadioGroup
        aria-label="Density"
        defaultValue="comfortable"
        onValueChange={(value) => {
          changes.push(String(value));
        }}
      >
        <label>
          <RadioGroupItem value="comfortable" aria-label="Comfortable" />
          Comfortable
        </label>
        <label>
          <RadioGroupItem value="compact" aria-label="Compact" />
          Compact
        </label>
      </RadioGroup>,
    );

    const group = screen.getByRole('radiogroup', { name: 'Density' });
    const comfortable = screen.getByRole('radio', { name: 'Comfortable' });
    const compact = screen.getByRole('radio', { name: 'Compact' });

    expect(group.dataset['slot']).toBe('radio-group');
    expect(comfortable.dataset['slot']).toBe('radio-group-item');
    expect(comfortable.getAttribute('aria-checked')).toBe('true');
    expect(compact.getAttribute('aria-checked')).toBe('false');
    expect(comfortable.querySelector('[data-slot="radio-group-indicator"]')).not.toBeNull();
    expect(comfortable.querySelector('[data-slot="radio-group-indicator"] span')).not.toBeNull();

    await user.click(compact);
    expect(compact.getAttribute('aria-checked')).toBe('true');
    expect(comfortable.getAttribute('aria-checked')).toBe('false');

    compact.focus();
    await user.keyboard('{ArrowUp}');
    expect(comfortable.getAttribute('aria-checked')).toBe('true');
    expect(compact.getAttribute('aria-checked')).toBe('false');
    expect(changes).toEqual(['compact', 'comfortable']);
  });
});

describe('Static, layout, and table primitives', () => {
  it('renders Alert with role="alert" and data-slot attributes', () => {
    render(
      <Alert variant="destructive">
        <AlertTitle>Build failed</AlertTitle>
        <AlertDescription>Check compiler output.</AlertDescription>
      </Alert>,
    );

    const alert = screen.getByRole('alert');
    expect(alert.dataset['slot']).toBe('alert');
    expect(screen.getByText('Build failed').dataset['slot']).toBe('alert-title');
    expect(screen.getByText('Check compiler output.').dataset['slot']).toBe('alert-description');
  });

  it('renders Card family with data-slot attributes and action grid rule', () => {
    const { container } = render(
      <Card>
        <CardHeader>
          <CardTitle>Summary</CardTitle>
          <CardDescription>Current billing cycle</CardDescription>
          <CardAction>
            <button type="button">Edit</button>
          </CardAction>
        </CardHeader>
        <CardContent>Details</CardContent>
        <CardFooter>Updated today</CardFooter>
      </Card>,
    );

    const header = container.querySelector('[data-slot="card-header"]');
    const footer = container.querySelector('[data-slot="card-footer"]');
    expect(container.querySelector('[data-slot="card"]')).not.toBeNull();
    expect(header).not.toBeNull();
    expect(header?.className).toContain(
      'has-data-[slot=card-action]:grid-cols-[minmax(0,1fr)_auto]',
    );
    expect(container.querySelector('[data-slot="card-title"]')).not.toBeNull();
    expect(container.querySelector('[data-slot="card-description"]')).not.toBeNull();
    expect(container.querySelector('[data-slot="card-action"]')).not.toBeNull();
    expect(container.querySelector('[data-slot="card-content"]')).not.toBeNull();
    expect(footer).not.toBeNull();
    expect(footer?.className).toContain('flex-wrap');
  });

  it('renders Input and Textarea with expected roles, density height, and typing support', async () => {
    const user = userEvent.setup();

    render(
      <div>
        <Input aria-label="Project name" />
        <Textarea aria-label="Notes" />
      </div>,
    );

    const input = screen.getByRole('textbox', { name: 'Project name' });
    const textarea = screen.getByRole('textbox', { name: 'Notes' });

    expect(input.dataset['slot']).toBe('input');
    expect(input.className).toContain('h-[var(--control-h-md)]');
    expect(input.className).toContain('file:cursor-pointer');
    expect(input.className).toContain('disabled:cursor-not-allowed');
    expect(input.className).not.toContain('disabled:pointer-events-none');
    expect(input.className).not.toContain('transition-all');
    expect(textarea.dataset['slot']).toBe('textarea');
    expect(textarea.className).not.toContain('transition-all');

    await user.type(input, 'rubric');
    await user.type(textarea, 'notes');
    expect(input).toHaveProperty('value', 'rubric');
    expect(textarea).toHaveProperty('value', 'notes');
  });

  it('renders Kbd, Skeleton, and Separator with semantic attributes', () => {
    const { container } = render(
      <div>
        <Kbd>Cmd+K</Kbd>
        <Skeleton data-testid="skel" />
        <Separator />
        <Separator orientation="vertical" />
      </div>,
    );

    const kbd = container.querySelector('kbd');
    const skeleton = screen.getByTestId('skel');
    const separators = screen.getAllByRole('separator');

    expect(kbd?.dataset['slot']).toBe('kbd');
    expect(skeleton.dataset['slot']).toBe('skeleton');
    expect(skeleton.className).not.toContain('animate-in');
    expect(separators).toHaveLength(2);
    expect(separators[0]?.dataset['slot']).toBe('separator');
    expect(separators[0]?.getAttribute('aria-orientation')).toBe('horizontal');
    expect(separators[1]?.getAttribute('aria-orientation')).toBe('vertical');
  });

  it('renders Table family with semantic table structure and data-slot attributes', () => {
    const { container } = render(
      <Table>
        <TableCaption>Package inventory</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>button</TableCell>
            <TableCell>ready</TableCell>
          </TableRow>
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={2}>1 item</TableCell>
          </TableRow>
        </TableFooter>
      </Table>,
    );

    const tableContainer = container.querySelector('[data-slot="table-container"]');
    expect(screen.getByRole('table').dataset['slot']).toBe('table');
    expect(tableContainer).not.toBeNull();
    expect(tableContainer?.className).toContain('rubric-scroll');
    expect(container.querySelector('[data-slot="table-caption"]')).not.toBeNull();
    expect(container.querySelector('[data-slot="table-header"]')).not.toBeNull();
    expect(container.querySelector('[data-slot="table-body"]')).not.toBeNull();
    expect(container.querySelector('[data-slot="table-footer"]')).not.toBeNull();
    expect(container.querySelector('[data-slot="table-row"]')).not.toBeNull();
    expect(container.querySelector('[data-slot="table-head"]')).not.toBeNull();
    expect(container.querySelector('[data-slot="table-cell"]')).not.toBeNull();
    expect(screen.getByRole('columnheader', { name: 'Name' })).toBeTruthy();
    expect(screen.getByRole('cell', { name: 'button' })).toBeTruthy();
  });

  it('renders ScrollArea and keepMounted ScrollBar with data-slot attributes', () => {
    const { container } = render(
      <div>
        <ScrollArea className="h-24 w-48">
          <div>Scrollable body</div>
        </ScrollArea>
        <ScrollAreaPrimitive.Root className="h-24 w-48">
          <ScrollAreaPrimitive.Viewport>
            <div>Overflow content</div>
          </ScrollAreaPrimitive.Viewport>
          <ScrollBar keepMounted orientation="horizontal" />
        </ScrollAreaPrimitive.Root>
      </div>,
    );

    expect(container.querySelector('[data-slot="scroll-area"]')).not.toBeNull();
    expect(container.querySelector('[data-slot="scroll-area-viewport"]')).not.toBeNull();
    expect(container.querySelector('[data-slot="scroll-area-scrollbar"]')).not.toBeNull();
    expect(container.querySelector('[data-slot="scroll-area-thumb"]')).not.toBeNull();
    expect(screen.getByText('Scrollable body')).toBeTruthy();
    expect(screen.getByText('Overflow content')).toBeTruthy();
  });
});
