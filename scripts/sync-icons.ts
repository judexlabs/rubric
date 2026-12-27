import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import type { LucideManifest, LucideManifestIcon } from '@judexlabs/miter-lucide';
import type {
  MotionArchetype,
  MotionEasing,
  MotionKeyframe,
  MotionTrack,
  MotionTrigger,
  TransformOrigin,
} from '@judexlabs/miter-motion';

export interface SyncIconsOptions {
  readonly repoRoot?: string;
  readonly manifestPath?: string;
  readonly check?: boolean;
}

export interface SyncIconsResult {
  readonly count: number;
  readonly lucideVersion: string;
}

type PropKey =
  | 'translateX'
  | 'translateY'
  | 'rotate'
  | 'scale'
  | 'scaleX'
  | 'scaleY'
  | 'skewX'
  | 'skewY'
  | 'opacity'
  | 'draw';

const PROP_MAP: Readonly<Record<PropKey, { readonly key: string; readonly rest: number }>> = {
  translateX: { key: 'x', rest: 0 },
  translateY: { key: 'y', rest: 0 },
  rotate: { key: 'rotate', rest: 0 },
  scale: { key: 'scale', rest: 1 },
  scaleX: { key: 'scaleX', rest: 1 },
  scaleY: { key: 'scaleY', rest: 1 },
  skewX: { key: 'skewX', rest: 0 },
  skewY: { key: 'skewY', rest: 0 },
  opacity: { key: 'opacity', rest: 1 },
  draw: { key: 'pathLength', rest: 1 },
};

const PROP_KEYS = Object.keys(PROP_MAP) as readonly PropKey[];

const KEYWORD_ORIGINS: Readonly<Record<string, readonly [number, number]>> = {
  top: [0.5, 0],
  bottom: [0.5, 1],
  left: [0, 0.5],
  right: [1, 0.5],
  'top-left': [0, 0],
  'top-right': [1, 0],
  'bottom-left': [0, 1],
  'bottom-right': [1, 1],
};

const ARCHETYPE_ORDER: readonly MotionArchetype[] = [
  'swing',
  'draw',
  'nudge',
  'rotate',
  'pop',
  'semantic',
  'ambient',
];

const ARCHETYPE_LABELS: Readonly<Record<MotionArchetype, string>> = {
  swing: 'Swing',
  draw: 'Draw',
  nudge: 'Nudge',
  rotate: 'Rotate',
  pop: 'Pop',
  semantic: 'Semantic',
  ambient: 'Ambient',
};

const SITE_ORIGIN = 'https://rubric.judexlabs.com';

function toPascalCase(name: string): string {
  return name
    .split('-')
    .map((part) => (part.length > 0 ? `${part[0]?.toUpperCase() ?? ''}${part.slice(1)}` : ''))
    .join('');
}

function toCamelCase(name: string): string {
  return name.replace(/-([a-z0-9])/g, (_, ch: string) => ch.toUpperCase());
}

function round4(value: number): number {
  const rounded = Math.round(value * 10_000) / 10_000;
  return Object.is(rounded, -0) ? 0 : rounded;
}

function formatNum(value: number): string {
  return String(round4(value));
}

function formatEase(ease: MotionEasing | undefined, allowSpring: boolean): string {
  if (ease === undefined || ease === 'smooth') {
    return '[0.16, 1, 0.3, 1]';
  }
  if (ease === 'snappy') {
    return '[0.22, 1, 0.36, 1]';
  }
  if (ease === 'tactile') {
    return '[0.34, 1.56, 0.64, 1]';
  }
  if (ease === 'ease-out') {
    return "'easeOut'";
  }
  if (ease === 'ease-in-out') {
    return "'easeInOut'";
  }
  if (ease === 'linear') {
    return "'linear'";
  }
  if (ease.type === 'cubic-bezier') {
    return `[${ease.value.map(formatNum).join(', ')}]`;
  }
  if (ease.type === 'spring') {
    if (allowSpring) {
      return `{ type: 'spring', visualDuration: ${formatNum(ease.visualDuration)}, bounce: ${formatNum(ease.bounce)} }`;
    }
    return '[0.16, 1, 0.3, 1]';
  }
  if (allowSpring) {
    const massPart = ease.mass !== undefined ? `, mass: ${formatNum(ease.mass)}` : '';
    return `{ type: 'spring', stiffness: ${formatNum(ease.stiffness)}, damping: ${formatNum(ease.damping)}${massPart} }`;
  }
  return '[0.16, 1, 0.3, 1]';
}

