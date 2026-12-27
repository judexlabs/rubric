'use client';

import type { Table } from '@tanstack/react-table';
import { SlidersHorizontalIcon, XIcon } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';

interface DataTableViewOptionsProps<TData> {
  readonly table: Table<TData>;
}

export function DataTableViewOptions<TData>({
  table,
}: DataTableViewOptionsProps<TData>): ReactElement {
  const hideableColumns = table
    .getAllColumns()
    .filter((column) => column.accessorFn !== undefined && column.getCanHide());

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button type="button" variant="outline" size="sm" className="ml-auto" />}
      >
        <SlidersHorizontalIcon className="size-3.5" aria-hidden="true" />
        Columns
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {hideableColumns.map((column) => (
          <DropdownMenuCheckboxItem
            key={column.id}
            checked={column.getIsVisible()}
            onCheckedChange={(checked) => {
              column.toggleVisibility(checked);
            }}
            className="capitalize"
          >
            {column.id}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

interface DataTableToolbarProps<TData> {
  readonly table: Table<TData>;
  readonly searchColumn?: string;
  readonly searchPlaceholder?: string;
}

export function DataTableToolbar<TData>({
  table,
  searchColumn,
  searchPlaceholder = 'Filter rows…',
}: DataTableToolbarProps<TData>): ReactElement {
  const targetColumn = searchColumn !== undefined ? table.getColumn(searchColumn) : undefined;
  const rawFilterValue = targetColumn !== undefined ? targetColumn.getFilterValue() : '';
  const filterValue = typeof rawFilterValue === 'string' ? rawFilterValue : '';
  const isFiltered = table.getState().columnFilters.length > 0;

  return (
    <div
      data-slot="data-table-toolbar"
      className="flex flex-wrap items-center justify-between gap-2"
    >
      <div className="flex min-w-0 flex-1 items-center gap-2">
        {targetColumn !== undefined ? (
          <Input
            placeholder={searchPlaceholder}
            value={filterValue}
            onChange={(event) => {
              targetColumn.setFilterValue(event.target.value);
            }}
            className="h-[var(--control-h-sm)] w-full max-w-xs"
          />
        ) : null}
        {isFiltered ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              table.resetColumnFilters();
            }}
          >
            Reset
            <XIcon className="size-3.5" aria-hidden="true" />
          </Button>
        ) : null}
      </div>
      <DataTableViewOptions table={table} />
    </div>
  );
}
