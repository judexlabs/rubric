import type { CatalogItemMeta } from '../../catalog-types.ts';

export const CAROUSEL_META: CatalogItemMeta = {
  slug: 'carousel',
  title: 'Carousel',
  kind: 'component',
  group: 'layout-data',
  summary:
    'Touch-friendly horizontal or vertical slide carousel powered by embla-carousel-react with keyboard arrow navigation and accessible slide roles.',
  previewMode: 'container',
  examples: [
    {
      id: 'default',
      title: 'Default Carousel',
      description: 'Three full-width slides with previous and next controls.',
      code: `import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { Card, CardContent } from '@/components/ui/card';

export function CarouselExample() {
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
}`,
    },
    {
      id: 'multiple',
      title: 'Multi-Slide Row',
      description: 'Display multiple cards per frame using basis utility classes.',
      code: `import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';

export function CarouselMultiExample() {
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
}`,
    },
  ],
  apis: [
    {
      name: 'Carousel',
      description: 'Context provider and region landmark hosting the Embla carousel instance.',
      props: [
        {
          name: 'orientation',
          type: "'horizontal' | 'vertical'",
          defaultValue: "'horizontal'",
          description: 'Scroll axis for slides and arrow positioning.',
        },
        {
          name: 'opts',
          type: 'EmblaOptionsType',
          description: 'Configuration options passed directly to Embla.',
        },
        {
          name: 'setApi',
          type: '(api: CarouselApi) => void',
          description: 'Receives the live Embla API instance when ready.',
        },
      ],
    },
    {
      name: 'CarouselContent',
      description: 'Overflow-hidden viewport and flex track wrapping slides.',
      props: [],
    },
    {
      name: 'CarouselItem',
      description: 'Individual slide group element.',
      props: [],
    },
    {
      name: 'CarouselPrevious',
      description: 'Button scrolling to the previous slide.',
      props: [],
    },
    {
      name: 'CarouselNext',
      description: 'Button scrolling to the next slide.',
      props: [],
    },
    {
      name: 'useCarousel',
      description: 'Hook returning Embla API, scroll helpers, and boundary flags.',
      props: [],
    },
  ],
  accessibility: {
    roles: ['region', 'group', 'button'],
    ariaNotes: [
      'Uses aria-roledescription="carousel" on root and aria-roledescription="slide" on items.',
      'Previous and next controls provide explicit labels and disabled boundary states.',
    ],
    keyboard: [
      { key: 'ArrowLeft', behavior: 'Scrolls to the previous slide when focused inside.' },
      { key: 'ArrowRight', behavior: 'Scrolls to the next slide when focused inside.' },
    ],
    focusAndMotion: ['Relies on Embla physics with clean button focus rings.'],
    narrowScreenNotes: ['Clips horizontal overflow cleanly inside the viewport wrapper.'],
  },
};
