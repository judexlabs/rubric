import type { ReactElement } from 'react';

export type DemoVariantRenderer = () => ReactElement;

export interface DemoEntry {
  readonly primary: DemoVariantRenderer;
  readonly examples: readonly DemoVariantRenderer[];
}
