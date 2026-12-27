'use client';

import {
  ArrowLeftIcon,
  CheckIcon,
  ChevronRightIcon,
  ListFilterIcon,
  SearchIcon,
  XIcon,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
} from 'react';
import { Button, type ButtonProps } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
  type PopoverContentProps,
} from '@/components/ui/popover';
import { RUBRIC_MOTION, useControllableOpen, useRubricTransition } from '@/lib/motion';
import { AutoHeight } from '@/lib/motion-primitives/auto-height';
import { HoverGlideSurface, useHoverGlide } from '@/lib/motion-primitives/hover-glide';
import { RollingNumber } from '@/lib/motion-primitives/swap';
import { cn } from '@/lib/utils';

const DEFAULT_OPERATORS: readonly [string, string] = ['is', 'is not'];
const GLIDE_ITEM_SELECTOR = '[data-slot="filter-menu-option"]';
const CHIP_ACTION_CLASS =
  'h-full shrink-0 cursor-pointer border-border text-muted-foreground transition-[color,background-color] duration-[var(--duration-fast)] ease-[var(--ease-out)] outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/45 focus-visible:ring-inset';

export interface FilterMenuOption {
  readonly value: string;
  readonly label: string;
  readonly count?: number;
  readonly icon?: ReactNode;
}

export interface FilterMenuField {
  readonly key: string;
  readonly label: string;
  readonly icon?: ReactNode;
  readonly operators?: readonly [string, string];
  readonly options: readonly FilterMenuOption[];
}

export interface FilterMenuFilter {
  readonly field: string;
  readonly value: string;
  readonly negate?: boolean;
}

interface FilterMenuContextValue {
  readonly fields: readonly FilterMenuField[];
  readonly filters: readonly FilterMenuFilter[];
  readonly activeFieldKey: string | null;
  readonly search: string;
  readonly openField: (key: string | null) => void;
  readonly setSearch: (query: string) => void;
  readonly addOrReplaceFilter: (field: string, value: string) => void;
  readonly removeFilter: (field: string) => void;
  readonly toggleNegate: (field: string) => void;
  readonly clearFilters: () => void;
}

const FilterMenuContext = createContext<FilterMenuContextValue | null>(null);

function useFilterMenuContext(name: string): FilterMenuContextValue {
  const ctx = useContext(FilterMenuContext);
  if (ctx === null) throw new Error(`${name} must be used within a FilterMenu.`);
  return ctx;
}

export interface FilterMenuProps {
  readonly fields: readonly FilterMenuField[];
  readonly filters?: readonly FilterMenuFilter[];
  readonly defaultFilters?: readonly FilterMenuFilter[];
  readonly onFiltersChange?: (filters: readonly FilterMenuFilter[]) => void;
  readonly open?: boolean;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly children?: ReactNode;
}

