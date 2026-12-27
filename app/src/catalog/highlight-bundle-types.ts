import type { RubricHighlightResult } from '@/lib/code-tokens/types';

export interface ManualFileHighlight {
  readonly path: string;
  readonly target: string;
  readonly tokens: RubricHighlightResult;
}

export interface ManualInstallHighlights {
  readonly dependencies?: {
    readonly pnpm: RubricHighlightResult;
    readonly npm: RubricHighlightResult;
    readonly bun: RubricHighlightResult;
  };
  readonly files: readonly ManualFileHighlight[];
}

export interface CatalogHighlightBundle {
  readonly examples: Readonly<Record<string, RubricHighlightResult>>;
  readonly install: {
    readonly pnpm: RubricHighlightResult;
    readonly npm: RubricHighlightResult;
    readonly bun: RubricHighlightResult;
  };
  readonly manual?: ManualInstallHighlights;
}
