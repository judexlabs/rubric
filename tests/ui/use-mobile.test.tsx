import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { DEFAULT_MOBILE_BREAKPOINT, useIsMobile } from '@/lib/use-mobile';

interface FakeMediaQuery {
  readonly matches: boolean;
  readonly media: string;
  readonly setMatches: (next: boolean) => void;
}

function installFakeMatchMedia(initialMatches: boolean): FakeMediaQuery {
  let matches = initialMatches;
  const listeners = new Set<(event: MediaQueryListEvent) => void>();

  const original = window.matchMedia;
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: (media: string): MediaQueryList =>
      ({
        get matches() {
          return matches;
        },
        media,
        onchange: null,
        addEventListener: (_type: string, listener: EventListenerOrEventListenerObject) => {
          if (typeof listener === 'function') {
            listeners.add(listener as (event: MediaQueryListEvent) => void);
          }
        },
        removeEventListener: (_type: string, listener: EventListenerOrEventListenerObject) => {
          if (typeof listener === 'function') {
            listeners.delete(listener as (event: MediaQueryListEvent) => void);
          }
        },
        addListener: () => {},
        removeListener: () => {},
        dispatchEvent: () => true,
      }) as MediaQueryList,
  });

  afterEach(() => {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: original,
    });
  });

  return {
    get matches() {
      return matches;
    },
    media: `(max-width: ${DEFAULT_MOBILE_BREAKPOINT - 1}px)`,
    setMatches: (next: boolean) => {
      matches = next;
      const event = { matches: next } as MediaQueryListEvent;
      for (const listener of listeners) {
        listener(event);
      }
    },
  };
}

afterEach(() => {
  cleanup();
});

describe('useIsMobile', () => {
  it('returns false when viewport exceeds breakpoint and reacts to media changes', () => {
    const fake = installFakeMatchMedia(false);
    const { result } = renderHook(() => useIsMobile());
    expect(result.current).toBe(false);

    act(() => {
      fake.setMatches(true);
    });
    expect(result.current).toBe(true);

    act(() => {
      fake.setMatches(false);
    });
    expect(result.current).toBe(false);
  });

  it('supports custom breakpoints cleanly', () => {
    installFakeMatchMedia(true);
    const { result } = renderHook(() => useIsMobile(1024));
    expect(result.current).toBe(true);
  });
});
