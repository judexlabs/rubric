import { describe, expect, it } from 'vite-plus/test';
import { validateRegistryFiles, type RegistryCheckInput } from '../scripts/check-registry.ts';

function createValidInput(): RegistryCheckInput {
  const utilsSource = `import { clsx, type ClassValue } from 'clsx';\nexport function cn(...inputs: ClassValue[]): string { return clsx(inputs); }\n`;
  const buttonSource = `import { Button as BaseButton } from '@base-ui/react/button';\nimport { cn } from '@/lib/utils';\nexport function Button() { return BaseButton({ className: cn('px-2') }); }\n`;
  const copySource = `import { motion } from 'motion/react';\nimport { Button } from '@/components/ui/button';\nexport function CopyButton() { return motion && Button; }\n`;
  const codeBlockSource = `import { CopyButton } from '@/components/rubric/docs/copy-button';\nimport { cn } from '@/lib/utils';\nexport function CodeBlock() { return cn && CopyButton; }\n`;

  return {
    manifest: {
      name: 'rubric',
      items: [
        {
          name: 'style',
          type: 'registry:style',
          extends: 'none',
        },
        {
          name: 'utils',
          type: 'registry:lib',
          dependencies: ['clsx'],
          files: [{ path: 'registry/default/lib/utils.ts', type: 'registry:lib' }],
        },
        {
          name: 'button',
          type: 'registry:ui',
          dependencies: ['@base-ui/react'],
          registryDependencies: ['@rubric/utils'],
          files: [{ path: 'registry/default/ui/button.tsx', type: 'registry:ui' }],
        },
        {
          name: 'copy-button',
          type: 'registry:block',
          dependencies: ['motion'],
          registryDependencies: ['@rubric/button'],
          files: [
            {
              path: 'registry/default/blocks/docs/copy-button.tsx',
              type: 'registry:component',
              target: 'components/rubric/docs/copy-button.tsx',
            },
          ],
        },
        {
          name: 'code-block',
          type: 'registry:block',
          dependencies: [],
          registryDependencies: ['@rubric/utils', '@rubric/copy-button'],
          files: [
            {
              path: 'registry/default/blocks/docs/code-block.tsx',
              type: 'registry:component',
              target: 'components/rubric/docs/code-block.tsx',
            },
          ],
        },
        {
          name: 'docs',
          type: 'registry:block',
          dependencies: ['motion'],
          registryDependencies: ['@rubric/utils', '@rubric/button'],
          files: [
            {
              path: 'registry/default/blocks/docs/copy-button.tsx',
              type: 'registry:component',
              target: 'components/rubric/docs/copy-button.tsx',
            },
            {
              path: 'registry/default/blocks/docs/code-block.tsx',
              type: 'registry:component',
              target: 'components/rubric/docs/code-block.tsx',
            },
          ],
        },
      ],
    },
    sourceFiles: {
      'registry/default/lib/utils.ts': utilsSource,
      'registry/default/ui/button.tsx': buttonSource,
      'registry/default/blocks/docs/copy-button.tsx': copySource,
      'registry/default/blocks/docs/code-block.tsx': codeBlockSource,
    },
    compiledItems: {
      style: { name: 'style', extends: 'none', files: [] },
      utils: {
        name: 'utils',
        dependencies: ['clsx'],
        files: [{ path: 'registry/default/lib/utils.ts', content: utilsSource }],
      },
      button: {
        name: 'button',
        dependencies: ['@base-ui/react'],
        registryDependencies: ['@rubric/utils'],
        files: [{ path: 'registry/default/ui/button.tsx', content: buttonSource }],
      },
      'copy-button': {
        name: 'copy-button',
        dependencies: ['motion'],
        registryDependencies: ['@rubric/button'],
        files: [{ path: 'registry/default/blocks/docs/copy-button.tsx', content: copySource }],
      },
      'code-block': {
        name: 'code-block',
        dependencies: [],
        registryDependencies: ['@rubric/utils', '@rubric/copy-button'],
        files: [{ path: 'registry/default/blocks/docs/code-block.tsx', content: codeBlockSource }],
      },
      docs: {
        name: 'docs',
        dependencies: ['motion'],
        registryDependencies: ['@rubric/utils', '@rubric/button'],
        files: [
          { path: 'registry/default/blocks/docs/copy-button.tsx', content: copySource },
          { path: 'registry/default/blocks/docs/code-block.tsx', content: codeBlockSource },
        ],
      },
    },
  };
}

