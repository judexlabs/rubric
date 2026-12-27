'use client';

import {
  createContext,
  useContext,
  useId,
  useMemo,
  type ComponentProps,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from 'react';
import {
  Legend,
  ResponsiveContainer,
  Tooltip,
  type DefaultLegendContentProps,
  type TooltipContentProps,
} from 'recharts';
import { cn } from '@/lib/utils';

export type ChartConfig = Readonly<
  Record<
    string,
    {
      readonly label?: ReactNode;
      readonly icon?: React.ComponentType<{ readonly className?: string }>;
    } & (
      | { readonly color?: string; readonly theme?: never }
      | {
          readonly color?: never;
          readonly theme: { readonly light: string; readonly dark: string };
        }
    )
  >
>;

interface ChartContextValue {
  readonly config: ChartConfig;
}

const ChartContext = createContext<ChartContextValue | null>(null);

export function useChart(): ChartContextValue {
  const context = useContext(ChartContext);
  if (context === null) {
    throw new Error('useChart must be used within a <ChartContainer />.');
  }
  return context;
}

function buildChartColorVars(config: ChartConfig): CSSProperties {
  const vars: Record<string, string> = {};
  for (const [key, item] of Object.entries(config)) {
    if (item.theme !== undefined) {
      vars[`--color-${key}`] = `light-dark(${item.theme.light}, ${item.theme.dark})`;
    } else if (item.color !== undefined) {
      vars[`--color-${key}`] = item.color;
    }
  }
  return vars as CSSProperties;
}

export type ChartContainerProps = ComponentProps<'div'> & {
  readonly config: ChartConfig;
  readonly children: ComponentProps<typeof ResponsiveContainer>['children'];
};

export function ChartContainer({
  id,
  className,
  children,
  config,
  style,
  ...props
}: ChartContainerProps): ReactElement {
  const uniqueId = useId();
  const chartId = `chart-${id ?? uniqueId.replaceAll(':', '')}`;
  const colorVars = useMemo(() => buildChartColorVars(config), [config]);
  const contextValue = useMemo<ChartContextValue>(() => ({ config }), [config]);

  return (
    <ChartContext.Provider value={contextValue}>
      <div
        data-chart={chartId}
        data-slot="chart"
        style={{ ...colorVars, ...style }}
        className={cn(
          'flex aspect-video w-full min-w-0 justify-center text-xs',
          '[&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground',
          '[&_.recharts-cartesian-grid_line]:stroke-border/60',
          '[&_.recharts-curve.recharts-tooltip-cursor]:stroke-border',
          '[&_.recharts-surface]:outline-none',
          className,
        )}
        {...props}
      >
        <ResponsiveContainer
          width="100%"
          height="100%"
          initialDimension={{ width: 480, height: 240 }}
        >
          {children}
        </ResponsiveContainer>
      </div>
    </ChartContext.Provider>
  );
}

export const ChartTooltip = Tooltip;

export type ChartTooltipContentProps = Partial<TooltipContentProps> & {
  readonly className?: string;
  readonly indicator?: 'dot' | 'line' | 'dashed';
  readonly hideLabel?: boolean;
  readonly hideIndicator?: boolean;
  readonly nameKey?: string;
};

export function ChartTooltipContent({
  active,
  payload,
  label,
  className,
  indicator = 'dot',
  hideLabel = false,
  hideIndicator = false,
  nameKey,
}: ChartTooltipContentProps): ReactElement | null {
  const { config } = useChart();

  if (!active || payload === undefined || payload.length === 0) {
    return null;
  }

  return (
    <div
      data-slot="chart-tooltip"
      className={cn(
        'grid min-w-32 gap-1.5 rounded-lg border border-border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md',
        className,
      )}
    >
      {!hideLabel && label !== undefined ? (
        <p className="font-medium text-foreground">{String(label)}</p>
      ) : null}
      <div className="grid gap-1">
        {payload.map((entry, index) => {
          const rawKey = nameKey ?? (typeof entry.dataKey === 'string' ? entry.dataKey : undefined);
          const itemConfig = rawKey !== undefined ? config[rawKey] : undefined;
          const displayLabel = itemConfig?.label ?? entry.name ?? rawKey ?? `Series ${index + 1}`;
          const indicatorColor =
            typeof entry.color === 'string'
              ? entry.color
              : rawKey !== undefined
                ? `var(--color-${rawKey})`
                : 'var(--chart-1)';

          return (
            <div key={`${rawKey ?? 's'}-${index}`} className="flex items-center gap-2">
              {!hideIndicator ? (
                <span
                  aria-hidden="true"
                  style={{
                    backgroundColor: indicator === 'dashed' ? 'transparent' : indicatorColor,
                    borderColor: indicatorColor,
                  }}
                  className={cn(
                    'shrink-0',
                    indicator === 'dot' && 'size-2 rounded-[2px]',
                    indicator === 'line' && 'h-2.5 w-1 rounded-full',
                    indicator === 'dashed' && 'h-0 w-3 border-t-2 border-dashed',
                  )}
                />
              ) : null}
              <span className="text-muted-foreground">{displayLabel}</span>
              <span className="ml-auto font-mono font-medium text-foreground rubric-numeric">
                {entry.value !== undefined ? String(entry.value) : '—'}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export const ChartLegend = Legend;

export type ChartLegendContentProps = Pick<
  DefaultLegendContentProps,
  'payload' | 'verticalAlign'
> & {
  readonly className?: string;
  readonly hideIcon?: boolean;
};

export function ChartLegendContent({
  payload,
  verticalAlign = 'bottom',
  className,
  hideIcon = false,
}: ChartLegendContentProps): ReactElement | null {
  const { config } = useChart();

  if (payload === undefined || payload.length === 0) {
    return null;
  }

  return (
    <div
      data-slot="chart-legend"
      className={cn(
        'flex flex-wrap items-center justify-center gap-4 text-xs text-muted-foreground',
        verticalAlign === 'top' ? 'pb-3' : 'pt-3',
        className,
      )}
    >
      {payload.map((entry, index) => {
        const key = typeof entry.dataKey === 'string' ? entry.dataKey : entry.value;
        const itemConfig = key !== undefined ? config[key] : undefined;
        const Icon = itemConfig?.icon;
        return (
          <div key={`${key ?? 'legend'}-${index}`} className="flex items-center gap-1.5">
            {!hideIcon ? (
              Icon !== undefined ? (
                <Icon className="size-3.5" />
              ) : (
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: entry.color ?? 'var(--chart-1)' }}
                  className="size-2 shrink-0 rounded-[2px]"
                />
              )
            ) : null}
            <span>{itemConfig?.label ?? entry.value}</span>
          </div>
        );
      })}
    </div>
  );
}