function resolveOriginStyle(
  origin: TransformOrigin | undefined,
  transformBox: 'fill-box' | 'view-box' | undefined,
): string | null {
  const entries: string[] = [];
  if (origin !== undefined && origin !== 'center') {
    if (typeof origin === 'string') {
      const pair = KEYWORD_ORIGINS[origin];
      if (pair !== undefined) {
        entries.push(`originX: ${pair[0]}`, `originY: ${pair[1]}`);
      }
    } else if ('space' in origin && origin.space === 'viewBox') {
      entries.push(`originX: '${formatNum(origin.x)}px'`, `originY: '${formatNum(origin.y)}px'`);
      entries.push("transformBox: 'view-box'");
    } else {
      entries.push(`originX: ${formatNum(origin.x)}`, `originY: ${formatNum(origin.y)}`);
    }
  }
  if (transformBox === 'view-box' && !entries.includes("transformBox: 'view-box'")) {
    entries.push("transformBox: 'view-box'");
  }
  return entries.length > 0 ? `{ ${entries.join(', ')} }` : null;
}

function buildTrackVariants(
  track: MotionTrack,
  recipeDurationMs: number,
  recipeEase: MotionEasing | undefined,
  recipeIterations: number | 'infinite' | undefined,
): string {
  const activeProps = PROP_KEYS.filter((prop) =>
    track.keyframes.some((kf) => kf[prop] !== undefined),
  );
  if (activeProps.length === 0) {
    throw new Error(`Track "${track.part}" has zero animated properties.`);
  }

  const firstKf = track.keyframes[0] as MotionKeyframe;
  const lastKf = track.keyframes[track.keyframes.length - 1] as MotionKeyframe;
  const durationMs = track.durationMs ?? recipeDurationMs;
  const delayMs = track.delayMs ?? 0;
  const startsAwayFromRest = activeProps.some((prop) => {
    const firstVal = firstKf[prop];
    return firstVal !== undefined && firstVal !== PROP_MAP[prop].rest;
  });
  const foldDelay = delayMs > 0 && startsAwayFromRest;

  const effectiveKeyframes: readonly MotionKeyframe[] = foldDelay
    ? [{ ...firstKf, at: 0 }, ...track.keyframes]
    : track.keyframes;

  const times: number[] = foldDelay
    ? [
        0,
        ...track.keyframes.map((kf, idx) =>
          idx === track.keyframes.length - 1
            ? 1
            : round4((delayMs + kf.at * durationMs) / (delayMs + durationMs)),
        ),
      ]
    : track.keyframes.map((kf) => round4(kf.at));

  const needsTimes =
    foldDelay || effectiveKeyframes.length > 2 || firstKf.at !== 0 || lastKf.at !== 1;
  const effectiveDurationSec = round4((foldDelay ? delayMs + durationMs : durationMs) / 1000);
  const ease = track.ease ?? recipeEase;
  const isSpringEase =
    typeof ease === 'object' &&
    ease !== null &&
    (ease.type === 'spring' || ease.type === 'spring-physics');
  const allowSpring = !foldDelay && effectiveKeyframes.length === 2;
  const iterations = track.iterations ?? recipeIterations;

  const normalFields = activeProps.map((prop) => `${PROP_MAP[prop].key}: ${PROP_MAP[prop].rest}`);
  const animateFields = activeProps.map((prop) => {
    const spec = PROP_MAP[prop];
    const values = effectiveKeyframes.map((kf) => kf[prop] ?? spec.rest).map(formatNum);
    return `${spec.key}: [${values.join(', ')}]`;
  });

  const transitionParts: string[] = [];
  if (isSpringEase && allowSpring) {
    transitionParts.push(formatEase(ease, true).slice(2, -2));
  } else {
    transitionParts.push(`duration: ${formatNum(effectiveDurationSec)}`);
    transitionParts.push(`ease: ${formatEase(ease, false)}`);
    if (!foldDelay && delayMs > 0) {
      transitionParts.push(`delay: ${formatNum(delayMs / 1000)}`);
    }
    if (needsTimes) {
      transitionParts.push(`times: [${times.map(formatNum).join(', ')}]`);
    }
  }
  if (iterations === 'infinite') {
    transitionParts.push('repeat: Infinity');
  } else if (typeof iterations === 'number' && iterations > 1) {
    transitionParts.push(`repeat: ${iterations - 1}`);
  }

  const varName = `${toCamelCase(track.part)}Variants`;
  const transitionInline = `    transition: { ${transitionParts.join(', ')} },`;
  const transitionBlock =
    transitionInline.length <= 100
      ? transitionInline
      : ['    transition: {', ...transitionParts.map((part) => `      ${part},`), '    },'].join(
          '\n',
        );
  return [
    `const ${varName}: Variants = {`,
    `  normal: { ${normalFields.join(', ')} },`,
    `  animate: {`,
    `    ${animateFields.join(',\n    ')},`,
    transitionBlock,
    `  },`,
    `};`,
  ].join('\n');
}