describe('validateRegistryFiles', () => {
  it('returns zero violations on a valid sample with subpath packages and bundled block siblings', () => {
    const violations = validateRegistryFiles(createValidInput());
    expect(violations).toEqual([]);
  });

  it('flags relative cross-module imports', () => {
    const input = createValidInput();
    const violations = validateRegistryFiles({
      ...input,
      sourceFiles: {
        ...input.sourceFiles,
        'registry/default/blocks/docs/code-block.tsx': `import { Button } from './button';\nexport const x = Button;\n`,
      },
    });
    expect(
      violations.some((v) => v.rule === 'no-relative-import' && v.message.includes('./button')),
    ).toBe(true);
  });

  it('flags unprefixed registryDependencies entries', () => {
    const input = createValidInput();
    const items = input.manifest.items.map((item) =>
      item.name === 'copy-button' ? { ...item, registryDependencies: ['button'] } : item,
    );
    const violations = validateRegistryFiles({
      ...input,
      manifest: { ...input.manifest, items },
    });
    expect(
      violations.some(
        (v) => v.rule === 'prefixed-registry-dependency' && v.message.includes('button'),
      ),
    ).toBe(true);
  });

  it('flags forbidden classes, APIs, packages, and local path leaks', () => {
    const forbiddenCases = [
      { token: 'transition-all', match: 'transition-all' },
      { token: 'animate-in', match: 'animate-in' },
      { token: 'animate-out', match: 'animate-out' },
      { token: 'shadcn/tailwind.css', match: 'shadcn/tailwind.css' },
      { token: 'tw-animate-css', match: 'tw-animate-css' },
      { token: 'dangerouslySetInnerHTML', match: 'dangerouslySetInnerHTML' },
      { token: 'bg-white', match: 'bg-white' },
      { token: 'bg-zinc-900', match: 'bg-zinc-900' },
      { token: 'bg-emerald-500', match: 'emerald-500' },
      { token: 'text-amber-600', match: 'amber-600' },
      { token: '/Users/example/project', match: '/Users/' },
      { token: 'file:../sibling', match: 'file:../' },
    ];

    for (const { token, match } of forbiddenCases) {
      const input = createValidInput();
      const source = `import { clsx } from 'clsx';\nexport const sample = '${token}';\nexport { clsx };\n`;
      const violations = validateRegistryFiles({
        ...input,
        sourceFiles: {
          ...input.sourceFiles,
          'registry/default/lib/utils.ts': source,
        },
        compiledItems: {
          ...input.compiledItems,
          utils: {
            name: 'utils',
            files: [{ path: 'registry/default/lib/utils.ts', content: source }],
          },
        },
      });
      expect(violations.some((v) => v.rule === 'banned-pattern' && v.message.includes(match))).toBe(
        true,
      );
    }
  });

  it('flags missing npm packages in dependencies including subpath specifiers and re-exports', () => {
    const input = createValidInput();
    const badButton = `import { Dialog } from '@base-ui/react/dialog';\nexport { clsx } from 'clsx';\nexport async function load() { return import('motion/react'); }\nexport { Dialog };\n`;
    const items = input.manifest.items.map((item) =>
      item.name === 'button' ? { ...item, dependencies: [] } : item,
    );
    const violations = validateRegistryFiles({
      ...input,
      manifest: { ...input.manifest, items },
      sourceFiles: {
        ...input.sourceFiles,
        'registry/default/ui/button.tsx': badButton,
      },
      compiledItems: {
        ...input.compiledItems,
        button: {
          name: 'button',
          files: [{ path: 'registry/default/ui/button.tsx', content: badButton }],
        },
      },
    });
    expect(
      violations.some(
        (v) => v.rule === 'missing-dependency' && v.message.includes('@base-ui/react'),
      ),
    ).toBe(true);
    expect(
      violations.some((v) => v.rule === 'missing-dependency' && v.message.includes('clsx')),
    ).toBe(true);
    expect(
      violations.some((v) => v.rule === 'missing-dependency' && v.message.includes('motion')),
    ).toBe(true);
  });

  it('enforces self-contained block imports via bundled files or @rubric/<dep>', () => {
    const input = createValidInput();
    const items = input.manifest.items.map((item) =>
      item.name === 'code-block' ? { ...item, registryDependencies: ['@rubric/utils'] } : item,
    );
    const violations = validateRegistryFiles({
      ...input,
      manifest: { ...input.manifest, items },
    });
    expect(
      violations.some(
        (v) =>
          v.item === 'code-block' &&
          v.rule === 'missing-registry-dependency' &&
          v.message.includes('@rubric/copy-button'),
      ),
    ).toBe(true);
    expect(violations.some((v) => v.item === 'docs')).toBe(false);
  });

  it('flags mismatched compiled content in app/public/r/*.json', () => {
    const input = createValidInput();
    const violations = validateRegistryFiles({
      ...input,
      compiledItems: {
        ...input.compiledItems,
        utils: {
          name: 'utils',
          files: [
            { path: 'registry/default/lib/utils.ts', content: 'export const drifted = true;\n' },
          ],
        },
      },
    });
    expect(
      violations.some((v) => v.item === 'utils' && v.rule === 'compiled-content-mismatch'),
    ).toBe(true);
  });

  it('flags banned patterns inside inline css/cssVars and compiled metadata mismatches', () => {
    const input = createValidInput();
    const styleWithBadCss = {
      name: 'style',
      type: 'registry:style',
      extends: 'none',
      css: { '@import "tw-animate-css"': {}, '.bad': { '@apply transition-all': {} } },
      cssVars: { light: { path: '/Users/example/local' } },
    };
    const items = input.manifest.items.map((item) =>
      item.name === 'style' ? styleWithBadCss : item,
    );
    const violations = validateRegistryFiles({
      ...input,
      manifest: { ...input.manifest, items },
      compiledItems: {
        ...input.compiledItems,
        style: {
          name: 'style',
          extends: 'shadcn',
          css: { '.drifted': {} },
          files: [],
        },
        utils: {
          name: 'utils',
          dependencies: ['tailwind-merge'],
          files: input.compiledItems?.['utils']?.files ?? [],
        },
      },
    });
    expect(
      violations.some(
        (v) =>
          v.item === 'style' && v.rule === 'banned-pattern' && v.message.includes('tw-animate-css'),
      ),
    ).toBe(true);
    expect(
      violations.some(
        (v) =>
          v.item === 'style' && v.rule === 'banned-pattern' && v.message.includes('transition-all'),
      ),
    ).toBe(true);
    expect(
      violations.some(
        (v) => v.item === 'style' && v.rule === 'banned-pattern' && v.message.includes('/Users/'),
      ),
    ).toBe(true);
    expect(
      violations.some(
        (v) =>
          v.item === 'style' &&
          v.rule === 'compiled-metadata-mismatch' &&
          v.message.includes('extends'),
      ),
    ).toBe(true);
    expect(
      violations.some(
        (v) =>
          v.item === 'style' &&
          v.rule === 'compiled-metadata-mismatch' &&
          v.message.includes('css'),
      ),
    ).toBe(true);
    expect(
      violations.some(
        (v) =>
          v.item === 'utils' &&
          v.rule === 'compiled-metadata-mismatch' &&
          v.message.includes('dependencies'),
      ),
    ).toBe(true);
  });

  it('accepts cross-item imports of directory libs via their directory item', () => {
    const input = createValidInput();
    const typesSource = `export interface Token { readonly value: string; }\nexport const TOKEN_KIND = 'plain';\n`;
    const consumerSource = `import { TOKEN_KIND, type Token } from '@/lib/code-tokens/types';\nexport function useToken(t: Token): string { return t.value + TOKEN_KIND; }\n`;

    const violations = validateRegistryFiles({
      manifest: {
        ...input.manifest,
        items: [
          ...input.manifest.items,
          {
            name: 'code-tokens',
            type: 'registry:lib',
            files: [{ path: 'registry/default/lib/code-tokens/types.ts', type: 'registry:lib' }],
          },
          {
            name: 'b',
            type: 'registry:lib',
            registryDependencies: ['@rubric/code-tokens'],
            files: [{ path: 'registry/default/lib/b.ts', type: 'registry:lib' }],
          },
        ],
      },
      sourceFiles: {
        ...input.sourceFiles,
        'registry/default/lib/code-tokens/types.ts': typesSource,
        'registry/default/lib/b.ts': consumerSource,
      },
      compiledItems: {
        ...input.compiledItems,
        'code-tokens': {
          name: 'code-tokens',
          files: [{ path: 'registry/default/lib/code-tokens/types.ts', content: typesSource }],
        },
        b: {
          name: 'b',
          registryDependencies: ['@rubric/code-tokens'],
          files: [{ path: 'registry/default/lib/b.ts', content: consumerSource }],
        },
      },
    });

    expect(violations.filter((v) => v.rule === 'missing-registry-dependency')).toEqual([]);
    expect(violations).toEqual([]);
  });

  it('requires the directory item for directory-lib imports', () => {
    const input = createValidInput();
    const typesSource = `export interface Token { readonly value: string; }\nexport const TOKEN_KIND = 'plain';\n`;
    const consumerSource = `import { TOKEN_KIND, type Token } from '@/lib/code-tokens/types';\nexport function useToken(t: Token): string { return t.value + TOKEN_KIND; }\n`;

    const violations = validateRegistryFiles({
      manifest: {
        ...input.manifest,
        items: [
          ...input.manifest.items,
          {
            name: 'code-tokens',
            type: 'registry:lib',
            files: [{ path: 'registry/default/lib/code-tokens/types.ts', type: 'registry:lib' }],
          },
          {
            name: 'b',
            type: 'registry:lib',
            files: [{ path: 'registry/default/lib/b.ts', type: 'registry:lib' }],
          },
        ],
      },
      sourceFiles: {
        ...input.sourceFiles,
        'registry/default/lib/code-tokens/types.ts': typesSource,
        'registry/default/lib/b.ts': consumerSource,
      },
      compiledItems: {
        ...input.compiledItems,
        'code-tokens': {
          name: 'code-tokens',
          files: [{ path: 'registry/default/lib/code-tokens/types.ts', content: typesSource }],
        },
        b: {
          name: 'b',
          files: [{ path: 'registry/default/lib/b.ts', content: consumerSource }],
        },
      },
    });

    const missingDepViolations = violations.filter((v) => v.rule === 'missing-registry-dependency');
    expect(missingDepViolations).toHaveLength(1);
    expect(missingDepViolations[0]?.message).toContain('"@rubric/code-tokens"');
    expect(missingDepViolations[0]?.message).not.toContain('@rubric/code-tokens/types');
  });

  it('accepts same-item sibling imports inside a directory lib', () => {
    const input = createValidInput();
    const languagesSource = `export const LANGS = ['ts'] as const;\n`;
    const highlighterSource = `import { LANGS } from '@/lib/highlight/languages';\nexport { LANGS };\n`;

    const violations = validateRegistryFiles({
      manifest: {
        ...input.manifest,
        items: [
          ...input.manifest.items,
          {
            name: 'highlight',
            type: 'registry:lib',
            files: [
              { path: 'registry/default/lib/highlight/languages.ts', type: 'registry:lib' },
              { path: 'registry/default/lib/highlight/highlighter.ts', type: 'registry:lib' },
            ],
          },
        ],
      },
      sourceFiles: {
        ...input.sourceFiles,
        'registry/default/lib/highlight/languages.ts': languagesSource,
        'registry/default/lib/highlight/highlighter.ts': highlighterSource,
      },
      compiledItems: {
        ...input.compiledItems,
        highlight: {
          name: 'highlight',
          files: [
            { path: 'registry/default/lib/highlight/languages.ts', content: languagesSource },
            { path: 'registry/default/lib/highlight/highlighter.ts', content: highlighterSource },
          ],
        },
      },
    });

    expect(violations).toEqual([]);
  });

  it('requires @rubric/icon-<name> for @/components/rubric/icons/<name> imports', () => {
    const input = createValidInput();
    const bellSource = `export function BellIcon() { return null; }\n`;
    const consumerSource = `import { BellIcon } from '@/components/rubric/icons/bell';\nexport function BellConsumer() { return BellIcon; }\n`;

    const violations = validateRegistryFiles({
      manifest: {
        ...input.manifest,
        items: [
          ...input.manifest.items,
          {
            name: 'icon-bell',
            type: 'registry:component',
            files: [
              {
                path: 'registry/default/icons/bell.tsx',
                type: 'registry:component',
                target: 'components/rubric/icons/bell.tsx',
              },
            ],
          },
          {
            name: 'bell-consumer',
            type: 'registry:component',
            files: [{ path: 'registry/default/ui/bell-consumer.tsx', type: 'registry:ui' }],
          },
        ],
      },
      sourceFiles: {
        ...input.sourceFiles,
        'registry/default/icons/bell.tsx': bellSource,
        'registry/default/ui/bell-consumer.tsx': consumerSource,
      },
      compiledItems: {
        ...input.compiledItems,
        'icon-bell': {
          name: 'icon-bell',
          files: [{ path: 'registry/default/icons/bell.tsx', content: bellSource }],
        },
        'bell-consumer': {
          name: 'bell-consumer',
          files: [{ path: 'registry/default/ui/bell-consumer.tsx', content: consumerSource }],
        },
      },
    });

    const missingDepViolations = violations.filter((v) => v.rule === 'missing-registry-dependency');
    expect(missingDepViolations).toHaveLength(1);
    expect(missingDepViolations[0]?.message).toContain('"@rubric/icon-bell"');
  });
});
