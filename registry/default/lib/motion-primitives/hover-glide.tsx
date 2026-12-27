'use client';

import { motion, type Transition } from 'motion/react';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type ReactElement,
  type Ref,
  type RefCallback,
} from 'react';
import { RUBRIC_MOTION, useRubricTransition } from '@/lib/motion';
import { cn } from '@/lib/utils';

const DEFAULT_ITEM_SELECTOR = '[data-slot$="-item"], [data-slot$="-sub-trigger"]';
const DEFAULT_SKIP_SELECTOR =
  '[data-disabled], [disabled], [aria-disabled="true"], [data-variant="destructive"], [data-glide-skip]';
const ZERO_TRANSITION: Transition = { duration: 0 };

interface GlideRect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly borderRadius: string;
}

interface GlideState {
  readonly active: boolean;
  readonly rect: GlideRect;
  readonly snap: boolean;
}

const EMPTY_RECT: GlideRect = {
  x: 0,
  y: 0,
  width: 0,
  height: 0,
  borderRadius: '0px',
};

export interface UseHoverGlideOptions {
  readonly itemSelector?: string;
  readonly skipSelector?: string;
}

export interface HoverGlideSurfaceProps {
  readonly active: boolean;
  readonly rect: GlideRect;
  readonly snap?: boolean;
  readonly className?: string;
}

export interface HoverGlideProps extends ComponentProps<'div'> {
  readonly itemSelector?: string;
  readonly skipSelector?: string;
}

function isFocusVisible(element: HTMLElement): boolean {
  try {
    return element.matches(':focus-visible');
  } catch {
    return false;
  }
}

function isOwnedByContainer(container: HTMLElement, item: HTMLElement): boolean {
  const owner = item.closest('[data-hover-glide="true"]');
  return owner === null || owner === container;
}

function measureItemRect(container: HTMLElement, item: HTMLElement): GlideRect {
  let x = 0;
  let y = 0;
  let current: HTMLElement | null = item;
  let walkedToContainer = false;

  while (current !== null) {
    if (current === container) {
      walkedToContainer = true;
      break;
    }
    x += current.offsetLeft;
    y += current.offsetTop;
    const nextParent: Element | null = current.offsetParent;
    current = nextParent instanceof HTMLElement ? nextParent : null;
  }

  if (!walkedToContainer) {
    const containerRect = container.getBoundingClientRect();
    const itemRect = item.getBoundingClientRect();
    x = itemRect.left - containerRect.left - container.clientLeft + container.scrollLeft;
    y = itemRect.top - containerRect.top - container.clientTop + container.scrollTop;
  }

  const computedStyle =
    typeof window !== 'undefined' && typeof window.getComputedStyle === 'function'
      ? window.getComputedStyle(item)
      : null;
  const fallbackRect = item.getBoundingClientRect();

  return {
    x,
    y,
    width: item.offsetWidth || fallbackRect.width,
    height: item.offsetHeight || fallbackRect.height,
    borderRadius: computedStyle?.borderRadius || '0px',
  };
}

function isSameRect(a: GlideRect, b: GlideRect): boolean {
  return (
    a.x === b.x &&
    a.y === b.y &&
    a.width === b.width &&
    a.height === b.height &&
    a.borderRadius === b.borderRadius
  );
}

