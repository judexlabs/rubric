import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vite-plus/test';
import { normalizeCode, resultToText } from '@/lib/code-tokens/result';
import type { CatalogHighlightBundle } from '../app/src/catalog/highlight-bundle-types.ts';
import { CATALOG_ITEMS } from '../app/src/catalog/index.ts';
import { getInstallCommands } from '../app/src/catalog/install-commands.ts';
import { HIGHLIGHTED_DIR, buildHighlightBundles } from '../scripts/highlight-catalog.ts';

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
    const expectedFiles = expectedSlugs.map((slug) => `${slug}.json`);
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
    }
  });
});
