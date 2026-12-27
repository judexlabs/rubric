import type { ReactElement } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';

function CarouselDefaultDemo(): ReactElement {
  return (
    <Carousel className="mx-auto w-full max-w-xs">
      <CarouselContent>
        {[1, 2, 3].map((item) => (
          <CarouselItem key={item}>
            <Card>
              <CardContent className="flex aspect-square items-center justify-center p-6">
                <span className="text-3xl font-semibold rubric-numeric">{item}</span>
              </CardContent>
            </Card>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  );
}

function CarouselMultiDemo(): ReactElement {
  return (
    <Carousel opts={{ align: 'start' }} className="mx-auto w-full max-w-md">
      <CarouselContent>
        {['Tokens', 'Primitives', 'Blocks', 'Docs'].map((label) => (
          <CarouselItem key={label} className="basis-1/2">
            <div className="flex h-24 items-center justify-center rounded-lg border border-border bg-card text-sm font-medium">
              {label}
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  );
}

export const CAROUSEL_DEMO = {
  primary: CarouselDefaultDemo,
  examples: [CarouselMultiDemo],
} as const;
