export interface FixtureSpec {
  readonly name: string;
  readonly rsc: boolean;
  readonly uiAlias: string;
  readonly libAlias: string;
  readonly utilsAlias: string;
  readonly tsPaths: Readonly<Record<string, readonly string[]>>;
  readonly viteAliases: readonly { readonly find: string; readonly target: string }[];
  readonly expectedPaths: readonly string[];
  readonly precreateUtilsPath?: string;
  readonly expectedImportSnippets: readonly { readonly file: string; readonly snippet: string }[];
  readonly forbiddenImportPrefixes?: readonly string[];
}

export const SMOKE_FIXTURES: readonly FixtureSpec[] = [
  {
    name: 'fixture-a-default',
    rsc: false,
    uiAlias: '@/components/ui',
    libAlias: '@/lib',
    utilsAlias: '@/lib/utils',
    tsPaths: { '@/*': ['./src/*'] },
    viteAliases: [{ find: '@', target: 'src' }],
    expectedPaths: [
      'src/components/ui/button.tsx',
      'src/components/ui/chart.tsx',
      'src/components/ui/composer.tsx',
      'src/components/ui/number-field.tsx',
      'src/components/ui/questionnaire.tsx',
      'src/lib/utils.ts',
      'src/lib/motion-primitives/hover-glide.tsx',
      'src/lib/icon-motion.ts',
      'src/lib/use-mobile.ts',
      'src/lib/code-tokens/types.ts',
      'src/lib/code-tokens/language.ts',
      'src/lib/code-tokens/result.ts',
      'src/lib/code-tokens/render.tsx',
      'src/lib/highlight/highlighter.ts',
      'src/lib/rehype-code.ts',
      'src/components/rubric/docs/docs-layout.tsx',
      'src/components/rubric/docs/live-code-block.tsx',
      'src/components/rubric/sidebar/sidebar-shell.tsx',
      'src/components/rubric/data-table/data-table.tsx',
      'src/components/rubric/icons/bell.tsx',
      'src/components/rubric/icons/trash.tsx',
      'src/components/rubric/icons/loader-circle.tsx',
    ],
    expectedImportSnippets: [
      { file: 'src/components/ui/button.tsx', snippet: "from '@/lib/utils'" },
      {
        file: 'src/components/rubric/docs/docs-layout.tsx',
        snippet: "from '@/components/ui/button'",
      },
    ],
  },
  {
    name: 'fixture-b-custom-aliases',
    rsc: true,
    uiAlias: '@/ui',
    libAlias: '@/shared',
    utilsAlias: '@/shared/cn',
    // WHY: shadcn@4.24.1 requires a @/* catch-all in TS 7 paths (no baseUrl) to avoid writing literal ./@/ dirs.
    tsPaths: {
      '@/ui/*': ['./src/ui/*'],
      '@/shared/cn': ['./src/shared/cn.ts'],
      '@/shared/*': ['./src/shared/*'],
      '@/components/*': ['./src/components/*'],
      '@/*': ['./src/*'],
    },
    viteAliases: [
      { find: '@/ui', target: 'src/ui' },
      { find: '@/shared/cn', target: 'src/shared/cn.ts' },
      { find: '@/shared', target: 'src/shared' },
      { find: '@/components', target: 'src/components' },
    ],
    expectedPaths: [
      'src/ui/button.tsx',
      'src/ui/chart.tsx',
      'src/ui/composer.tsx',
      'src/ui/number-field.tsx',
      'src/ui/questionnaire.tsx',
      // WHY: Verified shadcn@4.24.1 placement: registry:lib utils.ts lands at <aliases.lib>/utils.ts even when aliases.utils is @/shared/cn.
      'src/shared/utils.ts',
      'src/shared/motion.ts',
      'src/shared/motion-primitives/hover-glide.tsx',
      'src/shared/icon-motion.ts',
      'src/shared/theme.ts',
      'src/shared/use-mobile.ts',
      'src/shared/code-tokens/types.ts',
      'src/shared/code-tokens/language.ts',
      'src/shared/code-tokens/result.ts',
      'src/shared/code-tokens/render.tsx',
      'src/shared/highlight/highlighter.ts',
      'src/shared/rehype-code.ts',
      'src/components/rubric/docs/docs-layout.tsx',
      'src/components/rubric/docs/live-code-block.tsx',
      'src/components/rubric/sidebar/sidebar-shell.tsx',
      'src/components/rubric/data-table/data-table.tsx',
      'src/components/rubric/icons/bell.tsx',
      'src/components/rubric/icons/trash.tsx',
      'src/components/rubric/icons/loader-circle.tsx',
    ],
    // WHY: shadcn@4.24.1 places registry:lib utils.ts under aliases.lib while rewriting imports to aliases.utils.
    precreateUtilsPath: 'src/shared/cn.ts',
    expectedImportSnippets: [
      { file: 'src/ui/button.tsx', snippet: "from '@/shared/cn'" },
      {
        file: 'src/ui/dropdown-menu.tsx',
        snippet: "from '@/shared/motion-primitives/hover-glide'",
      },
      { file: 'src/shared/code-tokens/result.ts', snippet: "from '@/shared/code-tokens/language'" },
      { file: 'src/shared/rehype-code.ts', snippet: "from '@/shared/highlight/highlighter'" },
      { file: 'src/components/rubric/docs/docs-layout.tsx', snippet: "from '@/ui/button'" },
      {
        file: 'src/components/rubric/docs/docs-search-dialog.tsx',
        snippet: "from '@/shared/motion'",
      },
      {
        file: 'src/components/rubric/docs/live-code-block.tsx',
        snippet: "from '@/shared/highlight/use-highlighted-code'",
      },
      {
        file: 'src/components/rubric/sidebar/sidebar-context.tsx',
        snippet: "from '@/shared/use-mobile'",
      },
      {
        file: 'src/components/rubric/sidebar/sidebar-shell.tsx',
        snippet: "from '@/ui/sheet'",
      },
      {
        file: 'src/components/rubric/data-table/data-table.tsx',
        snippet: "from '@/ui/table'",
      },
      {
        file: 'src/components/rubric/icons/bell.tsx',
        snippet: "from '@/shared/icon-motion'",
      },
      {
        file: 'src/components/rubric/icons/bell.tsx',
        snippet: "from '@/shared/cn'",
      },
      {
        file: 'src/shared/icon-motion.ts',
        snippet: "from '@/shared/motion'",
      },
    ],
    forbiddenImportPrefixes: ['@/lib/', '@/components/ui/'],
  },
];