function formatAttrList(attrs: Readonly<Record<string, string | number>>): string[] {
  return Object.entries(attrs).map(([key, value]) => {
    const jsxKey = key === 'class' ? 'className' : toCamelCase(key);
    if (typeof value === 'number') {
      return `${jsxKey}={${value}}`;
    }
    return `${jsxKey}=${JSON.stringify(value)}`;
  });
}

export function compileIconComponent(icon: LucideManifestIcon): string {
  const componentName = `${toPascalCase(icon.name)}Icon`;
  const trackByIndex = new Map<number, MotionTrack>();
  for (const track of icon.recipe.tracks) {
    if (track.target.kind !== 'index') {
      throw new Error(
        `Icon "${icon.name}" track "${track.part}" uses unsupported target kind "${track.target.kind}".`,
      );
    }
    if (trackByIndex.has(track.target.index)) {
      throw new Error(
        `Icon "${icon.name}" has duplicate tracks targeting primitive index ${track.target.index}.`,
      );
    }
    trackByIndex.set(track.target.index, track);
  }

  const variantBlocks = icon.recipe.tracks.map((track) =>
    buildTrackVariants(track, icon.recipe.durationMs, icon.recipe.ease, icon.recipe.iterations),
  );

  const defaultTrigger: MotionTrigger = icon.recipe.trigger ?? 'hover';
  const childrenJsx = icon.nodes.map(([tag, attrs], index) => {
    const attrList = formatAttrList(attrs);
    const track = trackByIndex.get(index);
    if (track === undefined) {
      return `      <${tag} ${attrList.join(' ')} />`;
    }
    const varName = `${toCamelCase(track.part)}Variants`;
    const styleObj = resolveOriginStyle(track.origin, track.transformBox);
    const allProps = [
      ...attrList,
      `variants={${varName}}`,
      'initial="normal"',
      'animate={controls}',
      ...(styleObj !== null ? [`style={${styleObj}}`] : []),
    ];
    const inline = `      <motion.${tag} ${allProps.join(' ')} />`;
    if (inline.length <= 100) {
      return inline;
    }
    return [`      <motion.${tag}`, ...allProps.map((prop) => `        ${prop}`), `      />`].join(
      '\n',
    );
  });

  const aliasExports = icon.aliases.map(
    (alias) => `export { ${componentName} as ${toPascalCase(alias)}Icon };`,
  );

  return [
    "'use client';",
    '',
    "import { motion, type Variants } from 'motion/react';",
    "import type { ReactElement } from 'react';",
    "import { useIconMotion, type AnimatedIconProps } from '@/lib/icon-motion';",
    "import { cn } from '@/lib/utils';",
    '',
    ...variantBlocks.flatMap((block) => [block, '']),
    `export function ${componentName}({`,
    '  ref,',
    '  size = 24,',
    '  strokeWidth = 2,',
    '  trigger,',
    '  active,',
    '  label,',
    '  className,',
    "  'aria-label': ariaLabel,",
    "  'aria-hidden': ariaHidden,",
    '  onMouseEnter,',
    '  onMouseLeave,',
    '  ...props',
    '}: AnimatedIconProps): ReactElement {',
    '  const { controls, svgProps } = useIconMotion({',
    `    defaultTrigger: '${defaultTrigger}',`,
    '    trigger,',
    '    active,',
    '    ref,',
    '    label,',
    "    'aria-label': ariaLabel,",
    "    'aria-hidden': ariaHidden,",
    '    onMouseEnter,',
    '    onMouseLeave,',
    '  });',
    '',
    '  return (',
    '    <svg',
    '      xmlns="http://www.w3.org/2000/svg"',
    '      width={size}',
    '      height={size}',
    '      viewBox="0 0 24 24"',
    '      fill="none"',
    '      stroke="currentColor"',
    '      strokeWidth={strokeWidth}',
    '      strokeLinecap="round"',
    '      strokeLinejoin="round"',
    "      className={cn('shrink-0', className)}",
    '      {...svgProps}',
    '      {...props}',
    '    >',
    ...childrenJsx,
    '    </svg>',
    '  );',
    '}',
    ...(aliasExports.length > 0 ? ['', ...aliasExports] : []),
    '',
  ].join('\n');
}

