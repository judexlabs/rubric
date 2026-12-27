import { cleanup, render, screen } from '@testing-library/react';
import { Bar, BarChart, XAxis } from 'recharts';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vite-plus/test';
import { Calendar } from '@/components/ui/calendar';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { DatePicker, DateRangePicker } from '@/components/ui/date-picker';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';
import { RubricMotionProvider } from '@/lib/motion';

class FakeObserver {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
  takeRecords(): [] {
    return [];
  }
}

const originalIntersectionObserver = globalThis.IntersectionObserver;
const originalResizeObserver = globalThis.ResizeObserver;

beforeAll(() => {
  if (typeof globalThis.IntersectionObserver !== 'function') {
    Object.defineProperty(globalThis, 'IntersectionObserver', {
      configurable: true,
      writable: true,
      value: FakeObserver,
    });
  }
  if (typeof globalThis.ResizeObserver !== 'function') {
    Object.defineProperty(globalThis, 'ResizeObserver', {
      configurable: true,
      writable: true,
      value: FakeObserver,
    });
  }
});

afterAll(() => {
  Object.defineProperty(globalThis, 'IntersectionObserver', {
    configurable: true,
    writable: true,
    value: originalIntersectionObserver,
  });
  Object.defineProperty(globalThis, 'ResizeObserver', {
    configurable: true,
    writable: true,
    value: originalResizeObserver,
  });
});

afterEach(() => {
  cleanup();
});

describe('Wave 5 specialized interactive and chart primitives', () => {
  it('renders Calendar month grid and navigation buttons', () => {
    render(<Calendar mode="single" defaultMonth={new Date(2026, 0, 1)} />);
    expect(screen.getByText(/january 2026/i)).toBeDefined();
  });

  it('renders DatePicker and DateRangePicker triggers', () => {
    render(
      <RubricMotionProvider>
        <DatePicker value={new Date(2026, 5, 15)} />
        <DateRangePicker placeholder="Select range" />
      </RubricMotionProvider>,
    );
    expect(screen.getByText(/june 15/i)).toBeDefined();
    expect(screen.getByText('Select range')).toBeDefined();
  });

  it('renders Carousel region, slides, and controls', () => {
    render(
      <Carousel>
        <CarouselContent>
          <CarouselItem>Slide One</CarouselItem>
          <CarouselItem>Slide Two</CarouselItem>
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>,
    );
    expect(screen.getByRole('region', { name: '' })).toBeDefined();
    expect(screen.getByText('Slide One')).toBeDefined();
  });

  it('renders ResizablePanelGroup with handle', () => {
    const { container } = render(
      <ResizablePanelGroup className="h-32">
        <ResizablePanel defaultSize="50%">Left</ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize="50%">Right</ResizablePanel>
      </ResizablePanelGroup>,
    );
    expect(container.querySelector('[data-slot="resizable-handle"]')).not.toBeNull();
    expect(screen.getByText('Left')).toBeDefined();
    expect(screen.getByText('Right')).toBeDefined();
  });

  it('renders ChartContainer injecting inline CSS vars without style tags or dangerouslySetInnerHTML', () => {
    const data = [
      { month: 'Jan', desktop: 120 },
      { month: 'Feb', desktop: 180 },
    ];
    const { container } = render(
      <ChartContainer
        config={{
          desktop: { label: 'Desktop', theme: { light: 'var(--chart-1)', dark: 'var(--chart-2)' } },
        }}
      >
        <BarChart data={data}>
          <XAxis dataKey="month" />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Bar dataKey="desktop" fill="var(--color-desktop)" />
        </BarChart>
      </ChartContainer>,
    );
    const chartEl = container.querySelector<HTMLElement>('[data-slot="chart"]');
    expect(chartEl).not.toBeNull();
    expect(chartEl?.getAttribute('style')).toContain('--color-desktop');
    expect(container.querySelector('style')).toBeNull();
  });
});
