import fs from 'node:fs';
import path from 'node:path';
import remandLintAll from '@judexlabs/remand-lint/oxlint/all' with { type: 'json' };
import tailwindcss from '@tailwindcss/vite';
import viteReact from '@vitejs/plugin-react';
import { defineConfig, type UserConfig } from 'vite-plus';

const sharedIgnorePatterns = [
  'dist/**',
  'app/dist/**',
  'app/public/r/**',
  '.wrangler/**',
  '.superpowers/**',
];

const registryAliases = {
  '@/components/ui': path.resolve(import.meta.dirname, 'registry/default/ui'),
  '@/components/rubric': path.resolve(import.meta.dirname, 'registry/default/blocks'),
  '@/lib': path.resolve(import.meta.dirname, 'registry/default/lib'),
};

const isVitest = process.env['VITEST'] === 'true';

export default defineConfig({
  root: isVitest ? import.meta.dirname : 'app',
  publicDir: 'public',
  plugins: isVitest
    ? [viteReact()]
    : [
        viteReact(),
        tailwindcss(),
        {
          name: 'copy-llms-txt',
          apply: 'build',
          generateBundle(): void {
            const source = fs.readFileSync(path.resolve(import.meta.dirname, 'llms.txt'), 'utf8');
            this.emitFile({ type: 'asset', fileName: 'llms.txt', source });
          },
        },
      ],
  resolve: {
    alias: registryAliases,
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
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
    ],
  },
});
