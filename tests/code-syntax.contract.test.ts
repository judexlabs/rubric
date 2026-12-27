import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vite-plus/test';
import { RUBRIC_TOKEN_KINDS } from '../registry/default/lib/code-tokens/types.ts';
import { compositeOver, contrastRatio, oklchToSrgb, parseOklch } from './support/oklch.ts';

type CssDeclarations = Readonly<Record<string, string>>;
type CssBlock = Readonly<
  Record<string, CssDeclarations | Readonly<Record<string, CssDeclarations>>>
>;

interface RegistryManifestItem {
  readonly name: string;
  readonly css?: CssBlock;
  readonly cssVars?: {
    readonly light?: CssDeclarations;
  };
}

interface RegistryManifest {
  readonly items: readonly RegistryManifestItem[];
}

const REPO_ROOT = path.resolve(import.meta.dirname, '..');
const REGISTRY_PATH = path.join(REPO_ROOT, 'registry.json');
const GLOBALS_CSS_PATH = path.join(REPO_ROOT, 'app', 'src', 'styles', 'globals.css');

const NON_PLAIN_KINDS = RUBRIC_TOKEN_KINDS.filter((kind) => kind !== 'plain');
const CODE_VARS = [
  '--rubric-code-bg',
  ...NON_PLAIN_KINDS.map((kind) => `--rubric-code-${kind}`),
  '--rubric-code-line-highlight',
  '--rubric-code-inserted-bg',
  '--rubric-code-deleted-bg',
] as const;

const SURFACE_OVERLAY_VARS = [
  '--rubric-code-line-highlight',
  '--rubric-code-inserted-bg',
  '--rubric-code-deleted-bg',
] as const;

function readManifest(): RegistryManifest {
  return JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8')) as RegistryManifest;
}

function getCssRule(css: CssBlock | undefined, selector: string): CssDeclarations | undefined {
  const entry = css?.[selector];
  if (entry === undefined) return undefined;
  return entry as CssDeclarations;
}

function getCssBlock(
  css: CssBlock | undefined,
  selector: string,
): Readonly<Record<string, CssDeclarations>> | undefined {
  const entry = css?.[selector];
  if (entry === undefined) return undefined;
  return entry as Readonly<Record<string, CssDeclarations>>;
}

function extractCssBlockBody(cssText: string, selectorPattern: RegExp): string {
  const match = selectorPattern.exec(cssText);
  expect(match, `expected CSS block matching ${String(selectorPattern)}`).not.toBeNull();
  const openBrace = cssText.indexOf('{', match!.index);
  expect(openBrace).toBeGreaterThan(-1);

  let depth = 0;
  for (let i = openBrace; i < cssText.length; i += 1) {
    const ch = cssText[i];
    if (ch === '{') depth += 1;
    else if (ch === '}') {
      depth -= 1;
      if (depth === 0) {
        return cssText.slice(openBrace + 1, i);
      }
    }
  }

  throw new Error(`Unclosed CSS block for ${String(selectorPattern)}`);
}

function assertHasAllCodeVars(
  rule: CssDeclarations | undefined,
  label: string,
): asserts rule is CssDeclarations {
  expect(rule, `${label} must exist`).toBeDefined();
  for (const varName of CODE_VARS) {
    expect(rule![varName], `${label} missing ${varName}`).toBeDefined();
  }
}

describe('oklch color utility', () => {
  it('parses opaque and alpha oklch values and computes exact contrast ratios', () => {
    expect(parseOklch('oklch(1 0 0)')).toEqual({ l: 1, c: 0, h: 0, alpha: 1 });
    expect(parseOklch('oklch(0.5 0.1 150 / 12%)')).toEqual({ l: 0.5, c: 0.1, h: 150, alpha: 0.12 });
    expect(parseOklch('oklch(50% 0.08 240 / 0.25)')).toEqual({
      l: 0.5,
      c: 0.08,
      h: 240,
      alpha: 0.25,
    });
    expect(parseOklch('oklch(0.8 0 none)')).toEqual({ l: 0.8, c: 0, h: 0, alpha: 1 });

    const white = oklchToSrgb(parseOklch('oklch(1 0 0)'));
    const black = oklchToSrgb(parseOklch('oklch(0 0 0)'));
    expect(contrastRatio(white, black)).toBeCloseTo(21, 3);

    const composited = compositeOver(parseOklch('oklch(0 0 0 / 50%)'), parseOklch('oklch(1 0 0)'));
    expect(composited[0]).toBeCloseTo(0.5, 4);
    expect(composited[1]).toBeCloseTo(0.5, 4);
    expect(composited[2]).toBeCloseTo(0.5, 4);

    const extreme = oklchToSrgb(parseOklch('oklch(0.95 0.4 140)'));
    for (const channel of extreme) {
      expect(channel).toBeGreaterThanOrEqual(0);
      expect(channel).toBeLessThanOrEqual(1);
    }
  });
});

