import path from 'node:path';
import { cloudflare } from '@cloudflare/vite-plugin';
import remandLintAll from '@judexlabs/remand-lint/oxlint/all' with { type: 'json' };
import tailwindcss from '@tailwindcss/vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import viteReact from '@vitejs/plugin-react';
import { defineConfig, type UserConfig } from 'vite-plus';
import { ALL_PRERENDER_ROUTES } from './app/src/config/routes.ts';

const sharedIgnorePatterns = [
  'dist/**',
  'app/dist/**',
  'app/public/r/**',
  '.tanstack/**',
  '.wrangler/**',
  '.superpowers/**',
  '.worktrees/**',
  'app/src/catalog/docs-highlighted.json',
  'app/src/catalog/highlighted/**',
  'app/src/routeTree.gen.ts',
];

const registryAliases = {
  '@/components/ui': path.resolve(import.meta.dirname, 'registry/default/ui'),
  '@/components/rubric/icons': path.resolve(import.meta.dirname, 'registry/default/icons'),
  '@/components/rubric': path.resolve(import.meta.dirname, 'registry/default/blocks'),
  '@/lib': path.resolve(import.meta.dirname, 'registry/default/lib'),
};

const siteAliases = {
  ...registryAliases,
  '~': path.resolve(import.meta.dirname, 'app/src'),
};

const isVitest = process.env['VITEST'] === 'true';

export default defineConfig({
  publicDir: 'app/public',
  plugins: isVitest
    ? [viteReact()]
    : [
        cloudflare({ viteEnvironment: { name: 'ssr' } }),
        tanstackStart({
          srcDirectory: 'app/src',
          prerender: {
            enabled: true,
            crawlLinks: false,
            failOnError: true,
            autoStaticPathsDiscovery: false,
          },
          pages: ALL_PRERENDER_ROUTES.map((routePath) =>
            routePath === '/404'
              ? { path: routePath, prerender: { outputPath: '/404.html' } }
              : { path: routePath },
          ),
        }),
        viteReact(),
        tailwindcss(),
      ],
  resolve: {
    tsconfigPaths: true,
    alias: siteAliases,
  },
  fmt: {
    singleQuote: true,
    semi: true,
    sortPackageJson: true,
    ignorePatterns: sharedIgnorePatterns,
  },
  lint: {
    extends: [remandLintAll as NonNullable<UserConfig['lint']>],
    jsPlugins: [{ name: 'vite-plus', specifier: 'vite-plus/oxlint-plugin' }],
    options: {
      typeAware: true,
      typeCheck: true,
    },
    rules: {
      'vite-plus/prefer-vite-plus-imports': 'error',
    },
    overrides: [
      {
        files: ['registry/default/ui/*.tsx'],
        rules: {
          'remand-lint/max-exports-per-module': 'off',
        },
      },
    ],
    ignorePatterns: sharedIgnorePatterns,
  },
  staged: {
    '*.{ts,tsx,js,jsx,mjs,json}': 'vp check --fix',
  },
  test: {
    passWithNoTests: true,
    projects: [
      {
        resolve: {
          alias: registryAliases,
        },
        test: {
          name: 'ui',
          root: import.meta.dirname,
          environment: 'jsdom',
          include: ['tests/ui/**/*.test.{ts,tsx}'],
        },
      },
      {
        resolve: {
          alias: registryAliases,
        },
        test: {
          name: 'blocks',
          root: import.meta.dirname,
          environment: 'jsdom',
          include: ['tests/blocks/**/*.test.{ts,tsx}'],
        },
      },
      {
        resolve: {
          alias: registryAliases,
        },
        test: {
          name: 'contracts',
          root: import.meta.dirname,
          environment: 'node',
          include: ['tests/**/*.contract.test.ts'],
        },
      },
      {
        resolve: {
          alias: siteAliases,
        },
        test: {
          name: 'site',
          root: import.meta.dirname,
          environment: 'jsdom',
          include: ['tests/site/**/*.test.{ts,tsx}'],
        },
      },
    ],
  },
});
