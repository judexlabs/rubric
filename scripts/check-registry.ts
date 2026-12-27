import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseSync } from 'oxc-parser';

interface RegistryFileEntry {
  readonly path: string;
  readonly type: string;
  readonly target?: string;
}

interface RegistryItem {
  readonly name: string;
  readonly type: string;
  readonly extends?: string;
  readonly dependencies?: readonly string[];
  readonly registryDependencies?: readonly string[];
  readonly css?: Readonly<Record<string, unknown>>;
  readonly cssVars?: Readonly<Record<string, unknown>>;
  readonly files?: readonly RegistryFileEntry[];
}

export interface RegistryManifest {
  readonly name: string;
  readonly items: readonly RegistryItem[];
}

interface CompiledRegistryFile {
  readonly path: string;
  readonly content?: string;
}

interface CompiledRegistryItem {
  readonly name: string;
  readonly extends?: string;
  readonly dependencies?: readonly string[];
  readonly registryDependencies?: readonly string[];
  readonly css?: Readonly<Record<string, unknown>>;
  readonly cssVars?: Readonly<Record<string, unknown>>;
  readonly files?: readonly CompiledRegistryFile[];
}

export interface RegistryViolation {
  readonly rule: string;
  readonly item?: string;
  readonly file?: string;
  readonly message: string;
}

export interface RegistryCheckInput {
  readonly manifest: RegistryManifest;
  readonly sourceFiles: Readonly<Record<string, string>>;
  readonly compiledItems?: Readonly<Record<string, CompiledRegistryItem>>;
}

interface BannedPatternRule {
  readonly label: string;
  readonly pattern: RegExp;
}

