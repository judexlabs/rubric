import type { ColumnDef } from '@tanstack/react-table';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { DataTable } from '@/components/rubric/data-table/data-table';
import { DataTableColumnHeader } from '@/components/rubric/data-table/data-table-column-header';
import { RubricMotionProvider } from '@/lib/motion';

interface RowItem {
  readonly name: string;
  readonly score: number;
}

const COLUMNS: readonly ColumnDef<RowItem>[] = [
  {
    accessorKey: 'name',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Name" />,
  },
  {
    accessorKey: 'score',
    header: 'Score',
  },
];

const DATA: readonly RowItem[] = [
  { name: 'Alpha', score: 10 },
  { name: 'Beta', score: 20 },
  { name: 'Gamma', score: 30 },
];

afterEach(() => {
  cleanup();
});

describe('DataTable block', () => {
  it('filters rows, handles empty state, and resets filters', async () => {
    const user = userEvent.setup();
    render(
      <RubricMotionProvider>
        <DataTable
          columns={COLUMNS}
          data={DATA}
          searchColumn="name"
          searchPlaceholder="Search name…"
        />
      </RubricMotionProvider>,
    );

    expect(screen.getByText('Alpha')).toBeDefined();
    expect(screen.getByText('Beta')).toBeDefined();

    const search = screen.getByPlaceholderText('Search name…');
    await user.type(search, 'Gamma');
    expect(screen.queryByText('Alpha')).toBeNull();
    expect(screen.getByText('Gamma')).toBeDefined();

    await user.type(search, 'zzz');
    expect(screen.getByText('No results')).toBeDefined();

    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByText('Alpha')).toBeDefined();
  });

  it('paginates rows cleanly', async () => {
    const user = userEvent.setup();
    render(
      <RubricMotionProvider>
        <DataTable columns={COLUMNS} data={DATA} pageSize={2} showToolbar={false} />
      </RubricMotionProvider>,
    );

    expect(screen.getByText('Page 1 of 2')).toBeDefined();
    await user.click(screen.getByRole('button', { name: 'Go to next page' }));
    expect(screen.getByText('Page 2 of 2')).toBeDefined();
    expect(screen.getByText('Gamma')).toBeDefined();
  });
});
