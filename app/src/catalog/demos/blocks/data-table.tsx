import type { ColumnDef } from '@tanstack/react-table';
import type { ReactElement } from 'react';
import { DataTable } from '@/components/rubric/data-table/data-table';
import { DataTableColumnHeader } from '@/components/rubric/data-table/data-table-column-header';
import { Badge } from '@/components/ui/badge';

interface InvoiceRow {
  readonly id: string;
  readonly email: string;
  readonly status: 'paid' | 'pending';
  readonly amount: string;
}

const COLUMNS: readonly ColumnDef<InvoiceRow>[] = [
  {
    accessorKey: 'email',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Email" />,
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => (
      <Badge variant={row.original.status === 'paid' ? 'secondary' : 'outline'}>
        {row.original.status}
      </Badge>
    ),
  },
  {
    accessorKey: 'amount',
    header: () => <div className="text-right">Amount</div>,
    cell: ({ row }) => (
      <div className="text-right font-mono rubric-numeric">{row.original.amount}</div>
    ),
  },
];

const ROWS: readonly InvoiceRow[] = [
  { id: '1', email: 'ada@example.com', status: 'paid', amount: '$48.00' },
  { id: '2', email: 'grace@example.com', status: 'pending', amount: '$120.00' },
  { id: '3', email: 'linus@example.com', status: 'paid', amount: '$24.00' },
];

function DataTableDefaultDemo(): ReactElement {
  return (
    <div className="w-full">
      <DataTable columns={COLUMNS} data={ROWS} searchColumn="email" pageSize={5} />
    </div>
  );
}

function DataTableEmptyDemo(): ReactElement {
  return (
    <div className="w-full">
      <DataTable columns={COLUMNS} data={[]} showToolbar={false} showPagination={false} />
    </div>
  );
}

export const DATA_TABLE_DEMO = {
  primary: DataTableDefaultDemo,
  examples: [DataTableEmptyDemo],
} as const;
