import type { CatalogItemMeta } from '../../catalog-types.ts';

export const FILTER_MENU_META: CatalogItemMeta = {
  slug: 'filter-menu',
  title: 'Filter Menu',
  kind: 'component',
  group: 'form-controls',
  summary:
    'Two-step drill-down filter menu with HoverGlide option highlighting, negation chips, and rolling active counts.',
  previewMode: 'container',
  examples: [
    {
      id: 'default',
      title: 'Drill-Down Filter Bar',
      description: 'Select a field, pick an option, negate operators inline, or clear all filters.',
      code: `import { LayersIcon, ShieldCheckIcon } from 'lucide-react';
import {
  FilterMenu,
  FilterMenuChips,
  FilterMenuClear,
  FilterMenuContent,
  FilterMenuCount,
  FilterMenuTrigger,
  type FilterMenuField,
} from '@/components/ui/filter-menu';

const FIELDS: readonly FilterMenuField[] = [
  {
    key: 'group',
    label: 'Group',
    icon: <LayersIcon />,
    options: [
      { value: 'forms', label: 'Form Controls', count: 16 },
      { value: 'ai', label: 'AI & Conversation', count: 14 },
    ],
  },
  {
    key: 'status',
    label: 'Status',
    icon: <ShieldCheckIcon />,
    options: [
      { value: 'stable', label: 'Stable', count: 60 },
      { value: 'new', label: 'New', count: 12 },
    ],
  },
];

export function FilterMenuExample() {
  return (
    <FilterMenu fields={FIELDS} defaultFilters={[{ field: 'status', value: 'new' }]}>
      <div className="flex flex-wrap items-center gap-2">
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
}`,
    },
    {
      id: 'standalone-chip',
      title: 'Custom Operator Labels',
      description:
        'Customize positive and negative operator labels per field or render standalone chips.',
      code: `import { FilterMenuChip } from '@/components/ui/filter-menu';

export function FilterChipExample() {
  return (
    <div className="flex flex-wrap gap-2">
      <FilterMenuChip field="owner" value="core" />
      <FilterMenuChip field="tier" value="legacy" negate />
    </div>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'FilterMenu',
      description: 'Root filter state provider coordinating Popover visibility and active filters.',
      props: [
        {
          name: 'fields',
          type: 'readonly FilterMenuField[]',
          description: 'Field and option schema definitions.',
        },
        {
          name: 'filters',
          type: 'readonly FilterMenuFilter[]',
          description: 'Controlled active filters array.',
        },
        {
          name: 'defaultFilters',
          type: 'readonly FilterMenuFilter[]',
          defaultValue: '[]',
          description: 'Initial uncontrolled filters.',
        },
        {
          name: 'onFiltersChange',
          type: '(filters: readonly FilterMenuFilter[]) => void',
          description: 'Called on add, replace, negate, remove, or clear.',
        },
        { name: 'open', type: 'boolean', description: 'Controlled popover open state.' },
        { name: 'defaultOpen', type: 'boolean', description: 'Initial popover open state.' },
        {
          name: 'onOpenChange',
          type: '(open: boolean) => void',
          description: 'Called when the popover opens or closes.',
        },
      ],
    },
    {
      name: 'FilterMenuTrigger',
      description: 'Button trigger wired to Base UI PopoverTrigger.',
      inherits: 'ButtonProps',
      props: [],
    },
    {
      name: 'FilterMenuContent',
      description: 'Two-step searchable popover panel with HoverGlide option highlighting.',
      inherits: 'PopoverContentProps',
      props: [
        {
          name: 'searchPlaceholder',
          type: 'string',
          defaultValue: "'Filter fields...'",
          description: 'Placeholder on the root field search step.',
        },
        {
          name: 'emptyLabel',
          type: 'string',
          defaultValue: "'No matches found.'",
          description: 'Empty search result message.',
        },
        {
          name: 'backLabel',
          type: 'string',
          defaultValue: "'Back'",
          description: 'Accessible label prefix for the step back button.',
        },
      ],
    },
    {
      name: 'FilterMenuChips',
      description:
        'Wrapping container rendering active FilterMenuChip entries with exit animation.',
      props: [],
    },
    {
      name: 'FilterMenuChip',
      description: 'Active filter token with clickable operator negation and remove button.',
      props: [
        {
          name: 'filter',
          type: 'FilterMenuFilter',
          description: 'Structured filter entry from context.',
        },
        { name: 'field', type: 'string', description: 'Standalone field key override.' },
        { name: 'value', type: 'string', description: 'Standalone option value override.' },
        { name: 'negate', type: 'boolean', description: 'Standalone negation flag override.' },
        { name: 'onRemove', type: '() => void', description: 'Optional remove callback override.' },
        {
          name: 'onToggleNegate',
          type: '() => void',
          description: 'Optional negation callback override.',
        },
      ],
    },
    {
      name: 'FilterMenuClear',
      description: 'Button clearing all active filters; hidden automatically when empty.',
      inherits: 'ButtonProps',
      props: [
        {
          name: 'alwaysVisible',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Keep rendered even with zero active filters.',
        },
      ],
    },
    {
      name: 'FilterMenuCount',
      description: 'Rolling numeric indicator displaying the active filter count.',
      inherits: "Omit<ComponentProps<'span'>, 'children'>",
      props: [
        {
          name: 'format',
          type: '(value: number) => string',
          description: 'Optional formatter passed to RollingNumber.',
        },
      ],
    },
  ],
  accessibility: {
    roles: ['dialog', 'group', 'button', 'searchbox'],
    ariaNotes: [
      'Option step exposes role="group" labeled by the field and aria-pressed on option buttons.',
      'Escape backs out of the option step before closing the popover.',
    ],
    keyboard: [
      {
        key: 'Escape',
        behavior: 'Returns from option step to field list, then closes the popover.',
      },
      { key: 'ArrowLeft', behavior: 'Returns to field list when search query is empty.' },
    ],
    focusAndMotion: [
      'Highlights hovered options via HoverGlideSurface and animates step height with AutoHeight.',
    ],
    narrowScreenNotes: [
      'FilterMenuChips wraps cleanly across lines and each chip uses max-w-full with truncating labels.',
    ],
  },
};