function formatSingleQuote(value: string): string {
  return `'${value.replaceAll('\\', '\\\\').replaceAll("'", "\\'")}'`;
}

function formatObjectKey(key: string): string {
  return /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(key) ? key : formatSingleQuote(key);
}

function renderIconsMeta(manifest: LucideManifest): string {
  const icons = [...manifest.icons].toSorted((a, b) => a.name.localeCompare(b.name));
  const archetypeLines = ARCHETYPE_ORDER.filter((id) =>
    icons.some((icon) => icon.archetype === id),
  ).map((id) => {
    const count = icons.filter((icon) => icon.archetype === id).length;
    return `  { id: '${id}', label: '${ARCHETYPE_LABELS[id]}', count: ${count} },`;
  });

  const itemLines = icons.map((icon) => {
    const partNames = Object.keys(icon.parts)
      .map((part) => formatSingleQuote(part))
      .join(', ');
    const aliases = icon.aliases.map((alias) => formatSingleQuote(alias)).join(', ');
    const defaultTrigger: MotionTrigger = icon.recipe.trigger ?? 'hover';
    return [
      '  {',
      `    name: ${formatSingleQuote(icon.name)},`,
      `    registryName: 'icon-${icon.name}',`,
      `    componentName: '${toPascalCase(icon.name)}Icon',`,
      `    aliases: [${aliases}],`,
      `    archetype: '${icon.archetype}',`,
      `    description: ${formatSingleQuote(icon.description)},`,
      `    defaultTrigger: '${defaultTrigger}',`,
      `    durationMs: ${icon.recipe.durationMs},`,
      `    parts: [${partNames}],`,
      `    installUrl: '${SITE_ORIGIN}/r/icon-${icon.name}.json',`,
      '  },',
    ].join('\n');
  });

  return [
    "export type IconArchetype = 'swing' | 'draw' | 'nudge' | 'rotate' | 'pop' | 'semantic' | 'ambient';",
    '',
    'export interface IconCatalogMeta {',
    '  readonly name: string;',
    '  readonly registryName: string;',
    '  readonly componentName: string;',
    '  readonly aliases: readonly string[];',
    '  readonly archetype: IconArchetype;',
    '  readonly description: string;',
    "  readonly defaultTrigger: 'hover' | 'active' | 'mount' | 'ambient';",
    '  readonly durationMs: number;',
    '  readonly parts: readonly string[];',
    '  readonly installUrl: string;',
    '}',
    '',
    `export const LUCIDE_ICONS_VERSION = ${formatSingleQuote(manifest.lucideVersion)};`,
    '',
    'export const ICON_ARCHETYPES: readonly {',
    '  readonly id: IconArchetype;',
    '  readonly label: string;',
    '  readonly count: number;',
    '}[] = [',
    ...archetypeLines,
    '];',
    '',
    'export const ICON_CATALOG_META: readonly IconCatalogMeta[] = [',
    ...itemLines,
    '];',
    '',
  ].join('\n');
}

