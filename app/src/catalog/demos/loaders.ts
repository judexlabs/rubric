/// <reference types="vite-plus/client" />
import { Fragment, Suspense, createElement, lazy, type ReactElement } from 'react';
import type { DemoEntry, DemoVariantRenderer } from './types';

type DemoModule = Readonly<Record<string, unknown>>;

const DEMO_LOADERS = import.meta.glob<DemoModule>(['./components/*.tsx', './blocks/*.tsx']);

function slugToExportName(slug: string): string {
  return `${slug.replace(/-/g, '_').toUpperCase()}_DEMO`;
}

function isDemoEntry(value: unknown): value is DemoEntry {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Partial<DemoEntry>;
  return typeof candidate.primary === 'function' && Array.isArray(candidate.examples);
}

const SLUG_TO_LOADER = new Map<string, () => Promise<DemoModule>>();
for (const [key, loader] of Object.entries(DEMO_LOADERS)) {
  const match = /^\.\/(?:components|blocks)\/([^/]+)\.tsx$/.exec(key);
  const slug = match?.[1];
  if (slug !== undefined) {
    SLUG_TO_LOADER.set(slug, loader);
  }
}

const DEMO_PROMISE_CACHE = new Map<string, Promise<DemoEntry | undefined>>();
const LAZY_ENTRY_CACHE = new Map<string, DemoEntry>();

function EmptyDemo(): ReactElement {
  return createElement(Fragment);
}

export const DEMO_SLUGS: readonly string[] = [...SLUG_TO_LOADER.keys()].toSorted();

export function loadDemoEntry(slug: string): Promise<DemoEntry | undefined> {
  const cached = DEMO_PROMISE_CACHE.get(slug);
  if (cached !== undefined) {
    return cached;
  }
  const loader = SLUG_TO_LOADER.get(slug);
  if (loader === undefined) {
    return Promise.resolve(undefined);
  }
  const promise = loader().then((mod) => {
    const defaultExport = mod.default;
    if (isDemoEntry(defaultExport)) {
      return defaultExport;
    }
    const namedExport = mod[slugToExportName(slug)];
    return isDemoEntry(namedExport) ? namedExport : undefined;
  });
  DEMO_PROMISE_CACHE.set(slug, promise);
  return promise;
}

function createLazySlotRenderer(slug: string, slotIndex: number): DemoVariantRenderer {
  const LazyInner = lazy(async () => {
    const entry = await loadDemoEntry(slug);
    const renderer = slotIndex === 0 ? entry?.primary : entry?.examples[slotIndex - 1];
    return { default: renderer ?? EmptyDemo };
  });
  return function LazyDemoSlot(): ReactElement {
    return createElement(Suspense, { fallback: null }, createElement(LazyInner));
  };
}

export function getLazyDemoEntry(slug: string, exampleCount: number): DemoEntry | undefined {
  if (!SLUG_TO_LOADER.has(slug)) {
    return undefined;
  }
  const cacheKey = `${slug}:${String(exampleCount)}`;
  const cached = LAZY_ENTRY_CACHE.get(cacheKey);
  if (cached !== undefined) {
    return cached;
  }
  const secondaryCount = Math.max(exampleCount - 1, 0);
  const entry: DemoEntry = {
    primary: createLazySlotRenderer(slug, 0),
    examples: Array.from({ length: secondaryCount }, (_, index) =>
      createLazySlotRenderer(slug, index + 1),
    ),
  };
  LAZY_ENTRY_CACHE.set(cacheKey, entry);
  return entry;
}
