import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createRef, type ReactElement } from 'react';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { AutoHeight, getStaggerDelay } from '@/lib/motion-primitives/auto-height';
import { HoverGlide } from '@/lib/motion-primitives/hover-glide';
import { RollingNumber, SwapIcon, TextSwap } from '@/lib/motion-primitives/swap';

type MatchMediaListener = (event: MediaQueryListEvent) => void;

interface FakeMatchMediaController {
  readonly setMatches: (query: string, matches: boolean) => void;
  readonly restore: () => void;
}

function installFakeMatchMedia(
  initialMatches: Readonly<Record<string, boolean>>,
): FakeMatchMediaController {
  const originalDescriptor = Object.getOwnPropertyDescriptor(window, 'matchMedia');
  const queryMatches = new Map<string, boolean>(Object.entries(initialMatches));
  const listenersByQuery = new Map<string, Set<MatchMediaListener>>();

  const fakeMatchMedia = (query: string): MediaQueryList => {
    const getListeners = (): Set<MatchMediaListener> => {
      let set = listenersByQuery.get(query);
      if (set === undefined) {
        set = new Set<MatchMediaListener>();
        listenersByQuery.set(query, set);
      }
      return set;
    };

    return {
      get matches() {
        return queryMatches.get(query) ?? false;
      },
      media: query,
      onchange: null,
      addEventListener: (_type: string, listener: EventListenerOrEventListenerObject) => {
        if (typeof listener === 'function') {
          getListeners().add(listener as MatchMediaListener);
        }
      },
      removeEventListener: (_type: string, listener: EventListenerOrEventListenerObject) => {
        if (typeof listener === 'function') {
          getListeners().delete(listener as MatchMediaListener);
        }
      },
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => true,
    };
  };

  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: fakeMatchMedia,
  });

  const emitChange = (query: string, matches: boolean): void => {
    queryMatches.set(query, matches);
    const listeners = listenersByQuery.get(query);
    if (listeners === undefined) {
      return;
    }
    const event = { matches, media: query } as MediaQueryListEvent;
    for (const listener of listeners) {
      listener(event);
    }
  };

  return {
    setMatches: emitChange,
    restore: () => {
      for (const query of listenersByQuery.keys()) {
        emitChange(query, false);
      }
      if (originalDescriptor !== undefined) {
        Object.defineProperty(window, 'matchMedia', originalDescriptor);
      } else {
        Reflect.deleteProperty(window, 'matchMedia');
      }
    },
  };
}

function withoutResizeObserver(run: () => void): void {
  const originalDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'ResizeObserver');
  Object.defineProperty(globalThis, 'ResizeObserver', {
    configurable: true,
    writable: true,
    value: undefined,
  });
  try {
    run();
  } finally {
    if (originalDescriptor !== undefined) {
      Object.defineProperty(globalThis, 'ResizeObserver', originalDescriptor);
    } else {
      Reflect.deleteProperty(globalThis, 'ResizeObserver');
    }
  }
}

afterEach(() => {
  cleanup();
});

describe('SwapIcon', () => {
  it('updates rendered icon when swapKey changes and handles live reduced-motion changes', async () => {
    const media = installFakeMatchMedia({
      '(prefers-reduced-motion: reduce)': false,
    });
    let unmount = (): void => {};
    try {
      const rendered = render(
        <SwapIcon swapKey="copy">
          <span>copy-icon</span>
        </SwapIcon>,
      );
      unmount = rendered.unmount;

      expect(screen.getByText('copy-icon')).toBeTruthy();
      expect(rendered.container.querySelector('[data-slot="swap-icon"]')).toBeTruthy();

      rendered.rerender(
        <SwapIcon swapKey="check">
          <span>check-icon</span>
        </SwapIcon>,
      );

      await waitFor(() => {
        expect(screen.getByText('check-icon')).toBeTruthy();
      });

      act(() => {
        media.setMatches('(prefers-reduced-motion: reduce)', true);
      });

      rendered.rerender(
        <SwapIcon swapKey="error">
          <span>error-icon</span>
        </SwapIcon>,
      );

      await waitFor(() => {
        expect(screen.getByText('error-icon')).toBeTruthy();
      });
    } finally {
      unmount();
      media.restore();
    }
  });
});

