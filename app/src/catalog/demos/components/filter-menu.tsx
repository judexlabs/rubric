import { LayersIcon, ShieldCheckIcon } from 'lucide-react';
import { useState, type ReactElement } from 'react';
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

const FILTER_FIELDS: readonly FilterMenuField[] = [
  {
    key: 'group',
    label: 'Group',
    icon: <LayersIcon />,
    options: [
      { value: 'forms', label: 'Form Controls', count: 16 },
      { value: 'navigation', label: 'Navigation & Disclosure', count: 9 },
      { value: 'ai', label: 'AI & Conversation', count: 14 },
    ],
  },
  {
    key: 'status',
    label: 'Status',
    icon: <ShieldCheckIcon />,
    operators: ['is', 'is not'],
    options: [
      { value: 'stable', label: 'Stable', count: 60 },
      { value: 'new', label: 'New', count: 12 },
    ],
  },
];

function FilterMenuDefaultDemo(): ReactElement {
  const [filters, setFilters] = useState<readonly FilterMenuFilter[]>([
    { field: 'status', value: 'new' },
  ]);

  return (
    <FilterMenu fields={FILTER_FIELDS} filters={filters} onFiltersChange={setFilters}>
      <div className="flex w-full max-w-xl flex-wrap items-center gap-2">
        <FilterMenuTrigger>
          <span>Filter</span>
          <FilterMenuCount className="ml-1 rounded-sm bg-muted px-1.5" />
        </FilterMenuTrigger>
        <FilterMenuContent />
        <FilterMenuChips />
        <FilterMenuClear />
      </div>
    </FilterMenu>
  );
}

function FilterMenuChipsDemo(): ReactElement {
  const [negated, setNegated] = useState(true);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <FilterMenuChip field="group" value="ai" />
      <FilterMenuChip
        field="status"
        value="legacy"
        negate={negated}
        onToggleNegate={() => setNegated((prev) => !prev)}
      />
    </div>
  );
}

export const FILTER_MENU_DEMO = {
  primary: FilterMenuDefaultDemo,
  examples: [FilterMenuChipsDemo],
} as const;
