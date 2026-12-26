import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { highlightCode } from '@/lib/highlight/highlighter';
import type { CatalogHighlightBundle } from '../app/src/catalog/highlight-bundle-types.ts';
import { CATALOG_ITEMS } from '../app/src/catalog/index.ts';
import { getInstallCommands } from '../app/src/catalog/install-commands.ts';

export const HIGHLIGHTED_DIR = path.resolve(import.meta.dirname, '../app/src/catalog/highlighted');

function compareSlugs(a: string, b: string): number {
  if (a < b) {
    return -1;
  }
  if (a > b) {
    return 1;
  }
  return 0;
}

export async function buildHighlightBundles(): Promise<ReadonlyMap<string, string>> {
  const sortedItems = [...CATALOG_ITEMS].sort((a, b) => compareSlugs(a.slug, b.slug));
  const bundles = new Map<string, string>();

  for (const item of sortedItems) {
    const examples: Record<string, Awaited<ReturnType<typeof highlightCode>>> = {};
    for (const example of item.examples) {
      examples[example.id] = await highlightCode(example.code, 'tsx');
    }

    const commands = getInstallCommands(item.installUrl);
    const [pnpm, npm, bun] = await Promise.all([
      highlightCode(commands.pnpm, 'bash'),
      highlightCode(commands.npm, 'bash'),
      highlightCode(commands.bun, 'bash'),
    ]);

    const bundle: CatalogHighlightBundle = {
      examples,
      install: { pnpm, npm, bun },
    };
    bundles.set(item.slug, `${JSON.stringify(bundle)}\n`);
  }

  return bundles;
}

function listExistingJsonSlugs(): string[] {
  if (!fs.existsSync(HIGHLIGHTED_DIR)) {
    return [];
  }
  return fs
    .readdirSync(HIGHLIGHTED_DIR, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.json'))
    .map((entry) => entry.name.slice(0, -'.json'.length))
    .sort(compareSlugs);
}

interface DriftReport {
  readonly missing: readonly string[];
  readonly stale: readonly string[];
  readonly extra: readonly string[];
}

function computeDrift(bundles: ReadonlyMap<string, string>): DriftReport {
  const existingSlugs = listExistingJsonSlugs();
  const missing: string[] = [];
  const stale: string[] = [];
  const extra = existingSlugs.filter((slug) => !bundles.has(slug));

  for (const [slug, expectedContent] of bundles) {
    const filePath = path.join(HIGHLIGHTED_DIR, `${slug}.json`);
    if (!fs.existsSync(filePath)) {
      missing.push(slug);
      continue;
    }
    const actualContent = fs.readFileSync(filePath, 'utf8');
    if (actualContent !== expectedContent) {
      stale.push(slug);
    }
  }

  return { missing, stale, extra };
}

async function runCli(): Promise<void> {
  const isCheck = process.argv.includes('--check');
  const bundles = await buildHighlightBundles();

  if (isCheck) {
    const drift = computeDrift(bundles);
    if (drift.missing.length > 0 || drift.stale.length > 0 || drift.extra.length > 0) {
      console.error('Highlighted catalog bundles are out of date:');
      if (drift.missing.length > 0) {
        console.error(`  - missing: ${drift.missing.map((slug) => `${slug}.json`).join(', ')}`);
      }
      if (drift.stale.length > 0) {
        console.error(`  - stale: ${drift.stale.map((slug) => `${slug}.json`).join(', ')}`);
      }
      if (drift.extra.length > 0) {
        console.error(`  - extra: ${drift.extra.map((slug) => `${slug}.json`).join(', ')}`);
      }
      console.error('Run pnpm highlight:sync');
      process.exit(1);
    }
    console.log(`Highlight check passed: ${bundles.size} catalog bundle(s) up to date.`);
    return;
  }

  fs.mkdirSync(HIGHLIGHTED_DIR, { recursive: true });
  for (const [slug, content] of bundles) {
    fs.writeFileSync(path.join(HIGHLIGHTED_DIR, `${slug}.json`), content, 'utf8');
  }

  const extraSlugs = listExistingJsonSlugs().filter((slug) => !bundles.has(slug));
  for (const slug of extraSlugs) {
    fs.unlinkSync(path.join(HIGHLIGHTED_DIR, `${slug}.json`));
  }

  console.log(
    `Highlighted catalog synced: wrote ${bundles.size} bundle(s), removed ${extraSlugs.length} stale file(s).`,
  );
}

const isDirectExecution =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isDirectExecution) {
  await runCli();
}
