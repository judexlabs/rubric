import type { AccessibilitySpec, ExampleSpec, ExportApiSpec } from './schema.ts';

export type ComponentGroupId =
  | 'actions-feedback'
  | 'form-controls'
  | 'layout-data'
  | 'navigation-disclosure'
  | 'overlays'
  | 'ai-conversation';

export type BlockSceneId = 'documentation' | 'application';

export type PreviewMode = 'container' | 'iframe' | 'iframe-always';

export interface CatalogGroupSpec {
  readonly id: string;
  readonly label: string;
  readonly description: string;
}

export interface CatalogItemMeta {
  readonly slug: string;
  readonly title: string;
  readonly kind: 'component' | 'block';
  readonly group: ComponentGroupId | BlockSceneId;
  readonly scope?: 'kit' | 'module';
  readonly summary: string;
  readonly previewMode: PreviewMode;
  readonly bundledModules?: readonly string[];
  readonly examples: readonly ExampleSpec[];
  readonly apis: readonly ExportApiSpec[];
  readonly accessibility: AccessibilitySpec;
}

export type EnrichedCatalogItem = CatalogItemMeta & {
  readonly registryType: string;
  readonly installUrl: string;
  readonly dependencies: readonly string[];
  readonly registryDependencies: readonly string[];
  readonly files: readonly string[];
  readonly manualFiles: readonly { readonly path: string; readonly target: string }[];
};
