import fs from 'node:fs';
import path from 'node:path';
import { parseSync } from 'oxc-parser';
import { describe, expect, it } from 'vite-plus/test';

interface RegistryFileEntry {
  readonly path: string;
  readonly type: string;
  readonly target?: string;
}

interface RegistryItem {
  readonly name: string;
  readonly type: string;
  readonly dependencies?: readonly string[];
  readonly registryDependencies?: readonly string[];
  readonly files?: readonly RegistryFileEntry[];
}

interface RegistryManifest {
  readonly items: readonly RegistryItem[];
}

type ImportKind = 'static-runtime' | 'static-type' | 'dynamic';

interface ExtractedImport {
  readonly specifier: string;
  readonly kind: ImportKind;
}

const REPO_ROOT = path.resolve(import.meta.dirname, '..');
const REGISTRY_PATH = path.join(REPO_ROOT, 'registry.json');
const REGISTRY_DIR = path.join(REPO_ROOT, 'registry', 'default');
const HIGHLIGHT_DIR = path.join(REGISTRY_DIR, 'lib', 'highlight');
const REGISTRY_PREFIX = '@rubric/';

function readManifest(): RegistryManifest {
  return JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8')) as RegistryManifest;
}

function collectTsFiles(dirPath: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const absPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      collectTsFiles(absPath, out);
    } else if (entry.isFile() && /\.(?:ts|tsx)$/.test(entry.name)) {
      out.push(absPath);
    }
  }
  return out.toSorted();
}

function toPosixRelative(absPath: string): string {
  return path.relative(REPO_ROOT, absPath).split(path.sep).join('/');
}

function stripQuotes(literal: string): string | null {
  if (literal.length < 2) {
    return null;
  }
  const first = literal[0];
  if ((first !== "'" && first !== '"' && first !== '`') || first !== literal[literal.length - 1]) {
    return null;
  }
  const inner = literal.slice(1, -1);
  return first === '`' && inner.includes('${') ? null : inner;
}

function extractImports(filePath: string, sourceText: string): readonly ExtractedImport[] {
  const result = parseSync(filePath, sourceText);
  if (result.errors.length > 0) {
    throw new Error(
      `Failed to parse "${filePath}": ${result.errors.map((err) => err.message).join('; ')}`,
    );
  }

  const imports: ExtractedImport[] = [];
  for (const entry of result.module.staticImports) {
    const isTypeOnly = entry.entries.length > 0 && entry.entries.every((item) => item.isType);
    imports.push({
      specifier: entry.moduleRequest.value,
      kind: isTypeOnly ? 'static-type' : 'static-runtime',
    });
  }

  for (const exportGroup of result.module.staticExports) {
    const bySpecifier = new Map<string, boolean>();
    for (const entry of exportGroup.entries) {
      if (entry.moduleRequest === null) {
        continue;
      }
      const spec = entry.moduleRequest.value;
      const prevAllType = bySpecifier.get(spec) ?? true;
      bySpecifier.set(spec, prevAllType && entry.isType);
    }
    for (const [specifier, isTypeOnly] of bySpecifier) {
      imports.push({
        specifier,
        kind: isTypeOnly ? 'static-type' : 'static-runtime',
      });
    }
  }

  for (const dyn of result.module.dynamicImports) {
    const unquoted = stripQuotes(
      sourceText.slice(dyn.moduleRequest.start, dyn.moduleRequest.end).trim(),
    );
    if (unquoted !== null) {
      imports.push({ specifier: unquoted, kind: 'dynamic' });
    }
  }

  return imports;
}

function isShikiSpecifier(specifier: string): boolean {
  return specifier.startsWith('shiki') || specifier.startsWith('@shikijs');
}

function isShikiPackage(pkg: string): boolean {
  return pkg === 'shiki' || pkg.startsWith('@shikijs/');
}

function isForbiddenShikiEntry(specifier: string): boolean {
  return (
    specifier === 'shiki' ||
    specifier.startsWith('shiki/bundle/') ||
    specifier === 'shiki/wasm' ||
    specifier.startsWith('shiki/wasm/') ||
    specifier === '@shikijs/rehype'
  );
}

