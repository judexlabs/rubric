import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vite-plus/test';
import { resolveLanguage } from '@/lib/code-tokens/language';
import { normalizeCode, resultToText } from '@/lib/code-tokens/result';
import type { RubricHighlightResult } from '@/lib/code-tokens/types';
import { DOCS_CODE_SNIPPETS } from '../app/src/catalog/docs-snippets.ts';
import type { CatalogHighlightBundle } from '../app/src/catalog/highlight-bundle-types.ts';
import { CATALOG_ITEMS } from '../app/src/catalog/index.ts';
import {
  getDependencyInstallCommands,
  getInstallCommands,
} from '../app/src/catalog/install-commands.ts';
import {
  DOCS_HIGHLIGHTED_PATH,
  HIGHLIGHTED_DIR,
  buildDocsHighlights,
  buildHighlightBundles,
} from '../scripts/highlight-catalog.ts';

const REPO_ROOT = path.resolve(import.meta.dirname, '..');

describe('highlight catalog contract', () => {
  it('matches CATALOG_ITEMS slugs and disk JSON files with complete example coverage', async () => {
    const bundles = await buildHighlightBundles();
    const expectedSlugs = CATALOG_ITEMS.map((item) => item.slug).sort();
    const generatedSlugs = [...bundles.keys()].sort();

    expect(generatedSlugs).toEqual(expectedSlugs);
    expect(fs.existsSync(HIGHLIGHTED_DIR)).toBe(true);

    const diskJsonFiles = fs
      .readdirSync(HIGHLIGHTED_DIR)
      .filter((name) => name.endsWith('.json'))
      .sort();
    const expectedFiles = expectedSlugs.map((slug) => `${slug}.json`).sort();
    expect(diskJsonFiles).toEqual(expectedFiles);

    for (const item of CATALOG_ITEMS) {
      const expectedContent = bundles.get(item.slug);
      expect(expectedContent).toBeDefined();
      if (expectedContent === undefined) {
        throw new Error(`Missing generated highlight bundle for "${item.slug}".`);
      }

      const filePath = path.join(HIGHLIGHTED_DIR, `${item.slug}.json`);
      const diskContent = fs.readFileSync(filePath, 'utf8');
      expect(diskContent).toBe(expectedContent);

      const parsed = JSON.parse(expectedContent) as CatalogHighlightBundle;
      const expectedExampleIds = item.examples.map((example) => example.id).sort();
      expect(Object.keys(parsed.examples).sort()).toEqual(expectedExampleIds);

      for (const example of item.examples) {
        const result = parsed.examples[example.id];
        expect(result).toBeDefined();
        if (result === undefined) {
          throw new Error(`Missing highlight result for "${item.slug}/${example.id}".`);
        }
        expect(result.lang).toBe('tsx');
        expect(resultToText(result)).toBe(normalizeCode(example.code));
      }

      const commands = getInstallCommands(item.installUrl);
      expect(parsed.install.pnpm.lang).toBe('bash');
      expect(parsed.install.npm.lang).toBe('bash');
      expect(parsed.install.bun.lang).toBe('bash');
      expect(resultToText(parsed.install.pnpm)).toBe(commands.pnpm);
      expect(resultToText(parsed.install.npm)).toBe(commands.npm);
      expect(resultToText(parsed.install.bun)).toBe(commands.bun);

      expect(parsed.manual).toBeDefined();
      const depCommands = getDependencyInstallCommands(item.dependencies);
      const actualDepCommands =
        parsed.manual?.dependencies !== undefined
          ? {
              pnpm: resultToText(parsed.manual.dependencies.pnpm),
              npm: resultToText(parsed.manual.dependencies.npm),
              bun: resultToText(parsed.manual.dependencies.bun),
            }
          : null;
      expect(actualDepCommands).toEqual(depCommands);

      expect(parsed.manual?.files).toHaveLength(item.manualFiles.length);
      for (let i = 0; i < item.manualFiles.length; i += 1) {
        const expectedMeta = item.manualFiles[i];
        const actualFile = parsed.manual?.files[i];
        expect(actualFile).toBeDefined();
        if (expectedMeta === undefined || actualFile === undefined) {
          throw new Error(`Missing manual highlight entry for "${item.slug}" at index ${i}.`);
        }
        expect(actualFile.path).toBe(expectedMeta.path);
        expect(actualFile.target).toBe(expectedMeta.target);
        const diskSource = fs.readFileSync(path.resolve(REPO_ROOT, expectedMeta.path), 'utf8');
        expect(resultToText(actualFile.tokens)).toBe(normalizeCode(diskSource));
      }
    }
  });

  it('matches DOCS_CODE_SNIPPETS and disk docs-highlighted.json with exact language and text round-trip', async () => {
    const expectedContent = await buildDocsHighlights();
    expect(fs.existsSync(DOCS_HIGHLIGHTED_PATH)).toBe(true);

    const diskContent = fs.readFileSync(DOCS_HIGHLIGHTED_PATH, 'utf8');
    expect(diskContent).toBe(expectedContent);

    const parsed = JSON.parse(expectedContent) as Record<string, RubricHighlightResult>;
    const expectedIds = Object.keys(DOCS_CODE_SNIPPETS).sort();
    expect(Object.keys(parsed).sort()).toEqual(expectedIds);

    for (const [id, snippet] of Object.entries(DOCS_CODE_SNIPPETS)) {
      const result = parsed[id];
      expect(result).toBeDefined();
      if (result === undefined) {
        throw new Error(`Missing highlight result for docs snippet "${id}".`);
      }
      expect(result.lang).toBe(resolveLanguage(snippet.lang));
      expect(resultToText(result)).toBe(normalizeCode(snippet.code));
    }
  });
});