export function FilterMenu({
  fields,
  filters,
  defaultFilters = [],
  onFiltersChange,
  open,
  defaultOpen,
  onOpenChange,
  children,
}: FilterMenuProps): ReactElement {
  const isControlled = filters !== undefined;
  const [internal, setInternal] = useState<readonly FilterMenuFilter[]>(defaultFilters);
  const activeFilters = isControlled ? filters : internal;
  const [currentOpen, setCurrentOpen] = useControllableOpen({ open, defaultOpen, onOpenChange });
  const [activeFieldKey, setActiveFieldKey] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const handleOpenChange: NonNullable<ComponentProps<typeof Popover>['onOpenChange']> = (
    nextOpen,
    details,
  ) => {
    if (!nextOpen && details.reason === 'escape-key' && activeFieldKey !== null) {
      details.cancel();
      setActiveFieldKey(null);
      setSearch('');
      return;
    }
    if (!nextOpen) {
      setActiveFieldKey(null);
      setSearch('');
    }
    setCurrentOpen(nextOpen);
  };

  const value = useMemo<FilterMenuContextValue>(() => {
    const commit = (next: readonly FilterMenuFilter[]): void => {
      if (!isControlled) setInternal(next);
      onFiltersChange?.(next);
    };
    return {
      fields,
      filters: activeFilters,
      activeFieldKey,
      search,
      openField: (key) => {
        setActiveFieldKey(key);
        setSearch('');
      },
      setSearch,
      addOrReplaceFilter: (field, val) => {
        const next: FilterMenuFilter = { field, value: val };
        const idx = activeFilters.findIndex((e) => e.field === field);
        commit(
          idx === -1
            ? [...activeFilters, next]
            : activeFilters.map((e, i) => (i === idx ? next : e)),
        );
      },
      removeFilter: (field) => commit(activeFilters.filter((e) => e.field !== field)),
      toggleNegate: (field) =>
        commit(activeFilters.map((e) => (e.field === field ? { ...e, negate: !e.negate } : e))),
      clearFilters: () => commit([]),
    };
  }, [fields, activeFilters, activeFieldKey, search, isControlled, onFiltersChange]);

  return (
    <FilterMenuContext.Provider value={value}>
      <Popover open={currentOpen} onOpenChange={handleOpenChange}>
        {children}
      </Popover>
    </FilterMenuContext.Provider>
  );
}

export function FilterMenuTrigger({
  variant = 'outline',
  size = 'sm',
  children,
  ...props
}: ButtonProps): ReactElement {
  return (
    <PopoverTrigger
      data-slot="filter-menu-trigger"
      render={<Button variant={variant} size={size} {...props} />}
    >
      {children ?? (
        <>
          <ListFilterIcon aria-hidden="true" />
          <span>Filter</span>
        </>
      )}
    </PopoverTrigger>
  );
}