describe('code syntax palette and CSS contracts', () => {
  it('defines all 18 --rubric-code-* variables in style and theme-paper for light and dark', () => {
    expect(NON_PLAIN_KINDS).toHaveLength(14);
    expect(CODE_VARS).toHaveLength(18);

    const manifest = readManifest();
    const styleCss = manifest.items.find((item) => item.name === 'style')?.css;
    const paperCss = manifest.items.find((item) => item.name === 'theme-paper')?.css;

    const styleRoot = getCssRule(styleCss, ':root');
    const styleDark = getCssRule(styleCss, '.dark');
    const styleAttrDark = getCssRule(styleCss, '[data-theme="dark"]');

    assertHasAllCodeVars(styleRoot, 'style.css[:root]');
    assertHasAllCodeVars(styleDark, 'style.css[.dark]');
    assertHasAllCodeVars(styleAttrDark, 'style.css[[data-theme="dark"]]');

    const paperRoot = getCssRule(paperCss, ':root');
    const paperDark = getCssRule(paperCss, '.dark');
    const paperAttrDark = getCssRule(paperCss, '[data-theme="dark"]');

    assertHasAllCodeVars(paperRoot, 'theme-paper.css[:root]');
    assertHasAllCodeVars(paperDark, 'theme-paper.css[.dark]');
    assertHasAllCodeVars(paperAttrDark, 'theme-paper.css[[data-theme="dark"]]');

    for (const varName of CODE_VARS) {
      expect(styleDark[varName], `style ${varName} dark mismatch`).toBe(styleAttrDark[varName]);
      expect(paperDark[varName], `paper ${varName} dark mismatch`).toBe(paperAttrDark[varName]);
    }
  });

  it('meets WCAG AA (>= 4.5:1) for all 14 kinds against code bg and composited overlays across 4 themes', () => {
    const manifest = readManifest();
    const styleCss = manifest.items.find((item) => item.name === 'style')?.css;
    const paperCss = manifest.items.find((item) => item.name === 'theme-paper')?.css;

    const palettes = [
      { label: 'neutral-light', vars: getCssRule(styleCss, ':root') },
      { label: 'neutral-dark', vars: getCssRule(styleCss, '.dark') },
      { label: 'paper-light', vars: getCssRule(paperCss, ':root') },
      { label: 'paper-dark', vars: getCssRule(paperCss, '.dark') },
    ] as const;

    for (const palette of palettes) {
      const vars = palette.vars;
      assertHasAllCodeVars(vars, palette.label);
      const bgColor = parseOklch(vars['--rubric-code-bg'] ?? '');
      expect(bgColor.alpha, `${palette.label} --rubric-code-bg must be opaque`).toBe(1);

      const surfaces = [
        { name: '--rubric-code-bg', rgb: oklchToSrgb(bgColor) },
        ...SURFACE_OVERLAY_VARS.map((overlayVar) => ({
          name: `${overlayVar} over bg`,
          rgb: compositeOver(parseOklch(vars[overlayVar] ?? ''), bgColor),
        })),
      ];

      for (const kind of NON_PLAIN_KINDS) {
        const fgColor = parseOklch(vars[`--rubric-code-${kind}`] ?? '');
        expect(fgColor.alpha, `${palette.label} ${kind} must be opaque`).toBe(1);
        const fgRgb = oklchToSrgb(fgColor);

        for (const surface of surfaces) {
          const ratio = contrastRatio(fgRgb, surface.rgb);
          expect(
            ratio,
            `${palette.label} .rc-${kind} on ${surface.name} contrast ${ratio.toFixed(2)}:1 < 4.5:1`,
          ).toBeGreaterThanOrEqual(4.5);
        }
      }
    }
  });

  it('defines .rc-* rules, line layout, line numbers, forced-colors, and preserves .shiki rules', () => {
    const manifest = readManifest();
    const styleCss = manifest.items.find((item) => item.name === 'style')?.css;
    const components = getCssBlock(styleCss, '@layer components');

    expect(components, 'style.css[@layer components] must exist').toBeDefined();

    expect(components!['.shiki, .shiki span']?.['color']).toBe('var(--shiki-light)');
    expect(
      components![
        '.dark .shiki, .dark .shiki span, [data-theme="dark"] .shiki, [data-theme="dark"] .shiki span'
      ]?.['color'],
    ).toBe('var(--shiki-dark)');

    expect(components!['.rc-comment']?.['font-style']).toBe('italic');
    for (const kind of NON_PLAIN_KINDS) {
      expect(components![`.rc-${kind}`]?.['color'], `.rc-${kind} must map to variable`).toBe(
        `var(--rubric-code-${kind})`,
      );
    }

    const entries = Object.entries(components!);
    const hasFullWidthLine = entries.some(
      ([selector, decls]) =>
        selector.includes('[data-line]') &&
        !selector.includes('::before') &&
        decls['display'] === 'inline-block' &&
        decls['min-width'] === '100%' &&
        typeof decls['min-height'] === 'string',
    );
    expect(
      hasFullWidthLine,
      '[data-line] must span full width and preserve empty-line height',
    ).toBe(true);

    const hasHighlighted = entries.some(
      ([selector, decls]) =>
        selector.includes('[data-highlighted]') &&
        decls['background-color'] === 'var(--rubric-code-line-highlight)',
    );
    expect(hasHighlighted, '[data-highlighted] must apply --rubric-code-line-highlight').toBe(true);

    const hasInsertedBg = entries.some(
      ([selector, decls]) =>
        selector.includes(':has(.rc-inserted)') &&
        decls['background-color'] === 'var(--rubric-code-inserted-bg)',
    );
    expect(hasInsertedBg, ':has(.rc-inserted) must apply --rubric-code-inserted-bg').toBe(true);

    const hasDeletedBg = entries.some(
      ([selector, decls]) =>
        selector.includes(':has(.rc-deleted)') &&
        decls['background-color'] === 'var(--rubric-code-deleted-bg)',
    );
    expect(hasDeletedBg, ':has(.rc-deleted) must apply --rubric-code-deleted-bg').toBe(true);

    const hasCounterReset = entries.some(
      ([selector, decls]) =>
        selector.includes('pre[data-line-numbers]') && typeof decls['counter-reset'] === 'string',
    );
    expect(hasCounterReset, 'pre[data-line-numbers] must reset a CSS counter').toBe(true);

    const hasLineNumberPseudo = entries.some(
      ([selector, decls]) =>
        selector.includes('pre[data-line-numbers]') &&
        selector.includes('[data-line]::before') &&
        decls['user-select'] === 'none' &&
        decls['color'] === 'var(--muted-foreground)' &&
        typeof decls['content'] === 'string' &&
        decls['content'].includes('counter('),
    );
    expect(
      hasLineNumberPseudo,
      'pre[data-line-numbers] [data-line]::before must render unselectable muted counter',
    ).toBe(true);

    const forcedColors = components!['@media (forced-colors: active)'] as
      | Readonly<Record<string, CssDeclarations>>
      | undefined;
    expect(forcedColors, '@media (forced-colors: active) must exist').toBeDefined();

    const forcedEntries = Object.entries(forcedColors!);
    for (const kind of NON_PLAIN_KINDS) {
      const covered = forcedEntries.some(
        ([selector, decls]) => selector.includes(`.rc-${kind}`) && decls['color'] === 'CanvasText',
      );
      expect(covered, `forced-colors must set .rc-${kind} to CanvasText`).toBe(true);
    }

    const clearsLineBackgrounds = forcedEntries.some(
      ([selector, decls]) =>
        selector.includes('[data-highlighted]') &&
        selector.includes(':has(.rc-inserted)') &&
        selector.includes(':has(.rc-deleted)') &&
        decls['background-color'] === 'transparent',
    );
    expect(clearsLineBackgrounds, 'forced-colors must clear line backgrounds').toBe(true);
  });

  it('mirrors all style and theme-paper variables and component rules in app/src/styles/globals.css', () => {
    const manifest = readManifest();
    const styleCss = manifest.items.find((item) => item.name === 'style')?.css;
    const paperCss = manifest.items.find((item) => item.name === 'theme-paper')?.css;
    const globalsCss = fs.readFileSync(GLOBALS_CSS_PATH, 'utf8');

    const styleRoot = getCssRule(styleCss, ':root');
    const styleDark = getCssRule(styleCss, '.dark');
    const paperRoot = getCssRule(paperCss, ':root');
    const paperDark = getCssRule(paperCss, '.dark');

    assertHasAllCodeVars(styleRoot, 'style.css[:root]');
    assertHasAllCodeVars(styleDark, 'style.css[.dark]');
    assertHasAllCodeVars(paperRoot, 'theme-paper.css[:root]');
    assertHasAllCodeVars(paperDark, 'theme-paper.css[.dark]');

    const rootBlock = extractCssBlockBody(globalsCss, /^:root\s*\{/m);
    const darkBlock = extractCssBlockBody(globalsCss, /^\.dark,\s*\[data-theme='dark'\]\s*\{/m);
    const paperLightBlock = extractCssBlockBody(globalsCss, /^\[data-preset='paper'\]\s*\{/m);
    const paperDarkBlock = extractCssBlockBody(
      globalsCss,
      /^\.dark\[data-preset='paper'\],\s*\[data-theme='dark'\]\[data-preset='paper'\]\s*\{/m,
    );

    for (const [name, value] of Object.entries(styleRoot)) {
      expect(rootBlock, `globals.css :root missing ${name}: ${value};`).toContain(
        `${name}: ${value};`,
      );
    }
    for (const [name, value] of Object.entries(styleDark)) {
      expect(darkBlock, `globals.css .dark missing ${name}: ${value};`).toContain(
        `${name}: ${value};`,
      );
    }
    for (const [name, value] of Object.entries(paperRoot)) {
      expect(paperLightBlock, `globals.css paper light missing ${name}: ${value};`).toContain(
        `${name}: ${value};`,
      );
    }
    for (const [name, value] of Object.entries(paperDark)) {
      expect(paperDarkBlock, `globals.css paper dark missing ${name}: ${value};`).toContain(
        `${name}: ${value};`,
      );
    }

    const componentsBlock = extractCssBlockBody(globalsCss, /^@layer components\s*\{/m);
    expect(componentsBlock).toContain('.shiki,');
    expect(componentsBlock).toContain('.rc-comment');
    expect(componentsBlock).toContain('font-style: italic;');
    for (const kind of NON_PLAIN_KINDS) {
      expect(componentsBlock).toContain(`.rc-${kind}`);
      expect(componentsBlock).toContain(`var(--rubric-code-${kind})`);
    }
    expect(componentsBlock).toContain('[data-line]');
    expect(componentsBlock).toContain('[data-highlighted]');
    expect(componentsBlock).toContain(':has(.rc-inserted)');
    expect(componentsBlock).toContain(':has(.rc-deleted)');
    expect(componentsBlock).toContain('pre[data-line-numbers]');
    expect(componentsBlock).toContain('@media (forced-colors: active)');
    expect(componentsBlock).toContain('CanvasText');
  });

  it('defines base cursor rules and pre[data-wrap] rules in style and globals.css', () => {
    const manifest = readManifest();
    const styleCss = manifest.items.find((item) => item.name === 'style')?.css;
    const base = getCssBlock(styleCss, '@layer base');
    const components = getCssBlock(styleCss, '@layer components');
    const globalsCss = fs.readFileSync(GLOBALS_CSS_PATH, 'utf8');

    expect(base, 'style.css[@layer base] must exist').toBeDefined();
    expect(
      base![
        'button:not(:disabled):not([aria-disabled="true"]), [role="button"]:not(:disabled):not([aria-disabled="true"]), summary'
      ]?.['cursor'],
    ).toBe('pointer');
    expect(
      base![
        'button:disabled, button[aria-disabled="true"], [role="button"]:disabled, [role="button"][aria-disabled="true"]'
      ]?.['cursor'],
    ).toBe('not-allowed');

    expect(components, 'style.css[@layer components] must exist').toBeDefined();
    expect(components!['pre[data-wrap]']?.['white-space']).toBe('pre-wrap');
    expect(components!['pre[data-wrap]']?.['overflow-wrap']).toBe('anywhere');
    expect(components!['pre[data-wrap] code:has(> [data-line])']?.['width']).toBe('100%');
    expect(components!['pre[data-wrap] [data-line]']?.['width']).toBe('100%');
    expect(
      components!['pre[data-wrap][data-line-numbers] [data-line]']?.['padding-inline-start'],
    ).toBe('3.25rem');
    expect(components!['pre[data-wrap][data-line-numbers] [data-line]::before']?.['position']).toBe(
      'absolute',
    );
    expect(components!['pre[data-wrap][data-line-numbers] [data-line]::before']?.['width']).toBe(
      '2.25rem',
    );

    const baseBlock = extractCssBlockBody(globalsCss, /^@layer base\s*\{/m);
    expect(baseBlock).toContain("button:not(:disabled):not([aria-disabled='true'])");
    expect(baseBlock).toContain('cursor: pointer;');
    expect(baseBlock).toContain('button:disabled');
    expect(baseBlock).toContain('cursor: not-allowed;');

    const componentsBlock = extractCssBlockBody(globalsCss, /^@layer components\s*\{/m);
    expect(componentsBlock).toContain('pre[data-wrap]');
    expect(componentsBlock).toContain('white-space: pre-wrap;');
    expect(componentsBlock).toContain('overflow-wrap: anywhere;');
    expect(componentsBlock).toContain('pre[data-wrap] code:has(> [data-line])');
    expect(componentsBlock).toContain('pre[data-wrap][data-line-numbers] [data-line]');
    expect(componentsBlock).toContain('padding-inline-start: 3.25rem;');
  });

  it("places [data-theme='light'] before [data-preset='paper'] and mirrors :root code and semantic tokens verbatim", () => {
    const manifest = readManifest();
    const styleItem = manifest.items.find((item) => item.name === 'style');
    const styleRoot = getCssRule(styleItem?.css, ':root');
    const styleLightVars = styleItem?.cssVars?.light;
    const globalsCss = fs.readFileSync(GLOBALS_CSS_PATH, 'utf8');

    assertHasAllCodeVars(styleRoot, 'style.css[:root]');
    expect(styleLightVars, 'style.cssVars.light must exist').toBeDefined();

    const lightMatch = /^\[data-theme='light'\]\s*\{/m.exec(globalsCss);
    const paperMatch = /^\[data-preset='paper'\]\s*\{/m.exec(globalsCss);
    expect(lightMatch, "[data-theme='light'] block must exist in globals.css").not.toBeNull();
    expect(paperMatch, "[data-preset='paper'] block must exist in globals.css").not.toBeNull();
    expect(
      lightMatch!.index,
      "[data-theme='light'] must appear before [data-preset='paper']",
    ).toBeLessThan(paperMatch!.index);

    const lightResetBlock = extractCssBlockBody(globalsCss, /^\[data-theme='light'\]\s*\{/m);
    for (const [name, value] of Object.entries(styleRoot)) {
      expect(lightResetBlock, `[data-theme='light'] missing ${name}: ${value};`).toContain(
        `${name}: ${value};`,
      );
    }

    for (const [name, value] of Object.entries(styleLightVars!)) {
      if (name === 'radius' || name.startsWith('control-h-')) {
        continue;
      }
      expect(lightResetBlock, `[data-theme='light'] missing --${name}: ${value};`).toContain(
        `--${name}: ${value};`,
      );
    }
  });
});
