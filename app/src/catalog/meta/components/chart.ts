import type { CatalogItemMeta } from '../../catalog-types.ts';

export const CHART_META: CatalogItemMeta = {
  slug: 'chart',
  title: 'Chart',
  kind: 'component',
  group: 'layout-data',
  summary:
    'Composable Recharts v3 wrapper injecting semantic --color-* CSS variables via inline style and light-dark() with zero dangerouslySetInnerHTML.',
  previewMode: 'container',
  examples: [
    {
      id: 'default',
      title: 'Bar Chart',
      description:
        'Two-series bar chart bound to --chart-1 and --chart-2 tokens with tooltip and legend.',
      code: `import { Bar, BarChart, CartesianGrid, XAxis } from 'recharts';
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';

const data = [
  { month: 'Jan', desktop: 186, mobile: 80 },
  { month: 'Feb', desktop: 305, mobile: 200 },
  { month: 'Mar', desktop: 237, mobile: 120 },
  { month: 'Apr', desktop: 273, mobile: 190 },
];

const config = {
  desktop: { label: 'Desktop', color: 'var(--chart-1)' },
  mobile: { label: 'Mobile', color: 'var(--chart-2)' },
} satisfies ChartConfig;

export function ChartExample() {
  return (
    <ChartContainer config={config} className="min-h-52 w-full">
      <BarChart data={data}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="month" tickLine={false} axisLine={false} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey="desktop" fill="var(--color-desktop)" radius={4} />
        <Bar dataKey="mobile" fill="var(--color-mobile)" radius={4} />
      </BarChart>
    </ChartContainer>
  );
}`,
    },
    {
      id: 'line',
      title: 'Line Chart',
      description: 'Smooth latency trend chart using theme-aware chart tokens.',
      code: `import { CartesianGrid, Line, LineChart, XAxis } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';

const data = [
  { day: 'Mon', p50: 42, p95: 118 },
  { day: 'Tue', p50: 38, p95: 104 },
  { day: 'Wed', p50: 45, p95: 132 },
  { day: 'Thu', p50: 36, p95: 96 },
];

const config = {
  p50: { label: 'p50 (ms)', color: 'var(--chart-3)' },
  p95: { label: 'p95 (ms)', color: 'var(--chart-4)' },
} satisfies ChartConfig;

export function ChartLineExample() {
  return (
    <ChartContainer config={config} className="min-h-52 w-full">
      <LineChart data={data} margin={{ left: 16, right: 16 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} padding={{ left: 12, right: 12 }} />
        <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
        <Line type="monotone" dataKey="p50" stroke="var(--color-p50)" strokeWidth={2} dot={false} />
        <Line type="monotone" dataKey="p95" stroke="var(--color-p95)" strokeWidth={2} dot={false} />
      </LineChart>
    </ChartContainer>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'ChartContainer',
      description:
        'Provides ChartConfig context, inline --color-* variables, and a ResponsiveContainer.',
      props: [
        {
          name: 'config',
          type: 'ChartConfig',
          description: 'Series label, optional icon, and static or light/dark theme color map.',
        },
      ],
    },
    {
      name: 'ChartTooltip',
      description: 'Re-exported Recharts Tooltip component.',
      props: [],
    },
    {
      name: 'ChartTooltipContent',
      description: 'Token-styled tooltip card supporting dot, line, and dashed indicators.',
      props: [
        {
          name: 'indicator',
          type: "'dot' | 'line' | 'dashed'",
          defaultValue: "'dot'",
          description: 'Visual swatch rendered beside each series row.',
        },
        {
          name: 'hideLabel',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Hides the tooltip header label.',
        },
        {
          name: 'hideIndicator',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Hides color swatches.',
        },
      ],
    },
    {
      name: 'ChartLegend',
      description: 'Re-exported Recharts Legend component.',
      props: [],
    },
    {
      name: 'ChartLegendContent',
      description: 'Token-styled horizontal legend reading labels and icons from ChartConfig.',
      props: [
        {
          name: 'hideIcon',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Hides legend icons or color swatches.',
        },
      ],
    },
    {
      name: 'useChart',
      description: 'Hook returning the enclosing ChartConfig.',
      props: [],
    },
  ],
  accessibility: {
    roles: ['img'],
    ariaNotes: ['Attach aria-label or an accompanying heading/caption to describe the chart data.'],
    keyboard: [
      { key: 'Tab', behavior: 'Moves focus to interactive legend or surrounding controls.' },
    ],
    focusAndMotion: [
      'Chart surface removes default outline while tooltip reads live series tokens.',
    ],
    narrowScreenNotes: [
      'Uses ResponsiveContainer with min-w-0 and aspect-video sizing to prevent overflow.',
    ],
  },
};
