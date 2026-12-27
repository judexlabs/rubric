import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vite-plus/test';
import { contrastRatio, oklchToSrgb, parseOklch } from './support/oklch.ts';

interface RegistryManifestItem {
  readonly name: string;
  readonly cssVars?: {
    readonly light?: Readonly<Record<string, string>>;
    readonly dark?: Readonly<Record<string, string>>;
  };
}

interface RegistryManifest {
  readonly items: readonly RegistryManifestItem[];
}

const REPO_ROOT = path.resolve(import.meta.dirname, '..');
const REGISTRY_PATH = path.join(REPO_ROOT, 'registry.json');
const CHART_KEYS = ['chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5'] as const;

describe('chart OKLCH series tokens contrast contract', () => {
  it('defines --chart-1..5 in style and theme-paper with >= 3.0:1 contrast over background and card', () => {
    const manifest = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8')) as RegistryManifest;
    const style = manifest.items.find((item) => item.name === 'style');
    const paper = manifest.items.find((item) => item.name === 'theme-paper');

    const palettes = [
      { label: 'neutral-light', vars: style?.cssVars?.light },
      { label: 'neutral-dark', vars: style?.cssVars?.dark },
      {
        label: 'paper-light',
        vars: { ...style?.cssVars?.light, ...paper?.cssVars?.light },
      },
      {
        label: 'paper-dark',
        vars: { ...style?.cssVars?.dark, ...paper?.cssVars?.dark },
      },
    ] as const;

    for (const palette of palettes) {
      const vars = palette.vars;
      expect(vars, `${palette.label} vars must exist`).toBeDefined();
      const bg = oklchToSrgb(parseOklch(vars?.['background'] ?? ''));
      const card = oklchToSrgb(parseOklch(vars?.['card'] ?? ''));

      for (const key of CHART_KEYS) {
        const raw = vars?.[key];
        expect(raw, `${palette.label} missing ${key}`).toBeDefined();
        const seriesRgb = oklchToSrgb(parseOklch(raw ?? ''));
        const bgRatio = contrastRatio(seriesRgb, bg);
        const cardRatio = contrastRatio(seriesRgb, card);
        expect(
          bgRatio,
          `${palette.label} ${key} on background contrast ${bgRatio.toFixed(2)}:1 < 3.0:1`,
        ).toBeGreaterThanOrEqual(3.0);
        expect(
          cardRatio,
          `${palette.label} ${key} on card contrast ${cardRatio.toFixed(2)}:1 < 3.0:1`,
        ).toBeGreaterThanOrEqual(3.0);
      }
    }
  });
});
