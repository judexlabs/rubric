'use client';

import { ArrowDownIcon } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type ReactElement,
  type RefObject,
} from 'react';
import { Button, type ButtonProps } from '@/components/ui/button';
import { RUBRIC_MOTION, useRubricTransition } from '@/lib/motion';
import { cn } from '@/lib/utils';

interface MessageScrollerContextValue {
  readonly viewportRef: RefObject<HTMLDivElement | null>;
  readonly contentRef: RefObject<HTMLDivElement | null>;
  readonly isAtBottom: boolean;
  readonly autoScrollPaused: boolean;
  readonly scrollToBottom: (behavior?: ScrollBehavior) => void;
  readonly pauseAutoScroll: () => void;
  readonly handleScroll: () => void;
}

const MessageScrollerContext = createContext<MessageScrollerContextValue | null>(null);

export function useMessageScroller(): MessageScrollerContextValue {
  const context = useContext(MessageScrollerContext);
  if (context === null) {
    throw new Error('useMessageScroller must be used within a <MessageScroller />.');
  }
  return context;
}

export type MessageScrollerProps = ComponentProps<'div'> & {
  readonly threshold?: number;
};

function computeIsAtBottom(viewport: HTMLDivElement, threshold: number): boolean {
  return viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight <= threshold;
}

export function MessageScroller({
  className,
  threshold = 32,
  ...props
}: MessageScrollerProps): ReactElement {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const [autoScrollPaused, setAutoScrollPaused] = useState(false);
  const pausedRef = useRef(false);
  pausedRef.current = autoScrollPaused;

  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth'): void => {
    const viewport = viewportRef.current;
    if (viewport === null) {
      return;
    }
    setAutoScrollPaused(false);
    pausedRef.current = false;
    setIsAtBottom(true);
    if (typeof viewport.scrollTo === 'function') {
      viewport.scrollTo({ top: viewport.scrollHeight, behavior });
    } else {
      viewport.scrollTop = viewport.scrollHeight;
    }
  }, []);

  const pauseAutoScroll = useCallback((): void => {
    setAutoScrollPaused(true);
    pausedRef.current = true;
    setIsAtBottom(false);
  }, []);

  const handleScroll = useCallback((): void => {
    const viewport = viewportRef.current;
    if (viewport === null) {
      return;
    }
    const nearBottom = computeIsAtBottom(viewport, threshold);
    setIsAtBottom(nearBottom);
    setAutoScrollPaused(!nearBottom);
    pausedRef.current = !nearBottom;
  }, [threshold]);

  useEffect(() => {
    const content = contentRef.current;
    const viewport = viewportRef.current;
    if (content === null || viewport === null || typeof ResizeObserver === 'undefined') {
      return;
    }
    const observer = new ResizeObserver(() => {
      if (!pausedRef.current) {
        if (typeof viewport.scrollTo === 'function') {
          viewport.scrollTo({ top: viewport.scrollHeight, behavior: 'auto' });
        } else {
          viewport.scrollTop = viewport.scrollHeight;
        }
        setIsAtBottom(true);
      }
    });
    observer.observe(content);
    return () => {
      observer.disconnect();
    };
  }, []);

  const contextValue = useMemo<MessageScrollerContextValue>(
    () => ({
      viewportRef,
      contentRef,
      isAtBottom,
      autoScrollPaused,
      scrollToBottom,
      pauseAutoScroll,
      handleScroll,
    }),
    [isAtBottom, autoScrollPaused, scrollToBottom, pauseAutoScroll, handleScroll],
  );

  return (
    <MessageScrollerContext.Provider value={contextValue}>
      <div
        data-slot="message-scroller"
        data-at-bottom={isAtBottom ? 'true' : 'false'}
        data-auto-scroll-paused={autoScrollPaused ? 'true' : 'false'}
        className={cn('relative flex min-h-0 flex-1 flex-col overflow-hidden', className)}
        {...props}
      />
    </MessageScrollerContext.Provider>
  );
}

export function MessageScrollerViewport({
  className,
  onScroll,
  ...props
}: ComponentProps<'div'>): ReactElement {
  const { viewportRef, handleScroll } = useMessageScroller();

  return (
    <div
      ref={viewportRef}
      role="log"
      aria-live="polite"
      data-slot="message-scroller-viewport"
      onScroll={(event) => {
        handleScroll();
        onScroll?.(event);
      }}
      className={cn('min-h-0 flex-1 overflow-y-auto scroll-smooth', className)}
      {...props}
    />
  );
}

export function MessageScrollerContent({
  className,
  ...props
}: ComponentProps<'div'>): ReactElement {
  const { contentRef } = useMessageScroller();

  return (
    <div
      ref={contentRef}
      data-slot="message-scroller-content"
      className={cn('flex w-full flex-col gap-4 p-4', className)}
      {...props}
    />
  );
}

export function MessageScrollerItem({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div data-slot="message-scroller-item" className={cn('w-full min-w-0', className)} {...props} />
  );
}

export function MessageScrollerButton({
  className,
  variant = 'outline',
  size = 'icon-sm',
  children,
  onClick,
  ...props
}: ButtonProps): ReactElement {
  const { isAtBottom, scrollToBottom } = useMessageScroller();
  const transition = useRubricTransition(RUBRIC_MOTION.snappy);

  return (
    <AnimatePresence initial={false}>
      {!isAtBottom ? (
        <motion.div
          key="scroller-jump"
          initial={{ opacity: 0, y: 6, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 6, scale: 0.94 }}
          transition={transition}
          className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center"
        >
          <Button
            type="button"
            data-slot="message-scroller-button"
            variant={variant}
            size={size}
            aria-label="Scroll to latest message"
            onClick={(event) => {
              scrollToBottom('smooth');
              onClick?.(event);
            }}
            className={
              typeof className === 'function'
                ? (state) =>
                    cn(
                      'pointer-events-auto rounded-full bg-background/95 shadow-md backdrop-blur-sm',
                      className(state),
                    )
                : cn(
                    'pointer-events-auto rounded-full bg-background/95 shadow-md backdrop-blur-sm',
                    className,
                  )
            }
            {...props}
          >
            {children ?? <ArrowDownIcon aria-hidden="true" />}
          </Button>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