function resolveDependencyClosure(
  manifest: RegistryManifest,
  roots: readonly string[],
): readonly RegistryItem[] {
  const byName = new Map(manifest.items.map((item) => [item.name, item]));
  const visited = new Set<string>();
  const queue = [...roots];

  while (queue.length > 0) {
    const currentName = queue.shift();
    if (currentName === undefined || visited.has(currentName)) {
      continue;
    }
    const item = byName.get(currentName);
    if (item === undefined) {
      throw new Error(`Registry item "${currentName}" not found in registry.json.`);
    }
    visited.add(currentName);
    for (const dep of item.registryDependencies ?? []) {
      const targetName = dep.startsWith(REGISTRY_PREFIX) ? dep.slice(REGISTRY_PREFIX.length) : dep;
      if (!visited.has(targetName)) {
        queue.push(targetName);
      }
    }
  }

  return [...visited].toSorted().map((name) => byName.get(name)!);
}

describe('highlight isolation contracts', () => {
  it('keeps code-block and docs dependency closures free of shiki and @shikijs/*', () => {
    const manifest = readManifest();
    const closure = resolveDependencyClosure(manifest, ['code-block', 'docs']);

    expect(closure.map((item) => item.name)).toContain('code-block');
    expect(closure.map((item) => item.name)).toContain('docs');
    expect(closure.map((item) => item.name)).toContain('code-tokens');
    expect(closure.map((item) => item.name)).not.toContain('highlight');
    expect(closure.map((item) => item.name)).not.toContain('rehype-code');
    expect(closure.map((item) => item.name)).not.toContain('live-code-block');

    const violations: string[] = [];
    const scannedFiles = new Set<string>();

    for (const item of closure) {
      for (const dep of item.dependencies ?? []) {
        if (isShikiPackage(dep)) {
          violations.push(`Item "${item.name}" depends on forbidden package "${dep}".`);
        }
      }
      for (const fileEntry of item.files ?? []) {
        if (scannedFiles.has(fileEntry.path)) {
          continue;
        }
        scannedFiles.add(fileEntry.path);
        const absPath = path.join(REPO_ROOT, fileEntry.path);
        const sourceText = fs.readFileSync(absPath, 'utf8');
        for (const imp of extractImports(fileEntry.path, sourceText)) {
          if (isShikiSpecifier(imp.specifier)) {
            violations.push(
              `File "${fileEntry.path}" (in "${item.name}") imports "${imp.specifier}" (${imp.kind}).`,
            );
          }
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it('forbids shiki main, shiki/bundle/*, shiki/wasm, and @shikijs/rehype main imports across all registry files', () => {
    const files = collectTsFiles(REGISTRY_DIR);
    expect(files.length).toBeGreaterThan(0);

    const violations: string[] = [];
    for (const absPath of files) {
      const relPath = toPosixRelative(absPath);
      const sourceText = fs.readFileSync(absPath, 'utf8');
      for (const imp of extractImports(relPath, sourceText)) {
        if (isForbiddenShikiEntry(imp.specifier)) {
          violations.push(
            `File "${relPath}" uses forbidden Shiki entry "${imp.specifier}" (${imp.kind}).`,
          );
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it('forbids runtime static shiki and @shikijs imports in registry/default/lib/highlight/**', () => {
    const files = collectTsFiles(HIGHLIGHT_DIR);
    expect(files.length).toBeGreaterThan(0);

    const violations: string[] = [];
    for (const absPath of files) {
      const relPath = toPosixRelative(absPath);
      const sourceText = fs.readFileSync(absPath, 'utf8');
      for (const imp of extractImports(relPath, sourceText)) {
        if (imp.kind === 'static-runtime' && isShikiSpecifier(imp.specifier)) {
          violations.push(
            `File "${relPath}" has runtime static import of "${imp.specifier}". Use import type or dynamic import().`,
          );
        }
      }
    }

    expect(violations).toEqual([]);
  });
});