export function useHoverGlide(options?: UseHoverGlideOptions): {
  readonly ref: RefCallback<HTMLElement>;
  readonly containerProps: { readonly 'data-hover-glide': 'true' };
  readonly surfaceProps: {
    readonly active: boolean;
    readonly rect: GlideRect;
    readonly snap: boolean;
  };
} {
  const itemSelector = options?.itemSelector ?? DEFAULT_ITEM_SELECTOR;
  const skipSelector = options?.skipSelector ?? DEFAULT_SKIP_SELECTOR;
  const [container, setContainer] = useState<HTMLElement | null>(null);
  const [state, setState] = useState<GlideState>({
    active: false,
    rect: EMPTY_RECT,
    snap: false,
  });
  const hoveredItemRef = useRef<HTMLElement | null>(null);
  const focusedItemRef = useRef<HTMLElement | null>(null);

  const ref = useCallback<RefCallback<HTMLElement>>((node) => {
    setContainer(node);
  }, []);

  useEffect(() => {
    if (container === null || typeof window === 'undefined') {
      return;
    }

    const findItem = (target: EventTarget | null): HTMLElement | null => {
      if (!(target instanceof Element)) {
        return null;
      }
      const match = target.closest(itemSelector);
      if (!(match instanceof HTMLElement) || match === container || !container.contains(match)) {
        return null;
      }
      return isOwnedByContainer(container, match) ? match : null;
    };

    const findHighlightedItem = (): HTMLElement | null => {
      const highlightedNodes = container.querySelectorAll('[data-highlighted]');
      for (const node of highlightedNodes) {
        if (!(node instanceof HTMLElement) || !node.matches(itemSelector)) {
          continue;
        }
        if (isOwnedByContainer(container, node)) {
          return node;
        }
      }
      return null;
    };

    const deactivate = (): void => {
      setState((prev) => (prev.active ? { ...prev, active: false, snap: false } : prev));
    };

    const activate = (item: HTMLElement): void => {
      if (item.matches(skipSelector)) {
        deactivate();
        return;
      }
      const nextRect = measureItemRect(container, item);
      setState((prev) => {
        if (prev.active && isSameRect(prev.rect, nextRect) && !prev.snap) {
          return prev;
        }
        return {
          active: true,
          rect: nextRect,
          snap: !prev.active,
        };
      });
    };

    const sync = (): void => {
      const highlighted = findHighlightedItem();
      if (highlighted !== null) {
        activate(highlighted);
        return;
      }
      const hovered = hoveredItemRef.current;
      if (hovered !== null && container.contains(hovered)) {
        activate(hovered);
        return;
      }
      const focused = focusedItemRef.current;
      if (focused !== null && container.contains(focused)) {
        activate(focused);
        return;
      }
      deactivate();
    };

    const handlePointerOver = (event: Event): void => {
      hoveredItemRef.current = findItem(event.target);
      sync();
    };

    const handlePointerOut = (event: Event): void => {
      const related = event instanceof MouseEvent ? event.relatedTarget : null;
      if (related instanceof Node && container.contains(related)) {
        hoveredItemRef.current = findItem(related);
      } else {
        hoveredItemRef.current = null;
      }
      sync();
    };

    const handlePointerLeave = (): void => {
      hoveredItemRef.current = null;
      sync();
    };

    const handleFocusIn = (event: FocusEvent): void => {
      const item = findItem(event.target);
      focusedItemRef.current = item !== null && isFocusVisible(item) ? item : null;
      sync();
    };

    const handleFocusOut = (event: FocusEvent): void => {
      const nextItem = findItem(event.relatedTarget);
      focusedItemRef.current = nextItem !== null && isFocusVisible(nextItem) ? nextItem : null;
      sync();
    };

    container.addEventListener('pointerover', handlePointerOver);
    container.addEventListener('pointerout', handlePointerOut);
    container.addEventListener('pointerleave', handlePointerLeave);
    container.addEventListener('focusin', handleFocusIn);
    container.addEventListener('focusout', handleFocusOut);

    const mutationObserver =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => {
            sync();
          })
        : null;
    mutationObserver?.observe(container, {
      attributes: true,
      attributeFilter: [
        'data-highlighted',
        'data-disabled',
        'aria-disabled',
        'disabled',
        'data-variant',
        'data-glide-skip',
      ],
      childList: true,
      subtree: true,
    });

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            sync();
          })
        : null;
    resizeObserver?.observe(container);

    sync();

    return () => {
      container.removeEventListener('pointerover', handlePointerOver);
      container.removeEventListener('pointerout', handlePointerOut);
      container.removeEventListener('pointerleave', handlePointerLeave);
      container.removeEventListener('focusin', handleFocusIn);
      container.removeEventListener('focusout', handleFocusOut);
      mutationObserver?.disconnect();
      resizeObserver?.disconnect();
    };
  }, [container, itemSelector, skipSelector]);

  const containerProps = useMemo(() => ({ 'data-hover-glide': 'true' as const }), []);
  const surfaceProps = useMemo(
    () => ({
      active: state.active,
      rect: state.rect,
      snap: state.snap,
    }),
    [state.active, state.rect, state.snap],
  );

  return {
    ref,
    containerProps,
    surfaceProps,
  };
}

export function HoverGlideSurface({
  active,
  rect,
  snap = false,
  className,
}: HoverGlideSurfaceProps): ReactElement {
  const glideTransition = useRubricTransition(RUBRIC_MOTION.glide);
  const fadeTransition = useRubricTransition(RUBRIC_MOTION.fade);
  const geometryTransition = snap ? ZERO_TRANSITION : glideTransition;

  return (
    <motion.span
      aria-hidden="true"
      data-slot="hover-glide-surface"
      data-active={active ? 'true' : 'false'}
      initial={false}
      animate={{
        x: rect.x,
        y: rect.y,
        width: rect.width,
        height: rect.height,
        opacity: active ? 1 : 0,
      }}
      transition={{
        x: geometryTransition,
        y: geometryTransition,
        width: geometryTransition,
        height: geometryTransition,
        opacity: fadeTransition,
      }}
      style={{ borderRadius: rect.borderRadius }}
      className={cn('pointer-events-none absolute top-0 left-0 -z-10 bg-accent', className)}
    />
  );
}

function assignRef<T>(target: Ref<T> | undefined, value: T | null): (() => void) | void {
  if (typeof target === 'function') {
    return target(value);
  }
  if (target !== undefined && target !== null) {
    target.current = value;
  }
  return undefined;
}

export function HoverGlide({
  ref: externalRef,
  itemSelector,
  skipSelector,
  className,
  children,
  ...props
}: HoverGlideProps): ReactElement {
  const {
    ref: internalRef,
    containerProps,
    surfaceProps,
  } = useHoverGlide({ itemSelector, skipSelector });

  const mergedRef = useCallback<RefCallback<HTMLDivElement>>(
    (node) => {
      const cleanupInternal = internalRef(node);
      const cleanupExternal = assignRef(externalRef, node);
      return () => {
        if (typeof cleanupExternal === 'function') {
          cleanupExternal();
        } else {
          assignRef(externalRef, null);
        }
        if (typeof cleanupInternal === 'function') {
          cleanupInternal();
        } else {
          internalRef(null);
        }
      };
    },
    [externalRef, internalRef],
  );

  return (
    <div
      ref={mergedRef}
      {...props}
      {...containerProps}
      className={cn('group/glide relative isolate', className)}
    >
      <HoverGlideSurface {...surfaceProps} />
      {children}
    </div>
  );
}
