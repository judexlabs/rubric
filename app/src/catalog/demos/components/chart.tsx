import type { ReactElement } from 'react';
import { Bar, BarChart, CartesianGrid, Line, LineChart, XAxis } from 'recharts';
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';

const BAR_DATA = [
  { month: 'Jan', desktop: 186, mobile: 80 },
  { month: 'Feb', desktop: 305, mobile: 200 },
  { month: 'Mar', desktop: 237, mobile: 120 },
  { month: 'Apr', desktop: 273, mobile: 190 },
];

const BAR_CONFIG = {
  desktop: { label: 'Desktop', color: 'var(--chart-1)' },
  mobile: { label: 'Mobile', color: 'var(--chart-2)' },
} satisfies ChartConfig;

const LINE_DATA = [
  { day: 'Mon', p50: 42, p95: 118 },
  { day: 'Tue', p50: 38, p95: 104 },
  { day: 'Wed', p50: 45, p95: 132 },
  { day: 'Thu', p50: 36, p95: 96 },
];

const LINE_CONFIG = {
  p50: { label: 'p50 (ms)', color: 'var(--chart-3)' },
  p95: { label: 'p95 (ms)', color: 'var(--chart-4)' },
} satisfies ChartConfig;

function ChartDefaultDemo(): ReactElement {
  return (
    <ChartContainer config={BAR_CONFIG} className="min-h-52 w-full">
      <BarChart data={BAR_DATA}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="month" tickLine={false} axisLine={false} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey="desktop" fill="var(--color-desktop)" radius={4} />
        <Bar dataKey="mobile" fill="var(--color-mobile)" radius={4} />
      </BarChart>
    </ChartContainer>
  );
}

function ChartLineDemo(): ReactElement {
  return (
    <ChartContainer config={LINE_CONFIG} className="min-h-52 w-full">
      <LineChart data={LINE_DATA} margin={{ left: 16, right: 16 }}>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="day"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          padding={{ left: 12, right: 12 }}
        />
        <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
        <Line type="monotone" dataKey="p50" stroke="var(--color-p50)" strokeWidth={2} dot={false} />
        <Line type="monotone" dataKey="p95" stroke="var(--color-p95)" strokeWidth={2} dot={false} />
      </LineChart>
    </ChartContainer>
  );
}

export const CHART_DEMO = {
  primary: ChartDefaultDemo,
  examples: [ChartLineDemo],
} as const;
