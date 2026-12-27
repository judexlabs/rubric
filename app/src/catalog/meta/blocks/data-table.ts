import type { CatalogItemMeta } from '../../catalog-types.ts';

export const DATA_TABLE_META: CatalogItemMeta = {
  slug: 'data-table',
  title: 'Data Table',
  kind: 'block',
  group: 'application',
  scope: 'module',
  summary:
    'Composable 4-file TanStack Table module featuring sortable column headers, search filtering, column visibility toggles, empty fallback, and pagination.',
  previewMode: 'container',
  bundledModules: [
    'registry/default/blocks/data-table/data-table.tsx',
    'registry/default/blocks/data-table/data-table-column-header.tsx',
    'registry/default/blocks/data-table/data-table-toolbar.tsx',
    'registry/default/blocks/data-table/data-table-pagination.tsx',
  ],
  examples: [
    {
      id: 'default',
      title: 'Sortable & Filterable Table',
      description: 'Full toolbar, sortable headers, column toggles, and page size selector.',
      code: `import type { ColumnDef } from '@tanstack/react-table';
import { DataTable } from '@/components/rubric/data-table/data-table';
import { DataTableColumnHeader } from '@/components/rubric/data-table/data-table-column-header';

interface Payment { id: string; email: string; amount: number; }

const COLUMNS: ColumnDef<Payment>[] = [
  { accessorKey: 'email', header: ({ column }) => <DataTableColumnHeader column={column} title="Email" /> },
  { accessorKey: 'amount', header: 'Amount' },
];

export function DataTableExample() {
  return <DataTable columns={COLUMNS} data={[{ id: '1', email: 'ada@example.com', amount: 42 }]} searchColumn="email" />;
}`,
    },
    {
      id: 'empty',
      title: 'Empty State Fallback',
      description: 'Displays Rubric Empty when zero rows match filters or data is empty.',
      code: `import { DataTable } from '@/components/rubric/data-table/data-table';

export function DataTableEmptyExample() {
  return <DataTable columns={[{ accessorKey: 'name', header: 'Name' }]} data={[]} showToolbar={false} showPagination={false} />;
}`,
    },
  ],
  apis: [
    {
      name: 'DataTable',
      description:
        'Generic TanStack Table wrapper rendering Rubric Table, toolbar, empty state, and pagination.',
      props: [
        {
          name: 'columns',
          type: 'readonly ColumnDef<TData, TValue>[]',
          description: 'Column definitions.',
        },
        { name: 'data', type: 'readonly TData[]', description: 'Table row dataset.' },
        {
          name: 'searchColumn',
          type: 'string',
          description: 'Optional accessorKey wired to toolbar search input.',
        },
        {
          name: 'pageSize',
          type: 'number',
          defaultValue: '10',
          description: 'Initial rows per page.',
        },
      ],
    },
    {
      name: 'DataTableColumnHeader',
      description: 'Sortable column header menu with asc, desc, and hide actions.',
      props: [
        { name: 'column', type: 'Column<TData, TValue>', description: 'TanStack column instance.' },
        { name: 'title', type: 'string', description: 'Visible heading label.' },
      ],
    },
    {
      name: 'DataTableToolbar',
      description: 'Search input, filter reset, and column visibility menu.',
      props: [],
    },
    {
      name: 'DataTableViewOptions',
      description: 'Column visibility DropdownMenuCheckboxItem toggle list.',
      props: [],
    },
    {
      name: 'DataTablePagination',
      description: 'Row count readout, page size Select, and pager buttons.',
      props: [],
    },
  ],
  accessibility: {
    roles: ['table', 'columnheader', 'row', 'cell', 'menu'],
    ariaNotes: [
      'Pagination buttons include explicit aria-label strings; numeric cells use .rubric-numeric.',
    ],
    keyboard: [
      {
        key: 'Tab / Enter',
        behavior: 'Operates sort menus, column toggles, search input, and pagination buttons.',
      },
    ],
    focusAndMotion: ['Zero layout shift; table header menus reuse Motion-bridged DropdownMenu.'],
    narrowScreenNotes: [
      'Wraps Table in overflow-x-auto rounded container so wide columns scroll locally.',
    ],
  },
};