function renderIconsRegistry(manifest: LucideManifest): string {
  const icons = [...manifest.icons].toSorted((a, b) => a.name.localeCompare(b.name));
  const componentImports = icons.map(
    (icon) =>
      `import { ${toPascalCase(icon.name)}Icon } from '@/components/rubric/icons/${icon.name}';`,
  );
  const rawImports = icons.map(
    (icon) =>
      `import ${toCamelCase(icon.name)}Source from '@/components/rubric/icons/${icon.name}.tsx?raw';`,
  );
  const entryLines = icons.map(
    (icon) =>
      `  ${formatObjectKey(icon.name)}: { component: ${toPascalCase(icon.name)}Icon, source: ${toCamelCase(icon.name)}Source },`,
  );

  return [
    "import type { ComponentType } from 'react';",
    "import type { AnimatedIconProps } from '@/lib/icon-motion';",
    ...componentImports,
    ...rawImports,
    '',
    'export interface IconCatalogEntry {',
    '  readonly component: ComponentType<AnimatedIconProps>;',
    '  readonly source: string;',
    '}',
    '',
    'export const ICON_CATALOG_ENTRIES: Readonly<Record<string, IconCatalogEntry>> = {',
    ...entryLines,
    '};',
    '',
  ].join('\n');
}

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

interface RegistryJsonItem {
  readonly name: string;
  readonly type: string;
  readonly [key: string]: unknown;
}

interface RegistryJsonDoc {
  readonly items: readonly RegistryJsonItem[];
  readonly [key: string]: unknown;
}

function buildUpdatedRegistry(
  existing: RegistryJsonDoc,
  manifest: LucideManifest,
): RegistryJsonDoc {
  const icons = [...manifest.icons].toSorted((a, b) => a.name.localeCompare(b.name));
  const managedNames = new Set([
    'icon-motion',
    'icons-lucide',
    ...icons.map((icon) => `icon-${icon.name}`),
  ]);
  const baseItems = existing.items.filter((item) => !managedNames.has(item.name));

  const iconMotionItem: RegistryJsonItem = {
    name: 'icon-motion',
    type: 'registry:lib',
    title: 'Animated Icon Motion Hook',
    description:
      'Shared Motion v15 hook for hover/active/mount/ambient icon triggers, imperative start/stop handles, and live prefers-reduced-motion gating.',
    dependencies: ['motion'],
    registryDependencies: ['@rubric/motion'],
    files: [{ path: 'registry/default/lib/icon-motion.ts', type: 'registry:lib' }],
  };

  const iconItems: RegistryJsonItem[] = icons.map((icon) => ({
    name: `icon-${icon.name}`,
    type: 'registry:component',
    title: `${toPascalCase(icon.name)} Icon`,
    description: icon.description,
    dependencies: ['motion'],
    registryDependencies: ['@rubric/icon-motion', '@rubric/utils'],
    files: [
      {
        path: `registry/default/icons/${icon.name}.tsx`,
        type: 'registry:component',
        target: `components/rubric/icons/${icon.name}.tsx`,
      },
    ],
  }));

  const bundleItem: RegistryJsonItem = {
    name: 'icons-lucide',
    type: 'registry:component',
    title: 'Lucide Animated Icons Bundle',
    description: `Curated bundle installing all ${icons.length} Motion-animated Lucide icon components.`,
    registryDependencies: icons.map((icon) => `@rubric/icon-${icon.name}`),
    files: [],
  };

  const motionIdx = baseItems.findIndex((item) => item.name === 'motion');
  const motionPrimitivesIdx = baseItems.findIndex((item) => item.name === 'motion-primitives');
  const insertAfterIdx =
    motionIdx >= 0 && motionPrimitivesIdx === motionIdx + 1 ? motionPrimitivesIdx : motionIdx;
  const nextItems =
    insertAfterIdx >= 0
      ? [
          ...baseItems.slice(0, insertAfterIdx + 1),
          iconMotionItem,
          ...baseItems.slice(insertAfterIdx + 1),
          ...iconItems,
          bundleItem,
        ]
      : [...baseItems, iconMotionItem, ...iconItems, bundleItem];

  return { ...existing, items: nextItems };
}

