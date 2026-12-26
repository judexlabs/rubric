'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react';

const PRESET_STORAGE_KEY = 'rubric-preset';
const DENSITY_STORAGE_KEY = 'rubric-density';

export type PresetMode = 'neutral' | 'paper';
export type DensityMode = 'default' | 'compact';

interface SiteStateContextValue {
  readonly preset: PresetMode;
  readonly setPreset: (next: PresetMode) => void;
  readonly togglePreset: () => void;
  readonly density: DensityMode;
  readonly setDensity: (next: DensityMode) => void;
  readonly toggleDensity: () => void;
  readonly searchOpen: boolean;
  readonly setSearchOpen: (open: boolean) => void;
  readonly mobileNavOpen: boolean;
  readonly setMobileNavOpen: (open: boolean) => void;
  readonly docsNavRegistered: boolean;
  readonly registerDocsNav: () => () => void;
}

const SiteStateContext = createContext<SiteStateContextValue | null>(null);

function readStoredValue(key: string): string | null {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStoredValue(key: string, value: string): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function SiteStateProvider({ children }: { readonly children: ReactNode }): ReactElement {
  const [preset, setPresetState] = useState<PresetMode>('neutral');
  const [density, setDensityState] = useState<DensityMode>('default');
  const [hasHydrated, setHasHydrated] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [docsNavCount, setDocsNavCount] = useState(0);

  useEffect(() => {
    const storedPreset = readStoredValue(PRESET_STORAGE_KEY);
    if (storedPreset === 'paper' || storedPreset === 'neutral') {
      setPresetState(storedPreset);
    }
    const storedDensity = readStoredValue(DENSITY_STORAGE_KEY);
    if (storedDensity === 'compact' || storedDensity === 'default') {
      setDensityState(storedDensity);
    }
    setHasHydrated(true);
  }, []);

  useEffect(() => {
    if (!hasHydrated || typeof document === 'undefined') {
      return;
    }
    const root = document.documentElement;
    if (preset === 'paper') {
      root.setAttribute('data-preset', 'paper');
    } else {
      root.removeAttribute('data-preset');
    }
  }, [hasHydrated, preset]);

  useEffect(() => {
    if (!hasHydrated || typeof document === 'undefined') {
      return;
    }
    const root = document.documentElement;
    if (density === 'compact') {
      root.setAttribute('data-density', 'compact');
    } else {
      root.removeAttribute('data-density');
    }
  }, [density, hasHydrated]);

  const setPreset = useCallback((next: PresetMode): void => {
    setPresetState(next);
    writeStoredValue(PRESET_STORAGE_KEY, next);
  }, []);

  const togglePreset = useCallback((): void => {
    setPresetState((prev) => {
      const next: PresetMode = prev === 'paper' ? 'neutral' : 'paper';
      writeStoredValue(PRESET_STORAGE_KEY, next);
      return next;
    });
  }, []);

  const setDensity = useCallback((next: DensityMode): void => {
    setDensityState(next);
    writeStoredValue(DENSITY_STORAGE_KEY, next);
  }, []);

  const toggleDensity = useCallback((): void => {
    setDensityState((prev) => {
      const next: DensityMode = prev === 'compact' ? 'default' : 'compact';
      writeStoredValue(DENSITY_STORAGE_KEY, next);
      return next;
    });
  }, []);

  const registerDocsNav = useCallback((): (() => void) => {
    setDocsNavCount((count) => count + 1);
    return () => {
      setDocsNavCount((count) => Math.max(0, count - 1));
    };
  }, []);

  const value = useMemo<SiteStateContextValue>(
    () => ({
      preset,
      setPreset,
      togglePreset,
      density,
      setDensity,
      toggleDensity,
      searchOpen,
      setSearchOpen,
      mobileNavOpen,
      setMobileNavOpen,
      docsNavRegistered: docsNavCount > 0,
      registerDocsNav,
    }),
    [
      density,
      docsNavCount,
      mobileNavOpen,
      preset,
      registerDocsNav,
      searchOpen,
      setDensity,
      setPreset,
      toggleDensity,
      togglePreset,
    ],
  );

  return <SiteStateContext.Provider value={value}>{children}</SiteStateContext.Provider>;
}

export function useSiteState(): SiteStateContextValue {
  const context = useContext(SiteStateContext);
  if (context === null) {
    throw new Error('useSiteState must be used within a SiteStateProvider.');
  }
  return context;
}

export function useDocsMobileNavRegistration(): void {
  const { registerDocsNav } = useSiteState();

  useEffect(() => registerDocsNav(), [registerDocsNav]);
}
