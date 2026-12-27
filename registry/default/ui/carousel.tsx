'use client';

import useEmblaCarousel, { type UseEmblaCarouselType } from 'embla-carousel-react';
import { ArrowLeftIcon, ArrowRightIcon } from 'lucide-react';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type ReactElement,
} from 'react';
import { Button, type ButtonProps } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type CarouselApi = UseEmblaCarouselType[1];
type CarouselOptions = Parameters<typeof useEmblaCarousel>[0];
type CarouselPlugin = Parameters<typeof useEmblaCarousel>[1];

interface CarouselContextValue {
  readonly carouselRef: ReturnType<typeof useEmblaCarousel>[0];
  readonly api: CarouselApi;
  readonly scrollPrev: () => void;
  readonly scrollNext: () => void;
  readonly canScrollPrev: boolean;
  readonly canScrollNext: boolean;
  readonly orientation: 'horizontal' | 'vertical';
}

const CarouselContext = createContext<CarouselContextValue | null>(null);

export function useCarousel(): CarouselContextValue {
  const context = useContext(CarouselContext);
  if (context === null) {
    throw new Error('useCarousel must be used within a <Carousel />.');
  }
  return context;
}

export type CarouselProps = ComponentProps<'div'> & {
  readonly opts?: CarouselOptions;
  readonly plugins?: CarouselPlugin;
  readonly orientation?: 'horizontal' | 'vertical';
  readonly setApi?: (api: CarouselApi) => void;
};

export function Carousel({
  orientation = 'horizontal',
  opts,
  setApi,
  plugins,
  className,
  children,
  ...props
}: CarouselProps): ReactElement {
  const [carouselRef, api] = useEmblaCarousel(
    {
      ...opts,
      axis: orientation === 'horizontal' ? 'x' : 'y',
    },
    plugins,
  );
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const onSelect = useCallback((instance: CarouselApi): void => {
    if (instance === undefined) {
      return;
    }
    setCanScrollPrev(instance.canScrollPrev());
    setCanScrollNext(instance.canScrollNext());
  }, []);

  const scrollPrev = useCallback((): void => {
    api?.scrollPrev();
  }, [api]);

  const scrollNext = useCallback((): void => {
    api?.scrollNext();
  }, [api]);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>): void => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        scrollPrev();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        scrollNext();
      }
    },
    [scrollPrev, scrollNext],
  );

  useEffect(() => {
    if (api === undefined || setApi === undefined) {
      return;
    }
    setApi(api);
  }, [api, setApi]);

  useEffect(() => {
    if (api === undefined) {
      return;
    }
    onSelect(api);
    api.on('reInit', onSelect);
    api.on('select', onSelect);
    return () => {
      api.off('select', onSelect);
      api.off('reInit', onSelect);
    };
  }, [api, onSelect]);

  const value = useMemo<CarouselContextValue>(
    () => ({
      carouselRef,
      api,
      scrollPrev,
      scrollNext,
      canScrollPrev,
      canScrollNext,
      orientation,
    }),
    [carouselRef, api, scrollPrev, scrollNext, canScrollPrev, canScrollNext, orientation],
  );

  return (
    <CarouselContext.Provider value={value}>
      <div
        role="region"
        aria-roledescription="carousel"
        data-slot="carousel"
        onKeyDownCapture={handleKeyDown}
        className={cn('relative', className)}
        {...props}
      >
        {children}
      </div>
    </CarouselContext.Provider>
  );
}

export function CarouselContent({ className, ...props }: ComponentProps<'div'>): ReactElement {
  const { carouselRef, orientation } = useCarousel();

  return (
    <div ref={carouselRef} data-slot="carousel-viewport" className="overflow-hidden">
      <div
        data-slot="carousel-content"
        className={cn('flex', orientation === 'horizontal' ? '-ml-4' : '-mt-4 flex-col', className)}
        {...props}
      />
    </div>
  );
}

export function CarouselItem({ className, ...props }: ComponentProps<'div'>): ReactElement {
  const { orientation } = useCarousel();

  return (
    <div
      role="group"
      aria-roledescription="slide"
      data-slot="carousel-item"
      className={cn(
        'min-w-0 shrink-0 grow-0 basis-full',
        orientation === 'horizontal' ? 'pl-4' : 'pt-4',
        className,
      )}
      {...props}
    />
  );
}

export function CarouselPrevious({
  className,
  variant = 'outline',
  size = 'icon-sm',
  ...props
}: ButtonProps): ReactElement {
  const { orientation, scrollPrev, canScrollPrev } = useCarousel();
  const positionClass =
    orientation === 'horizontal'
      ? 'top-1/2 -left-10 -translate-y-1/2'
      : '-top-10 left-1/2 -translate-x-1/2 rotate-90';
  const resolvedClassName: ButtonProps['className'] =
    typeof className === 'function'
      ? (state) => cn('absolute rounded-full', positionClass, className(state))
      : cn('absolute rounded-full', positionClass, className);

  return (
    <Button
      type="button"
      data-slot="carousel-previous"
      variant={variant}
      size={size}
      aria-label="Previous slide"
      disabled={!canScrollPrev}
      onClick={scrollPrev}
      className={resolvedClassName}
      {...props}
    >
      <ArrowLeftIcon aria-hidden="true" />
      <span className="sr-only">Previous slide</span>
    </Button>
  );
}

export function CarouselNext({
  className,
  variant = 'outline',
  size = 'icon-sm',
  ...props
}: ButtonProps): ReactElement {
  const { orientation, scrollNext, canScrollNext } = useCarousel();
  const positionClass =
    orientation === 'horizontal'
      ? 'top-1/2 -right-10 -translate-y-1/2'
      : '-bottom-10 left-1/2 -translate-x-1/2 rotate-90';
  const resolvedClassName: ButtonProps['className'] =
    typeof className === 'function'
      ? (state) => cn('absolute rounded-full', positionClass, className(state))
      : cn('absolute rounded-full', positionClass, className);

  return (
    <Button
      type="button"
      data-slot="carousel-next"
      variant={variant}
      size={size}
      aria-label="Next slide"
      disabled={!canScrollNext}
      onClick={scrollNext}
      className={resolvedClassName}
      {...props}
    >
      <ArrowRightIcon aria-hidden="true" />
      <span className="sr-only">Next slide</span>
    </Button>
  );
}
