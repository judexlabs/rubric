import { act, cleanup, render, renderHook, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import {
  ThemeProvider,
  readThemePreference,
  resolveIsDark,
  useTheme,
  writeThemePreference,
} from '@/lib/theme';

type MatchMediaListener = (event: MediaQueryListEvent) => void;

interface FakeStorage extends Pick<Storage, 'getItem' | 'setItem'> {
  readonly data: Map<string, string>;
}

function createFakeStorage(initial?: Readonly<Record<string, string>>): FakeStorage {
  const data = new Map<string, string>(initial ? Object.entries(initial) : []);
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
  };
}

interface FakeColorSchemeController {
  readonly listenerCount: () => number;
  readonly setDark: (isDark: boolean) => void;
  readonly restore: () => void;
}

function installFakeColorScheme(initialDark: boolean): FakeColorSchemeController {
  const originalDescriptor = Object.getOwnPropertyDescriptor(window, 'matchMedia');
  let matches = initialDark;
  const listeners = new Set<MatchMediaListener>();

  const fakeMatchMedia = (query: string): MediaQueryList => ({
    get matches() {
      return query === '(prefers-color-scheme: dark)' ? matches : false;
    },
    media: query,
    onchange: null,
    addEventListener: (_type: string, listener: EventListenerOrEventListenerObject) => {
      if (query === '(prefers-color-scheme: dark)' && typeof listener === 'function') {
        listeners.add(listener as MatchMediaListener);
      }
    },
    removeEventListener: (_type: string, listener: EventListenerOrEventListenerObject) => {
      if (query === '(prefers-color-scheme: dark)' && typeof listener === 'function') {
        listeners.delete(listener as MatchMediaListener);
      }
    },
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => true,
  });

  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: fakeMatchMedia,
  });

  return {
    listenerCount: () => listeners.size,
    setDark: (isDark: boolean) => {
      matches = isDark;
      const event = {
        matches: isDark,
        media: '(prefers-color-scheme: dark)',
      } as MediaQueryListEvent;
      for (const listener of listeners) {
        listener(event);
      }
    },
    restore: () => {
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
  document.documentElement.classList.remove('dark');
  document.documentElement.style.colorScheme = '';
});

describe('theme storage helpers', () => {
  it('reads valid preferences and falls back to system for missing or invalid values', () => {
    const emptyStorage = createFakeStorage();
    expect(readThemePreference(emptyStorage)).toBe('system');
    expect(readThemePreference(null)).toBe('system');

    const invalidStorage = createFakeStorage({ 'rubric-theme': 'midnight' });
    expect(readThemePreference(invalidStorage)).toBe('system');

    const darkStorage = createFakeStorage({ 'custom-key': 'dark' });
    expect(readThemePreference(darkStorage, 'custom-key')).toBe('dark');

    const throwingStorage: Pick<Storage, 'getItem'> = {
      getItem: () => {
        throw new Error('blocked');
      },
    };
    expect(readThemePreference(throwingStorage)).toBe('system');
  });

  it('writes preferences to storage and ignores unavailable or throwing storage', () => {
    const storage = createFakeStorage();
    writeThemePreference('light', storage);
    expect(storage.data.get('rubric-theme')).toBe('light');

    writeThemePreference('dark', storage, 'custom-key');
    expect(storage.data.get('custom-key')).toBe('dark');

    expect(() => writeThemePreference('dark', null)).not.toThrow();

    const throwingStorage: Pick<Storage, 'setItem'> = {
      setItem: () => {
        throw new Error('quota');
      },
    };
    expect(() => writeThemePreference('dark', throwingStorage)).not.toThrow();
  });

  it('resolves dark mode deterministically across all combinations', () => {
    expect(resolveIsDark('light', false)).toBe(false);
    expect(resolveIsDark('light', true)).toBe(false);
    expect(resolveIsDark('dark', false)).toBe(true);
    expect(resolveIsDark('dark', true)).toBe(true);
    expect(resolveIsDark('system', false)).toBe(false);
    expect(resolveIsDark('system', true)).toBe(true);
  });
});