function FilterMenuStepList({
  items,
  isFields,
  selectedValue,
  emptyLabel,
  ariaLabel,
  onSelect,
}: {
  readonly items: readonly FilterMenuOption[];
  readonly isFields: boolean;
  readonly selectedValue?: string;
  readonly emptyLabel: string;
  readonly ariaLabel?: string;
  readonly onSelect: (value: string) => void;
}): ReactElement {
  const { ref, containerProps, surfaceProps } = useHoverGlide({
    itemSelector: GLIDE_ITEM_SELECTOR,
  });
  if (items.length === 0)
    return (
      <div className="px-2.5 py-6 text-center text-xs text-muted-foreground">{emptyLabel}</div>
    );

  return (
    <div
      ref={ref}
      {...containerProps}
      role={ariaLabel !== undefined ? 'group' : undefined}
      aria-label={ariaLabel}
      className="relative isolate flex max-h-60 flex-col gap-0.5 overflow-y-auto p-1"
    >
      <HoverGlideSurface {...surfaceProps} />
      {items.map((item) => {
        const active = !isFields && selectedValue === item.value;
        return (
          <button
            key={item.value}
            type="button"
            data-slot="filter-menu-option"
            data-active={active ? 'true' : undefined}
            aria-pressed={isFields ? undefined : active}
            onClick={() => onSelect(item.value)}
            className="relative z-10 flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-sm text-popover-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/45"
          >
            <span className="flex min-w-0 items-center gap-2">
              {item.icon !== undefined && (
                <span
                  aria-hidden="true"
                  className="inline-flex shrink-0 items-center text-muted-foreground [&_svg:not([class*='size-'])]:size-3.5"
                >
                  {item.icon}
                </span>
              )}
              <span className="truncate">{item.label}</span>
            </span>
            <span className="flex shrink-0 items-center gap-1.5">
              {item.count !== undefined && (
                <span className="rubric-numeric text-xs text-muted-foreground">{item.count}</span>
              )}
              {isFields ? (
                <ChevronRightIcon aria-hidden="true" className="size-3.5 text-muted-foreground" />
              ) : (
                active && <CheckIcon aria-hidden="true" className="size-3.5 text-foreground" />
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export type FilterMenuContentProps = PopoverContentProps & {
  readonly searchPlaceholder?: string;
  readonly emptyLabel?: string;
  readonly backLabel?: string;
};

export function FilterMenuContent({
  className,
  align = 'start',
  searchPlaceholder = 'Filter fields...',
  emptyLabel = 'No matches found.',
  backLabel = 'Back',
  ...props
}: FilterMenuContentProps): ReactElement {
  const ctx = useFilterMenuContext('FilterMenuContent');
  const fadeTransition = useRubricTransition(RUBRIC_MOTION.fade);
  const activeField =
    ctx.activeFieldKey === null
      ? null
      : (ctx.fields.find((f) => f.key === ctx.activeFieldKey) ?? null);
  const selectedValue =
    activeField === null ? undefined : ctx.filters.find((e) => e.field === activeField.key)?.value;
  const query = ctx.search.trim().toLowerCase();
  const items: readonly FilterMenuOption[] = (
    activeField === null
      ? ctx.fields.map((f) => ({ value: f.key, label: f.label, icon: f.icon }))
      : activeField.options
  ).filter((item) => query === '' || item.label.toLowerCase().includes(query));

  const placeholder =
    activeField === null ? searchPlaceholder : `Filter ${activeField.label.toLowerCase()}...`;

  return (
    <PopoverContent
      align={align}
      data-slot="filter-menu-content"
      className={
        typeof className === 'function'
          ? (state) => cn('w-64 gap-0 overflow-hidden p-0', className(state))
          : cn('w-64 gap-0 overflow-hidden p-0', className)
      }
      {...props}
    >
      <AutoHeight>
        <motion.div
          key={activeField?.key ?? 'fields'}
          initial={{ opacity: 0, x: activeField === null ? -6 : 6 }}
          animate={{ opacity: 1, x: 0, transition: fadeTransition }}
          className="flex flex-col"
        >
          {activeField !== null && (
            <div className="flex items-center border-b border-border px-1.5 py-1">
              <button
                type="button"
                data-slot="filter-menu-back"
                aria-label={`${backLabel} from ${activeField.label}`}
                onClick={() => ctx.openField(null)}
                className="inline-flex min-w-0 cursor-pointer items-center gap-1.5 rounded-md px-1.5 py-1 text-xs font-medium text-foreground outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/45"
              >
                <ArrowLeftIcon aria-hidden="true" className="size-3.5 shrink-0" />
                <span className="truncate">{activeField.label}</span>
              </button>
            </div>
          )}
          <div className="flex items-center gap-2 border-b border-border px-2.5">
            <SearchIcon aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
            <input
              autoFocus
              type="search"
              value={ctx.search}
              onChange={(event) => ctx.setSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'ArrowLeft' && ctx.search === '' && activeField !== null) {
                  event.preventDefault();
                  ctx.openField(null);
                }
              }}
              placeholder={placeholder}
              aria-label={placeholder}
              className="h-9 w-full min-w-0 bg-transparent text-sm text-popover-foreground outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
            />
          </div>
          <FilterMenuStepList
            items={items}
            isFields={activeField === null}
            selectedValue={selectedValue}
            emptyLabel={emptyLabel}
            ariaLabel={activeField?.label}
            onSelect={(val) => {
              if (activeField !== null) ctx.addOrReplaceFilter(activeField.key, val);
              ctx.openField(activeField === null ? val : null);
            }}
          />
        </motion.div>
      </AutoHeight>
    </PopoverContent>
  );
}

export function FilterMenuChips({
  className,
  children,
  ...props
}: ComponentProps<'div'>): ReactElement {
  const { filters } = useFilterMenuContext('FilterMenuChips');
  return (
    <div
      data-slot="filter-menu-chips"
      className={cn('flex flex-wrap items-center gap-1.5', className)}
      {...props}
    >
      {children ?? (
        <AnimatePresence initial={false}>
          {filters.map((filter) => (
            <FilterMenuChip key={filter.field} filter={filter} />
          ))}
        </AnimatePresence>
      )}
    </div>
  );
}

export interface FilterMenuChipProps {
  readonly filter?: FilterMenuFilter;
  readonly field?: string;
  readonly value?: string;
  readonly negate?: boolean;
  readonly onRemove?: () => void;
  readonly onToggleNegate?: () => void;
  readonly className?: string;
}

export function FilterMenuChip({
  filter,
  field,
  value,
  negate,
  onRemove,
  onToggleNegate,
  className,
}: FilterMenuChipProps): ReactElement | null {
  const ctx = useContext(FilterMenuContext);
  const snappyTransition = useRubricTransition(RUBRIC_MOTION.snappy);
  const exitTransition = useRubricTransition(RUBRIC_MOTION.exit);

  const fieldKey = filter?.field ?? field;
  const optionValue = filter?.value ?? value;
  if (fieldKey === undefined || optionValue === undefined) return null;

  const fieldMeta = ctx?.fields.find((item) => item.key === fieldKey);
  const optionLabel =
    fieldMeta?.options.find((item) => item.value === optionValue)?.label ?? optionValue;
  const [positiveOp, negativeOp] = fieldMeta?.operators ?? DEFAULT_OPERATORS;
  const isNegated = filter?.negate ?? negate ?? false;

  return (
    <motion.div
      data-slot="filter-menu-chip"
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1, transition: snappyTransition }}
      exit={{ opacity: 0, scale: 0.96, transition: exitTransition }}
      className={cn(
        'inline-flex h-6 max-w-full items-center overflow-hidden rounded-md border border-border bg-secondary/70 text-xs text-foreground',
        className,
      )}
    >
      <span className="truncate px-1.5 font-medium text-foreground">
        {fieldMeta?.label ?? fieldKey}
      </span>
      <button
        type="button"
        data-slot="filter-menu-chip-operator"
        onClick={() => (onToggleNegate ? onToggleNegate() : ctx?.toggleNegate(fieldKey))}
        className={cn(CHIP_ACTION_CLASS, 'border-x px-1.5')}
      >
        {isNegated ? negativeOp : positiveOp}
      </button>
      <span className="truncate px-1.5 text-foreground">{optionLabel}</span>
      <button
        type="button"
        data-slot="filter-menu-chip-remove"
        aria-label={`Remove ${optionLabel} filter`}
        onClick={() => (onRemove ? onRemove() : ctx?.removeFilter(fieldKey))}
        className={cn(CHIP_ACTION_CLASS, 'inline-flex items-center justify-center border-l px-1')}
      >
        <XIcon aria-hidden="true" className="size-3" />
      </button>
    </motion.div>
  );
}

export type FilterMenuClearProps = ButtonProps & { readonly alwaysVisible?: boolean };

export function FilterMenuClear({
  alwaysVisible = false,
  type = 'button',
  variant = 'ghost',
  size = 'xs',
  onClick,
  children,
  ...props
}: FilterMenuClearProps): ReactElement | null {
  const { filters, clearFilters } = useFilterMenuContext('FilterMenuClear');
  if (!alwaysVisible && filters.length === 0) return null;
  return (
    <Button
      type={type}
      variant={variant}
      size={size}
      data-slot="filter-menu-clear"
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) clearFilters();
      }}
      {...props}
    >
      {children ?? 'Clear'}
    </Button>
  );
}

export type FilterMenuCountProps = Omit<ComponentProps<'span'>, 'children'> & {
  readonly format?: (value: number) => string;
};

export function FilterMenuCount({
  format,
  className,
  ...props
}: FilterMenuCountProps): ReactElement {
  const { filters } = useFilterMenuContext('FilterMenuCount');
  return (
    <span
      data-slot="filter-menu-count"
      className={cn('rubric-numeric inline-flex items-center text-xs', className)}
      {...props}
    >
      <RollingNumber value={filters.length} format={format} />
    </span>
  );
}