describe('TextSwap', () => {
  it('updates rendered text when children and swapKey change without ResizeObserver', async () => {
    let rerenderFn: ((ui: ReactElement) => void) | undefined;
    let containerRef: HTMLElement | undefined;

    withoutResizeObserver(() => {
      const rendered = render(<TextSwap swapKey="idle">Copy</TextSwap>);
      rerenderFn = rendered.rerender;
      containerRef = rendered.container;

      expect(containerRef.querySelector('[data-slot="text-swap"]')).toBeTruthy();
      expect(screen.getByText('Copy')).toBeTruthy();
    });

    rerenderFn?.(<TextSwap swapKey="copied">Copied</TextSwap>);

    await waitFor(() => {
      expect(screen.getByText('Copied')).toBeTruthy();
    });
  });
});

describe('RollingNumber', () => {
  it('renders rubric-numeric, tracks up/down direction, and applies custom format', async () => {
    const rendered = render(<RollingNumber value={10} format={(val) => `$${val}`} />);
    const slot = rendered.container.querySelector('[data-slot="rolling-number"]');

    expect(slot).toBeTruthy();
    expect(slot?.classList.contains('rubric-numeric')).toBe(true);
    expect(slot?.getAttribute('data-direction')).toBe('none');
    expect(screen.getByText('$10')).toBeTruthy();

    rendered.rerender(<RollingNumber value={25} format={(val) => `$${val}`} />);
    expect(slot?.getAttribute('data-direction')).toBe('up');
    await waitFor(() => {
      expect(screen.getByText('$25')).toBeTruthy();
    });

    rendered.rerender(<RollingNumber value={12} format={(val) => `$${val}`} />);
    expect(slot?.getAttribute('data-direction')).toBe('down');
    await waitFor(() => {
      expect(screen.getByText('$12')).toBeTruthy();
    });
  });

  it('renders Number.NaN without looping and keeps data-direction as none', () => {
    const rendered = render(<RollingNumber value={Number.NaN} />);
    const slot = rendered.container.querySelector('[data-slot="rolling-number"]');

    expect(slot).toBeTruthy();
    expect(slot?.getAttribute('data-direction')).toBe('none');
    expect(screen.getByText('NaN')).toBeTruthy();

    rendered.rerender(<RollingNumber value={10} />);
    expect(slot?.getAttribute('data-direction')).toBe('none');

    rendered.rerender(<RollingNumber value={Number.NaN} />);
    expect(slot?.getAttribute('data-direction')).toBe('none');
    expect(screen.getByText('NaN')).toBeTruthy();
  });

  it('animates exiting digits along the new transition direction via AnimatePresence custom', async () => {
    const rendered = render(<RollingNumber value={10} format={(val) => `$${val}`} />);
    const slot = rendered.container.querySelector('[data-slot="rolling-number"]');
    expect(slot?.getAttribute('data-direction')).toBe('none');

    rendered.rerender(<RollingNumber value={25} format={(val) => `$${val}`} />);
    expect(slot?.getAttribute('data-direction')).toBe('up');
    await waitFor(() => {
      const exiting = screen.queryByText('$10');
      expect(exiting).toBeTruthy();
      expect(exiting?.style.transform).toMatch(/translateY\(-/);
    });
    await waitFor(() => {
      expect(screen.getByText('$25')).toBeTruthy();
    });

    rendered.rerender(<RollingNumber value={12} format={(val) => `$${val}`} />);
    expect(slot?.getAttribute('data-direction')).toBe('down');
    await waitFor(() => {
      const exiting = screen.queryByText('$25');
      expect(exiting).toBeTruthy();
      expect(exiting?.style.transform).toMatch(/translateY\((?!-|0(?:[a-z%]*\)|$))/);
    });
    await waitFor(() => {
      expect(screen.getByText('$12')).toBeTruthy();
    });
  });
});

describe('AutoHeight', () => {
  it('renders children cleanly without throwing when ResizeObserver is undefined', () => {
    withoutResizeObserver(() => {
      const { container } = render(
        <AutoHeight>
          <div>panel content</div>
        </AutoHeight>,
      );

      expect(container.querySelector('[data-slot="auto-height"]')).toBeTruthy();
      expect(screen.getByText('panel content')).toBeTruthy();
    });
  });
});

describe('getStaggerDelay', () => {
  it('clamps index and multiplies by stepSeconds', () => {
    expect(getStaggerDelay(0)).toBe(0);
    expect(getStaggerDelay(2)).toBeCloseTo(0.048, 10);
    expect(getStaggerDelay(10)).toBeCloseTo(0.144, 10);
    expect(getStaggerDelay(-1)).toBe(0);
  });
});

describe('HoverGlide', () => {
  it('activates on normal item hover/highlight, skips disabled/destructive items, and clears on leave', async () => {
    const { container } = render(
      <HoverGlide>
        <div data-slot="demo-item">Normal item</div>
        <div data-slot="demo-item" data-disabled="">
          Disabled item
        </div>
        <div data-slot="demo-item" data-variant="destructive">
          Delete item
        </div>
      </HoverGlide>,
    );

    const glideContainer = container.querySelector('[data-hover-glide="true"]');
    const surface = container.querySelector('[data-slot="hover-glide-surface"]');
    const normalItem = screen.getByText('Normal item');
    const disabledItem = screen.getByText('Disabled item');
    const destructiveItem = screen.getByText('Delete item');

    expect(glideContainer).toBeTruthy();
    expect(surface).toBeTruthy();
    expect(surface?.getAttribute('data-active')).toBe('false');

    fireEvent.pointerOver(normalItem);
    expect(surface?.getAttribute('data-active')).toBe('true');

    fireEvent.pointerOver(disabledItem);
    expect(surface?.getAttribute('data-active')).toBe('false');

    fireEvent.pointerOver(normalItem);
    expect(surface?.getAttribute('data-active')).toBe('true');

    fireEvent.pointerOver(destructiveItem);
    expect(surface?.getAttribute('data-active')).toBe('false');

    fireEvent.pointerLeave(glideContainer as Element);
    expect(surface?.getAttribute('data-active')).toBe('false');

    act(() => {
      normalItem.setAttribute('data-highlighted', '');
    });
    await waitFor(() => {
      expect(surface?.getAttribute('data-active')).toBe('true');
    });

    act(() => {
      normalItem.removeAttribute('data-highlighted');
    });
    await waitFor(() => {
      expect(surface?.getAttribute('data-active')).toBe('false');
    });

    act(() => {
      disabledItem.setAttribute('data-highlighted', '');
    });
    await waitFor(() => {
      expect(surface?.getAttribute('data-active')).toBe('false');
    });

    act(() => {
      disabledItem.removeAttribute('data-highlighted');
      destructiveItem.setAttribute('data-highlighted', '');
    });
    await waitFor(() => {
      expect(surface?.getAttribute('data-active')).toBe('false');
    });

    act(() => {
      destructiveItem.removeAttribute('data-highlighted');
    });
    fireEvent.pointerOver(normalItem);
    expect(surface?.getAttribute('data-active')).toBe('true');

    fireEvent.pointerLeave(glideContainer as Element);
    expect(surface?.getAttribute('data-active')).toBe('false');
  });

  it('forwards an external ref while keeping internal hover tracking active', () => {
    const externalRef = createRef<HTMLDivElement>();
    const { container, unmount } = render(
      <HoverGlide ref={externalRef}>
        <div data-slot="demo-item">Forwarded item</div>
      </HoverGlide>,
    );

    const glideContainer = container.querySelector('[data-hover-glide="true"]');
    const surface = container.querySelector('[data-slot="hover-glide-surface"]');
    const item = screen.getByText('Forwarded item');

    expect(externalRef.current).toBe(glideContainer);
    expect(surface?.getAttribute('data-active')).toBe('false');

    fireEvent.pointerOver(item);
    expect(surface?.getAttribute('data-active')).toBe('true');

    unmount();
    expect(externalRef.current).toBeNull();
  });
});