const REGISTRY_PREFIX = '@rubric/';
const IGNORED_PACKAGES = new Set(['react', 'react-dom']);
const FORBIDDEN_PACKAGES = new Set(['tw-animate-css', 'shadcn', 'radix-ui']);
const BANNED_PATTERNS: readonly BannedPatternRule[] = [
  { label: 'transition-all', pattern: /\btransition-all\b/ },
  { label: 'animate-in', pattern: /\banimate-in\b/ },
  { label: 'animate-out', pattern: /\banimate-out\b/ },
  { label: 'shadcn/tailwind.css', pattern: /\bshadcn\/tailwind\.css\b/ },
  { label: 'tw-animate-css', pattern: /\btw-animate-css\b/ },
  { label: 'radix-ui', pattern: /\bradix-ui\b/ },
  { label: 'dangerouslySetInnerHTML', pattern: /\bdangerouslySetInnerHTML\b/ },
  { label: 'bg-white', pattern: /\bbg-white\b/ },
  { label: 'bg-zinc-*', pattern: /\bbg-zinc-[a-z0-9-]+\b/ },
  { label: 'emerald-*', pattern: /\bemerald-[a-z0-9-]+\b/ },
  { label: 'amber-*', pattern: /\bamber-[a-z0-9-]+\b/ },
  { label: 'absolute /Users/ path', pattern: /\/Users\// },
  { label: 'file:../ link', pattern: /file:\.\.\// },
];

function stripQuotes(literal: string): string | null {
  if (literal.length < 2) return null;
  const first = literal[0];
  if ((first !== "'" && first !== '"' && first !== '`') || first !== literal[literal.length - 1]) {
    return null;
  }
  const inner = literal.slice(1, -1);
  return first === '`' && inner.includes('${') ? null : inner;
}

function normalizePackageName(specifier: string): string {
  if (!specifier.startsWith('@')) return specifier.split('/')[0] ?? specifier;
  const parts = specifier.split('/');
  return parts[1] !== undefined ? `${parts[0] ?? ''}/${parts[1]}` : specifier;
}

function stripTsExtension(filePath: string): string {
  return filePath.replace(/\.(?:tsx|ts|mts|cts)$/, '');
}

function hasSameItemFile(itemFilePaths: ReadonlySet<string>, basePathWithoutExt: string): boolean {
  return (
    itemFilePaths.has(basePathWithoutExt) ||
    itemFilePaths.has(`${basePathWithoutExt}.ts`) ||
    itemFilePaths.has(`${basePathWithoutExt}.tsx`)
  );
}

function extractModuleSpecifiers(
  filePath: string,
  sourceText: string,
): { readonly specifiers: string[]; readonly parseErrors: string[] } {
  const result = parseSync(filePath, sourceText);
  const specifiers: string[] = [];
  for (const entry of result.module.staticImports) specifiers.push(entry.moduleRequest.value);
  for (const exportGroup of result.module.staticExports) {
    for (const entry of exportGroup.entries) {
      if (entry.moduleRequest !== null) specifiers.push(entry.moduleRequest.value);
    }
  }
  for (const dyn of result.module.dynamicImports) {
    const unquoted = stripQuotes(
      sourceText.slice(dyn.moduleRequest.start, dyn.moduleRequest.end).trim(),
    );
    if (unquoted !== null) specifiers.push(unquoted);
  }
  return { specifiers, parseErrors: result.errors.map((err) => err.message) };
}

function scanBannedPatterns(
  filePath: string,
  content: string,
  itemName: string | undefined,
  violations: RegistryViolation[],
): void {
  for (const rule of BANNED_PATTERNS) {
    const match = rule.pattern.exec(content);
    if (match !== null) {
      violations.push({
        rule: 'banned-pattern',
        item: itemName,
        file: filePath,
        message: `Forbidden pattern "${match[0]}" (${rule.label}) found in ${filePath}.`,
      });
    }
  }
}

function validateSpecifier(
  specifier: string,
  item: RegistryItem,
  filePath: string,
  itemFilePaths: ReadonlySet<string>,
  itemDependencies: ReadonlySet<string>,
  itemRegistryDeps: ReadonlySet<string>,
  violations: RegistryViolation[],
): void {
  if (specifier.startsWith('./') || specifier.startsWith('../')) {
    violations.push({
      rule: 'no-relative-import',
      item: item.name,
      file: filePath,
      message: `Relative import "${specifier}" is not allowed inside registry/default/.`,
    });
    return;
  }

  if (specifier.startsWith('node:')) {
    return;
  }

  if (specifier.startsWith('@/lib/')) {
    const name = stripTsExtension(specifier.slice('@/lib/'.length));
    const expectedLocal = `registry/default/lib/${name}`;
    const requiredDep = `${REGISTRY_PREFIX}${name.split('/')[0] ?? name}`;
    if (!hasSameItemFile(itemFilePaths, expectedLocal) && !itemRegistryDeps.has(requiredDep)) {
      violations.push({
        rule: 'missing-registry-dependency',
        item: item.name,
        file: filePath,
        message: `Import "${specifier}" requires "${requiredDep}" in registryDependencies.`,
      });
    }
    return;
  }

  if (specifier.startsWith('@/components/ui/')) {
    const name = stripTsExtension(specifier.slice('@/components/ui/'.length));
    const expectedLocal = `registry/default/ui/${name}`;
    const requiredDep = `${REGISTRY_PREFIX}${name}`;
    if (!hasSameItemFile(itemFilePaths, expectedLocal) && !itemRegistryDeps.has(requiredDep)) {
      violations.push({
        rule: 'missing-registry-dependency',
        item: item.name,
        file: filePath,
        message: `Import "${specifier}" requires "${requiredDep}" in registryDependencies.`,
      });
    }
    return;
  }

  if (specifier.startsWith('@/components/rubric/icons/')) {
    const iconName = stripTsExtension(specifier.slice('@/components/rubric/icons/'.length));
    const expectedLocal = `registry/default/icons/${iconName}`;
    const requiredDep = `${REGISTRY_PREFIX}icon-${iconName}`;
    if (!hasSameItemFile(itemFilePaths, expectedLocal) && !itemRegistryDeps.has(requiredDep)) {
      violations.push({
        rule: 'missing-registry-dependency',
        item: item.name,
        file: filePath,
        message: `Import "${specifier}" is not bundled in item "${item.name}" and requires "${requiredDep}" in registryDependencies.`,
      });
    }
    return;
  }

  if (specifier.startsWith('@/components/rubric/')) {
    const subPath = stripTsExtension(specifier.slice('@/components/rubric/'.length));
    const expectedLocal = `registry/default/blocks/${subPath}`;
    const depName = subPath.split('/').pop() ?? subPath;
    const requiredDep = `${REGISTRY_PREFIX}${depName}`;
    if (!hasSameItemFile(itemFilePaths, expectedLocal) && !itemRegistryDeps.has(requiredDep)) {
      violations.push({
        rule: 'missing-registry-dependency',
        item: item.name,
        file: filePath,
        message: `Import "${specifier}" is not bundled in item "${item.name}" and requires "${requiredDep}" in registryDependencies.`,
      });
    }
    return;
  }

  if (specifier.startsWith('@/')) {
    violations.push({
      rule: 'unknown-alias-import',
      item: item.name,
      file: filePath,
      message: `Unsupported alias import "${specifier}". Use @/lib/, @/components/ui/, or @/components/rubric/.`,
    });
    return;
  }

  const pkg = normalizePackageName(specifier);
  if (FORBIDDEN_PACKAGES.has(pkg) || pkg.startsWith('@radix-ui/')) {
    violations.push({
      rule: 'forbidden-package',
      item: item.name,
      file: filePath,
      message: `Forbidden package import "${specifier}".`,
    });
    return;
  }

  if (IGNORED_PACKAGES.has(pkg)) {
    return;
  }

  if (!itemDependencies.has(pkg)) {
    violations.push({
      rule: 'missing-dependency',
      item: item.name,
      file: filePath,
      message: `Package "${pkg}" (from "${specifier}") is missing from "${item.name}" dependencies.`,
    });
  }
}

const METADATA_PARITY_FIELDS = [
  'extends',
  'dependencies',
  'registryDependencies',
  'css',
  'cssVars',
] as const;

function canonicalJson(value: unknown): string {
  if (value === undefined || value === null) return 'null';
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
  if (typeof value === 'object') {
    const record = value as Readonly<Record<string, unknown>>;
    const entries = Object.keys(record)
      .toSorted()
      .map((key) => `${JSON.stringify(key)}:${canonicalJson(record[key])}`);
    return `{${entries.join(',')}}`;
  }
  return JSON.stringify(value);
}

function validateCompiledParity(
  item: RegistryItem,
  sourceFiles: Readonly<Record<string, string>>,
  compiledItems: Readonly<Record<string, CompiledRegistryItem>>,
  violations: RegistryViolation[],
): void {
  const compiled = compiledItems[item.name];
  if (compiled === undefined) {
    violations.push({
      rule: 'missing-compiled-item',
      item: item.name,
      message: `Compiled registry item "${item.name}.json" is missing from app/public/r/.`,
    });
    return;
  }

  for (const field of METADATA_PARITY_FIELDS) {
    if (canonicalJson(item[field]) !== canonicalJson(compiled[field])) {
      violations.push({
        rule: 'compiled-metadata-mismatch',
        item: item.name,
        message: `Compiled "${item.name}.json" field "${field}" does not match registry.json.`,
      });
    }
  }

  const compiledByPath = new Map<string, string | undefined>();
  for (const file of compiled.files ?? []) {
    compiledByPath.set(file.path, file.content);
  }
  for (const entry of item.files ?? []) {
    const sourceContent = sourceFiles[entry.path];
    if (sourceContent === undefined) continue;
    if (!compiledByPath.has(entry.path)) {
      violations.push({
        rule: 'missing-compiled-file',
        item: item.name,
        file: entry.path,
        message: `Compiled item "${item.name}.json" is missing file entry "${entry.path}".`,
      });
    } else if (compiledByPath.get(entry.path) !== sourceContent) {
      violations.push({
        rule: 'compiled-content-mismatch',
        item: item.name,
        file: entry.path,
        message: `Compiled content for "${entry.path}" in "${item.name}.json" is not byte-identical to source.`,
      });
    }
  }
}

export function validateRegistryFiles(input: RegistryCheckInput): RegistryViolation[] {
  const { manifest, sourceFiles, compiledItems } = input;
  const violations: RegistryViolation[] = [];
  const itemNames = new Set(manifest.items.map((item) => item.name));
  const referencedFiles = new Set<string>();
  const scannedFiles = new Set<string>();

  for (const item of manifest.items) {
    if (item.type === 'registry:style' && item.extends !== 'none') {
      violations.push({
        rule: 'style-extends-none',
        item: item.name,
        message: `Style item "${item.name}" must set "extends": "none".`,
      });
    }
    if (item.css !== undefined) {
      scanBannedPatterns('registry.json#css', JSON.stringify(item.css), item.name, violations);
    }
    if (item.cssVars !== undefined) {
      scanBannedPatterns(
        'registry.json#cssVars',
        JSON.stringify(item.cssVars),
        item.name,
        violations,
      );
    }

    const itemDependencies = new Set(item.dependencies ?? []);
    const itemRegistryDeps = new Set(item.registryDependencies ?? []);
    const itemFilePaths = new Set((item.files ?? []).map((file) => file.path));

    for (const dep of itemRegistryDeps) {
      if (!dep.startsWith(REGISTRY_PREFIX)) {
        violations.push({
          rule: 'prefixed-registry-dependency',
          item: item.name,
          message: `Registry dependency "${dep}" must be prefixed with "${REGISTRY_PREFIX}".`,
        });
        continue;
      }
      const targetName = dep.slice(REGISTRY_PREFIX.length);
      if (!itemNames.has(targetName)) {
        violations.push({
          rule: 'unknown-registry-dependency',
          item: item.name,
          message: `Registry dependency "${dep}" does not match any item in registry.json.`,
        });
      }
    }

    for (const fileEntry of item.files ?? []) {
      referencedFiles.add(fileEntry.path);
      const sourceText = sourceFiles[fileEntry.path];
      if (sourceText === undefined) {
        violations.push({
          rule: 'missing-source-file',
          item: item.name,
          file: fileEntry.path,
          message: `Source file "${fileEntry.path}" listed in "${item.name}" does not exist.`,
        });
        continue;
      }

      if (!scannedFiles.has(fileEntry.path)) {
        scannedFiles.add(fileEntry.path);
        scanBannedPatterns(fileEntry.path, sourceText, item.name, violations);
      }

      const { specifiers, parseErrors } = extractModuleSpecifiers(fileEntry.path, sourceText);
      for (const parseError of parseErrors) {
        violations.push({
          rule: 'parse-error',
          item: item.name,
          file: fileEntry.path,
          message: `Failed to parse "${fileEntry.path}": ${parseError}`,
        });
      }

      for (const specifier of specifiers) {
        validateSpecifier(
          specifier,
          item,
          fileEntry.path,
          itemFilePaths,
          itemDependencies,
          itemRegistryDeps,
          violations,
        );
      }
    }

    if (compiledItems !== undefined) {
      validateCompiledParity(item, sourceFiles, compiledItems, violations);
    }
  }

  for (const [filePath, sourceText] of Object.entries(sourceFiles)) {
    if (!referencedFiles.has(filePath)) {
      violations.push({
        rule: 'orphan-source-file',
        file: filePath,
        message: `Source file "${filePath}" is not referenced by any item in registry.json.`,
      });
      if (!scannedFiles.has(filePath)) {
        scannedFiles.add(filePath);
        scanBannedPatterns(filePath, sourceText, undefined, violations);
      }
    }
  }

  return violations;
}

function collectSourceFiles(repoRoot: string, dirPath: string, out: Record<string, string>): void {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    const absPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      collectSourceFiles(repoRoot, absPath, out);
    } else if (entry.isFile() && /\.(?:ts|tsx)$/.test(entry.name)) {
      const relPath = path.relative(repoRoot, absPath).split(path.sep).join('/');
      out[relPath] = fs.readFileSync(absPath, 'utf8');
    }
  }
}