describe('ThemeProvider and useTheme', () => {
  it('toggles .dark class and colorScheme across light, dark, and system', () => {
    const media = installFakeColorScheme(false);
    const storage = createFakeStorage();

    try {
      const wrapper = ({ children }: { readonly children: ReactNode }) => (
        <ThemeProvider storage={storage}>{children}</ThemeProvider>
      );

      const { result } = renderHook(() => useTheme(), { wrapper });
      expect(result.current.theme).toBe('system');
      expect(result.current.resolvedTheme).toBe('light');
      expect(document.documentElement.classList.contains('dark')).toBe(false);
      expect(document.documentElement.style.colorScheme).toBe('light');
      expect(media.listenerCount()).toBe(1);

      act(() => {
        media.setDark(true);
      });
      expect(result.current.resolvedTheme).toBe('dark');
      expect(document.documentElement.classList.contains('dark')).toBe(true);
      expect(document.documentElement.style.colorScheme).toBe('dark');

      act(() => {
        result.current.setTheme('light');
      });
      expect(result.current.theme).toBe('light');
      expect(result.current.resolvedTheme).toBe('light');
      expect(storage.data.get('rubric-theme')).toBe('light');
      expect(document.documentElement.classList.contains('dark')).toBe(false);
      expect(document.documentElement.style.colorScheme).toBe('light');
      expect(media.listenerCount()).toBe(0);

      act(() => {
        result.current.setTheme('dark');
      });
      expect(result.current.theme).toBe('dark');
      expect(result.current.resolvedTheme).toBe('dark');
      expect(storage.data.get('rubric-theme')).toBe('dark');
      expect(document.documentElement.classList.contains('dark')).toBe(true);
      expect(document.documentElement.style.colorScheme).toBe('dark');
      expect(media.listenerCount()).toBe(0);
    } finally {
      media.restore();
    }
  });

  it('honors initialTheme and custom storageKey', () => {
    const storage = createFakeStorage({ 'app-theme': 'light' });
    const wrapper = ({ children }: { readonly children: ReactNode }) => (
      <ThemeProvider initialTheme="dark" storageKey="app-theme" storage={storage}>
        {children}
      </ThemeProvider>
    );

    const { result } = renderHook(() => useTheme(), { wrapper });
    expect(result.current.theme).toBe('dark');
    expect(result.current.resolvedTheme).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.style.colorScheme).toBe('dark');

    act(() => {
      result.current.setTheme('light');
    });
    expect(storage.data.get('app-theme')).toBe('light');
  });

  it('renders system on initial pass before hydrating stored dark preference', () => {
    const storage = createFakeStorage({ 'rubric-theme': 'dark' });

    function ThemeSnapshot() {
      const { theme, resolvedTheme } = useTheme();
      return <span>{`${theme}:${resolvedTheme}`}</span>;
    }

    const ssrHtml = renderToString(
      <ThemeProvider storage={storage}>
        <ThemeSnapshot />
      </ThemeProvider>,
    );
    expect(ssrHtml).toBe('<span>system:light</span>');

    const wrapper = ({ children }: { readonly children: ReactNode }) => (
      <ThemeProvider storage={storage}>{children}</ThemeProvider>
    );
    const { result } = renderHook(() => useTheme(), { wrapper });
    expect(result.current.theme).toBe('dark');
    expect(result.current.resolvedTheme).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.style.colorScheme).toBe('dark');
  });

  it('reconciles stale .dark class and colorScheme for same-polarity stored light preference', () => {
    const media = installFakeColorScheme(false);
    const storage = createFakeStorage({ 'rubric-theme': 'light' });
    document.documentElement.classList.add('dark');
    let unmount = (): void => {};

    try {
      const wrapper = ({ children }: { readonly children: ReactNode }) => (
        <ThemeProvider storage={storage}>{children}</ThemeProvider>
      );
      const rendered = renderHook(() => useTheme(), { wrapper });
      unmount = rendered.unmount;

      expect(rendered.result.current.theme).toBe('light');
      expect(rendered.result.current.resolvedTheme).toBe('light');
      expect(document.documentElement.classList.contains('dark')).toBe(false);
      expect(document.documentElement.style.colorScheme).toBe('light');
    } finally {
      unmount();
      media.restore();
    }
  });

  it('updates theme, classList, and colorScheme when storageKey changes post-mount', () => {
    const storage = createFakeStorage({
      'key-a': 'light',
      'key-b': 'dark',
    });

    function ThemeSnapshot() {
      const { theme, resolvedTheme } = useTheme();
      return <span data-testid="snapshot">{`${theme}:${resolvedTheme}`}</span>;
    }

    const { rerender } = render(
      <ThemeProvider storage={storage} storageKey="key-a">
        <ThemeSnapshot />
      </ThemeProvider>,
    );

    expect(screen.getByTestId('snapshot').textContent).toBe('light:light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(document.documentElement.style.colorScheme).toBe('light');

    rerender(
      <ThemeProvider storage={storage} storageKey="key-b">
        <ThemeSnapshot />
      </ThemeProvider>,
    );

    expect(screen.getByTestId('snapshot').textContent).toBe('dark:dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.style.colorScheme).toBe('dark');
  });

  it('throws a clear error when useTheme is called outside ThemeProvider', () => {
    expect(() => renderHook(() => useTheme())).toThrow(/ThemeProvider/);
  });
});
