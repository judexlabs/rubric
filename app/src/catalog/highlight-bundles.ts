/// <reference types="vite-plus/client" />
import type { CatalogHighlightBundle } from '~/catalog/highlight-bundle-types';

const HIGHLIGHT_BUNDLE_LOADERS = import.meta.glob<CatalogHighlightBundle>('./highlighted/*.json', {
  import: 'default',
});

export function loadHighlightBundle(slug: string): Promise<CatalogHighlightBundle | undefined> {
  const key = `./highlighted/${slug}.json`;
  if (!Object.hasOwn(HIGHLIGHT_BUNDLE_LOADERS, key)) {
    return Promise.resolve(undefined);
  }
  const loader = HIGHLIGHT_BUNDLE_LOADERS[key];
  if (loader === undefined) {
    return Promise.resolve(undefined);
  }
  return loader();
}