function runCli(): void {
  const repoRoot = path.resolve(import.meta.dirname, '..');
  const manifestPath = path.join(repoRoot, 'registry.json');
  const registryDir = path.join(repoRoot, 'registry', 'default');
  const compiledDir = path.join(repoRoot, 'app', 'public', 'r');

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as RegistryManifest;
  const sourceFiles: Record<string, string> = {};
  collectSourceFiles(repoRoot, registryDir, sourceFiles);

  const compiledItems: Record<string, CompiledRegistryItem> = {};
  for (const item of manifest.items) {
    const itemPath = path.join(compiledDir, `${item.name}.json`);
    if (fs.existsSync(itemPath)) {
      compiledItems[item.name] = JSON.parse(
        fs.readFileSync(itemPath, 'utf8'),
      ) as CompiledRegistryItem;
    }
  }

  const violations = validateRegistryFiles({ manifest, sourceFiles, compiledItems });
  if (violations.length > 0) {
    console.error(`Registry check failed with ${violations.length} violation(s):`);
    for (const violation of violations) {
      const scope = [violation.item, violation.file].filter(Boolean).join(' ');
      const prefix = scope.length > 0 ? `[${violation.rule}] (${scope})` : `[${violation.rule}]`;
      console.error(`  - ${prefix} ${violation.message}`);
    }
    process.exitCode = 1;
    return;
  }

  console.log(
    `Registry check passed: ${manifest.items.length} items and ${Object.keys(sourceFiles).length} source files verified.`,
  );
}

const isDirectExecution =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isDirectExecution) {
  runCli();
}
