import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { LucideManifest } from '@judexlabs/miter-lucide';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { compileIconComponent, syncIcons } from '../scripts/sync-icons.ts';

const REPO_ROOT = path.resolve(import.meta.dirname, '..');
const MANIFEST_PATH = path.join(
  REPO_ROOT,
  'node_modules',
  '@judexlabs',
  'miter-lucide',
  'dist',
  'manifest.json',
);

const tempDirs: string[] = [];

function makeTempDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rubric-icons-sync-test-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir !== undefined) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('sync-icons compiler & drift guard', () => {
  it('compiles volume-2, trash, bell, and loader-circle with exact Motion v15 contracts', () => {
    const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8')) as LucideManifest;
    const byName = new Map(manifest.icons.map((icon) => [icon.name, icon]));

    const volume2 = compileIconComponent(byName.get('volume-2')!);
    expect(volume2).toContain('1 0.41l3.38');
    expect(volume2).not.toContain('10.41l3.38');
    expect(volume2).toContain('duration: 0.505');
    expect(volume2).toContain('times: [0, 0.1683, 0.5842, 1]');
    expect(volume2).not.toContain('delay:');

    const trash = compileIconComponent(byName.get('trash')!);
    expect(trash).toContain("originX: '4.5px', originY: '6px', transformBox: 'view-box'");
    expect(trash).toContain('export { TrashIcon as Trash2Icon };');
    expect(trash).not.toContain('transformOrigin');

    const bell = compileIconComponent(byName.get('bell')!);
    expect(bell).toContain('originX: 0.5, originY: 0.08');
    expect(bell).not.toContain('transformOrigin');

    const loader = compileIconComponent(byName.get('loader-circle')!);
    expect(loader).toContain("defaultTrigger: 'ambient'");
    expect(loader).toContain('repeat: Infinity');
  });

  it('passes --check on the real repository and detects drift in a temp copy', () => {
    const verified = syncIcons({ repoRoot: REPO_ROOT, check: true });
    expect(verified.count).toBe(32);

    const tmpRoot = makeTempDir();
    fs.writeFileSync(path.join(tmpRoot, 'registry.json'), '{"name":"rubric","items":[]}\n', 'utf8');
    syncIcons({ repoRoot: tmpRoot, manifestPath: MANIFEST_PATH, check: false });
    expect(() =>
      syncIcons({ repoRoot: tmpRoot, manifestPath: MANIFEST_PATH, check: true }),
    ).not.toThrow();

    fs.appendFileSync(path.join(tmpRoot, 'registry', 'default', 'icons', 'bell.tsx'), '\n', 'utf8');
    expect(() =>
      syncIcons({ repoRoot: tmpRoot, manifestPath: MANIFEST_PATH, check: true }),
    ).toThrow(/drift/i);
  });

  it('contains zero @judexlabs/miter runtime imports across generated files and catalogs', () => {
    const iconsDir = path.join(REPO_ROOT, 'registry', 'default', 'icons');
    const files = [
      path.join(REPO_ROOT, 'registry', 'default', 'lib', 'icon-motion.ts'),
      path.join(REPO_ROOT, 'app', 'src', 'catalog', 'icons-meta.ts'),
      path.join(REPO_ROOT, 'app', 'src', 'catalog', 'icons-registry.ts'),
      ...fs
        .readdirSync(iconsDir)
        .filter((file) => file.endsWith('.tsx'))
        .map((file) => path.join(iconsDir, file)),
    ];

    for (const filePath of files) {
      const content = fs.readFileSync(filePath, 'utf8');
      expect(content, `Unexpected miter import in ${filePath}`).not.toContain('@judexlabs/miter');
    }
  });
});
