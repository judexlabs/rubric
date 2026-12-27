import { act, cleanup, render, renderHook, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import {
  OverlayOpenProvider,
  RUBRIC_MOTION,
  RubricMotionProvider,
  useControllableOpen,
  useOverlayOpen,
  useRubricTransition,
} from '@/lib/motion';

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

afterEach(() => {
  cleanup();
});

describe('RUBRIC_MOTION', () => {
  it('defines the exact spring and fade presets', () => {
    expect(RUBRIC_MOTION.snappy).toEqual({
      type: 'spring',
      visualDuration: 0.18,
      bounce: 0.06,
    });
    expect(RUBRIC_MOTION.tactile).toEqual({
      type: 'spring',
      visualDuration: 0.22,
      bounce: 0.16,
    });
    expect(RUBRIC_MOTION.sheet).toEqual({
      type: 'spring',
      visualDuration: 0.26,
      bounce: 0.04,
    });
    expect(RUBRIC_MOTION.fade).toEqual({
      duration: 0.14,
      ease: [0.16, 1, 0.3, 1],
    });
    expect(RUBRIC_MOTION.exit).toEqual({
      duration: 0.1,
      ease: [0.4, 0, 1, 1],
    });
    expect(RUBRIC_MOTION.glide).toEqual({
      type: 'spring',
      visualDuration: 0.2,
      bounce: 0,
    });
  });
});

describe('useControllableOpen', () => {
  it('toggles state and notifies onOpenChange in uncontrolled mode', () => {
    const changes: boolean[] = [];
    const { result } = renderHook(() =>
      useControllableOpen({
        defaultOpen: false,
        onOpenChange: (next) => {
          changes.push(next);
        },
      }),
    );

    expect(result.current[0]).toBe(false);

    act(() => {
      result.current[1](true);
    });
    expect(result.current[0]).toBe(true);

    act(() => {
      result.current[1](false);
    });
    expect(result.current[0]).toBe(false);
    expect(changes).toEqual([true, false]);
  });

  it('preserves external open value while invoking onOpenChange in controlled mode', () => {
    const changes: boolean[] = [];
    const { result, rerender } = renderHook(
      ({ open }: { readonly open: boolean }) =>
        useControllableOpen({
          open,
          onOpenChange: (next) => {
            changes.push(next);
          },
        }),
      { initialProps: { open: false } },
    );

    expect(result.current[0]).toBe(false);

    act(() => {
      result.current[1](true);
    });
    expect(result.current[0]).toBe(false);
    expect(changes).toEqual([true]);

    rerender({ open: true });
    expect(result.current[0]).toBe(true);
  });
});

describe('useRubricTransition', () => {
  it('returns { duration: 0.01 } when prefers-reduced-motion: reduce matches without a provider', () => {
    const media = installFakeMatchMedia({
      '(prefers-reduced-motion: reduce)': true,
    });
    let unmount = (): void => {};
    try {
      const rendered = renderHook(() => useRubricTransition(RUBRIC_MOTION.snappy));
      unmount = rendered.unmount;
      expect(rendered.result.current).toEqual({ duration: 0.01 });
    } finally {
      unmount();
      media.restore();
    }
  });

  it('returns the preset when reduced motion is disabled and reacts to live changes', () => {
    const media = installFakeMatchMedia({
      '(prefers-reduced-motion: reduce)': false,
    });
    let unmount = (): void => {};
    try {
      const rendered = renderHook(() => useRubricTransition(RUBRIC_MOTION.snappy));
      unmount = rendered.unmount;
      expect(rendered.result.current).toBe(RUBRIC_MOTION.snappy);

      act(() => {
        media.setMatches('(prefers-reduced-motion: reduce)', true);
      });
      expect(rendered.result.current).toEqual({ duration: 0.01 });
    } finally {
      unmount();
      media.restore();
    }
  });
});

describe('OverlayOpenProvider and useOverlayOpen', () => {
  it('exposes open state and setOpen to descendants', () => {
    const updates: boolean[] = [];
    const wrapper = ({ children }: { readonly children: ReactNode }) => (
      <OverlayOpenProvider
        open={true}
        setOpen={(next) => {
          updates.push(next);
        }}
      >
        {children}
      </OverlayOpenProvider>
    );

    const { result } = renderHook(() => useOverlayOpen(), { wrapper });
    expect(result.current.open).toBe(true);

    act(() => {
      result.current.setOpen(false);
    });
    expect(updates).toEqual([false]);
  });

  it('throws a clear error when called outside OverlayOpenProvider', () => {
    expect(() => renderHook(() => useOverlayOpen())).toThrow(/OverlayOpenProvider/);
  });
});

describe('RubricMotionProvider', () => {
  it('renders children cleanly', () => {
    render(
      <RubricMotionProvider>
        <span>motion child</span>
      </RubricMotionProvider>,
    );
    expect(screen.getByText('motion child')).toBeTruthy();
  });
});