function assertFileMatches(filePath: string, expected: string): void {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Icon sync drift: missing ${filePath}. Run "pnpm icons:sync".`);
  }
  const actual = fs.readFileSync(filePath, 'utf8');
  if (actual !== expected) {
    throw new Error(`Icon sync drift detected in ${filePath}. Run "pnpm icons:sync".`);
  }
}

export function syncIcons(options: SyncIconsOptions = {}): SyncIconsResult {
  const repoRoot = path.resolve(options.repoRoot ?? path.resolve(import.meta.dirname, '..'));
  const manifestPath =
    options.manifestPath ??
    path.join(repoRoot, 'node_modules', '@judexlabs', 'miter-lucide', 'dist', 'manifest.json');
  const check = options.check ?? false;

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as LucideManifest;
  const iconsDir = path.join(repoRoot, 'registry', 'default', 'icons');
  const metaPath = path.join(repoRoot, 'app', 'src', 'catalog', 'icons-meta.ts');
  const registryCatalogPath = path.join(repoRoot, 'app', 'src', 'catalog', 'icons-registry.ts');
  const registryJsonPath = path.join(repoRoot, 'registry.json');

  const expectedFiles = new Map<string, string>();
  const sortedIcons = [...manifest.icons].toSorted((a, b) => a.name.localeCompare(b.name));
  for (const icon of sortedIcons) {
    expectedFiles.set(path.join(iconsDir, `${icon.name}.tsx`), compileIconComponent(icon));
  }
  expectedFiles.set(metaPath, renderIconsMeta(manifest));
  expectedFiles.set(registryCatalogPath, renderIconsRegistry(manifest));

  const currentRegistry = JSON.parse(fs.readFileSync(registryJsonPath, 'utf8')) as RegistryJsonDoc;
  const nextRegistry = buildUpdatedRegistry(currentRegistry, manifest);

  if (check) {
    for (const [filePath, expected] of expectedFiles) {
      assertFileMatches(filePath, expected);
    }
    if (canonicalJson(currentRegistry) !== canonicalJson(nextRegistry)) {
      throw new Error(`Icon sync drift detected in ${registryJsonPath}. Run "pnpm icons:sync".`);
    }
    if (fs.existsSync(iconsDir)) {
      const expectedNames = new Set(sortedIcons.map((icon) => `${icon.name}.tsx`));
      for (const entry of fs.readdirSync(iconsDir)) {
        if (entry.endsWith('.tsx') && !expectedNames.has(entry)) {
          throw new Error(`Icon sync drift: stale file ${path.join(iconsDir, entry)}`);
        }
      }
    }
    return { count: sortedIcons.length, lucideVersion: manifest.lucideVersion };
  }

  fs.rmSync(iconsDir, { recursive: true, force: true });
  for (const [filePath, content] of expectedFiles) {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, content, 'utf8');
  }
  fs.writeFileSync(registryJsonPath, `${JSON.stringify(nextRegistry, null, 2)}\n`, 'utf8');
  return { count: sortedIcons.length, lucideVersion: manifest.lucideVersion };
}

const isEntrypoint =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isEntrypoint) {
  const check = process.argv.includes('--check');
  const result = syncIcons({ check });
  console.log(
    `[sync-icons] ${check ? 'Verified' : 'Synced'} ${result.count} Lucide motion icons (lucide-static@${result.lucideVersion}).`,
  );
}
