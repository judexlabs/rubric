import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

interface FixtureSpec {
  readonly name: string;
  readonly rsc: boolean;
  readonly uiAlias: string;
  readonly libAlias: string;
  readonly utilsAlias: string;
  readonly tsPaths: Readonly<Record<string, readonly string[]>>;
  readonly viteAliases: readonly { readonly find: string; readonly target: string }[];
  readonly expectedPaths: readonly string[];
  readonly precreateUtilsPath?: string;
  readonly expectedImportSnippets: readonly { readonly file: string; readonly snippet: string }[];
  readonly forbiddenImportPrefixes?: readonly string[];
}

interface PackageJsonLite {
  readonly dependencies?: Readonly<Record<string, string>>;
  readonly devDependencies?: Readonly<Record<string, string>>;
}

const REPO_ROOT = path.resolve(import.meta.dirname, '..');
const REGISTRY_OUT_DIR = path.join(REPO_ROOT, 'app', 'public', 'r');
const SHADCN_BIN = path.join(REPO_ROOT, 'node_modules', '.bin', 'shadcn');
const TSC_BIN = path.join(REPO_ROOT, 'node_modules', '.bin', 'tsc');
const VITE_BIN = path.join(REPO_ROOT, 'node_modules', '.bin', 'vite');

const FIXTURES: readonly FixtureSpec[] = [
  {
    name: 'fixture-a-default',
    rsc: false,
    uiAlias: '@/components/ui',
    libAlias: '@/lib',
    utilsAlias: '@/lib/utils',
    tsPaths: { '@/*': ['./src/*'] },
    viteAliases: [{ find: '@', target: 'src' }],
    expectedPaths: [
      'src/components/ui/button.tsx',
      'src/lib/utils.ts',
      'src/components/rubric/docs/docs-layout.tsx',
    ],
    expectedImportSnippets: [
      { file: 'src/components/ui/button.tsx', snippet: "from '@/lib/utils'" },
      {
        file: 'src/components/rubric/docs/docs-layout.tsx',
        snippet: "from '@/components/ui/button'",
      },
    ],
  },
  {
    name: 'fixture-b-custom-aliases',
    rsc: true,
    uiAlias: '@/ui',
    libAlias: '@/shared',
    utilsAlias: '@/shared/cn',
    // WHY: shadcn@4.24.1 requires a @/* catch-all in TS 7 paths (no baseUrl) to avoid writing literal ./@/ dirs.
    tsPaths: {
      '@/ui/*': ['./src/ui/*'],
      '@/shared/cn': ['./src/shared/cn.ts'],
      '@/shared/*': ['./src/shared/*'],
      '@/components/*': ['./src/components/*'],
      '@/*': ['./src/*'],
    },
    viteAliases: [
      { find: '@/ui', target: 'src/ui' },
      { find: '@/shared/cn', target: 'src/shared/cn.ts' },
      { find: '@/shared', target: 'src/shared' },
      { find: '@/components', target: 'src/components' },
    ],
    expectedPaths: [
      'src/ui/button.tsx',
      // WHY: Verified shadcn@4.24.1 placement: registry:lib utils.ts lands at <aliases.lib>/utils.ts even when aliases.utils is @/shared/cn.
      'src/shared/utils.ts',
      'src/shared/motion.ts',
      'src/shared/theme.ts',
      'src/components/rubric/docs/docs-layout.tsx',
    ],
    // WHY: shadcn@4.24.1 places registry:lib utils.ts under aliases.lib while rewriting imports to aliases.utils.
    precreateUtilsPath: 'src/shared/cn.ts',
    expectedImportSnippets: [
      { file: 'src/ui/button.tsx', snippet: "from '@/shared/cn'" },
      { file: 'src/components/rubric/docs/docs-layout.tsx', snippet: "from '@/ui/button'" },
      {
        file: 'src/components/rubric/docs/docs-search-dialog.tsx',
        snippet: "from '@/shared/motion'",
      },
    ],
    forbiddenImportPrefixes: ['@/lib/', '@/components/ui/'],
  },
];

function startRegistryServer(rootDir: string): Promise<{
  readonly server: http.Server;
  readonly baseUrl: string;
}> {
  const resolvedRoot = path.resolve(rootDir);
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const requestUrl = new URL(req.url ?? '/', 'http://127.0.0.1');
      const pathname = decodeURIComponent(requestUrl.pathname).replace(/^\/+/, '');
      const candidate = path.resolve(resolvedRoot, pathname);
      if (candidate !== resolvedRoot && !candidate.startsWith(`${resolvedRoot}${path.sep}`)) {
        res.writeHead(403, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ error: 'Forbidden' }));
        return;
      }
      if (!fs.existsSync(candidate) || !fs.statSync(candidate).isFile()) {
        res.writeHead(404, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ error: 'Not found' }));
        return;
      }
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
      res.end(fs.readFileSync(candidate));
    });
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      if (address === null || typeof address === 'string') {
        reject(new Error('Failed to bind local registry server to TCP port.'));
        return;
      }
      resolve({ server, baseUrl: `http://127.0.0.1:${address.port}` });
    });
  });
}

function closeServer(server: http.Server): Promise<void> {
  return new Promise((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
}

function runStep(
  label: string,
  command: string,
  args: readonly string[],
  cwd: string,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: { ...process.env, CI: 'true', NO_COLOR: '1' },
    });
    let stdout = '';
    let stderr = '';
    child.stdout?.on('data', (chunk: Buffer) => {
      stdout += chunk.toString('utf8');
    });
    child.stderr?.on('data', (chunk: Buffer) => {
      stderr += chunk.toString('utf8');
    });
    child.once('error', (error) => {
      reject(new Error(`Step failed: ${label} (${error.message})`));
    });
    child.once('close', (code) => {
      if (code !== 0) {
        const parts = [
          `Step failed: ${label}`,
          `Command: ${command} ${args.join(' ')}`,
          `Exit code: ${String(code)}`,
          stdout.trim() ? `--- stdout ---\n${stdout.trim()}` : '',
          stderr.trim() ? `--- stderr ---\n${stderr.trim()}` : '',
        ].filter(Boolean);
        reject(new Error(parts.join('\n')));
        return;
      }
      resolve();
    });
  });
}

function writeJson(filePath: string, value: unknown): void {
  fs.writeFileSync(filePath, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

function buildSmokeAppSource(uiAlias: string): string {
  return [
    "import type { ReactElement } from 'react';",
    "import { Callout } from '@/components/rubric/docs/callout';",
    "import { CodeBlock } from '@/components/rubric/docs/code-block';",
    "import { DocsLayout } from '@/components/rubric/docs/docs-layout';",
    "import { DocsSearchDialog } from '@/components/rubric/docs/docs-search-dialog';",
    "import { DocsTabItem, DocsTabs } from '@/components/rubric/docs/docs-tabs';",
    "import { Steps } from '@/components/rubric/docs/steps';",
    "import { ThemeSwitcher } from '@/components/rubric/docs/theme-switcher';",
    `import { Badge } from '${uiAlias}/badge';`,
    `import { Button } from '${uiAlias}/button';`,
    `import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '${uiAlias}/dialog';`,
    `import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '${uiAlias}/sheet';`,
    `import { Tabs, TabsContent, TabsList, TabsTrigger } from '${uiAlias}/tabs';`,
    'export function SmokeApp(): ReactElement {',
    '  return (',
    '    <DocsLayout title="Smoke" description="Fixture" toc={[{ id: "install", text: "Install", depth: 2 }]} sidebar={<div>Nav</div>}>',
    '      <div className="rubric-prose flex flex-col gap-4">',
    '        <Badge>Ready</Badge>',
    '        <Button className="h-[var(--control-h-md)] bg-destructive text-destructive-foreground">Action</Button>',
    '        <ThemeSwitcher value="system" onValueChange={() => {}} />',
    '        <Callout type="tip" title="Installed">Tokens resolved.</Callout>',
    '        <CodeBlock data-title="example.ts" data-lang="ts"><code className="language-ts">export const ok = true;</code></CodeBlock>',
    '        <Steps><ol><li>Style</li><li>Components</li></ol></Steps>',
    '        <DocsTabs items={[{ value: "pnpm", label: "pnpm" }]}><DocsTabItem value="pnpm">pnpm add @base-ui/react</DocsTabItem></DocsTabs>',
    '        <Tabs defaultValue="one"><TabsList><TabsTrigger value="one">One</TabsTrigger></TabsList><TabsContent value="one">Panel</TabsContent></Tabs>',
    '        <Dialog><DialogTrigger render={<Button variant="outline" />}>Dialog</DialogTrigger><DialogContent><DialogTitle>D</DialogTitle><DialogDescription>Body</DialogDescription></DialogContent></Dialog>',
    '        <Sheet><SheetTrigger render={<Button variant="outline" />}>Sheet</SheetTrigger><SheetContent><SheetTitle>S</SheetTitle></SheetContent></Sheet>',
    '        <DocsSearchDialog open={false} onOpenChange={() => {}} onSearch={async () => []} />',
    '      </div>',
    '    </DocsLayout>',
    '  );',
    '}',
    '',
  ].join('\n');
}

function writeFixtureScaffold(
  fixtureDir: string,
  fixture: FixtureSpec,
  registryBaseUrl: string,
  rootPkg: PackageJsonLite,
): void {
  const deps = rootPkg.dependencies ?? {};
  const devDeps = rootPkg.devDependencies ?? {};
  fs.mkdirSync(path.join(fixtureDir, 'src', 'styles'), { recursive: true });
  fs.symlinkSync(path.join(REPO_ROOT, 'node_modules'), path.join(fixtureDir, 'node_modules'));

  writeJson(path.join(fixtureDir, 'package.json'), {
    name: fixture.name,
    private: true,
    type: 'module',
    scripts: { typecheck: 'tsc --noEmit', build: 'vite build' },
    dependencies: {
      '@base-ui/react': deps['@base-ui/react'] ?? '^1.10.0',
      'class-variance-authority': deps['class-variance-authority'] ?? '^0.7.1',
      clsx: deps['clsx'] ?? '^2.1.1',
      'lucide-react': deps['lucide-react'] ?? '^1.94.0',
      motion: deps['motion'] ?? '^15.0.3',
      react: deps['react'] ?? '^19.3.1',
      'react-dom': deps['react-dom'] ?? '^19.3.1',
      'tailwind-merge': deps['tailwind-merge'] ?? '^3.7.3',
    },
    devDependencies: {
      '@tailwindcss/vite': devDeps['@tailwindcss/vite'] ?? '^4.3.5',
      '@types/node': devDeps['@types/node'] ?? '^26.6.12',
      '@types/react': devDeps['@types/react'] ?? '^19.3.4',
      '@types/react-dom': devDeps['@types/react-dom'] ?? '^19.3.0',
      '@vitejs/plugin-react': devDeps['@vitejs/plugin-react'] ?? '^6.3.1',
      tailwindcss: devDeps['tailwindcss'] ?? '^4.3.5',
      typescript: devDeps['typescript'] ?? '^7.1.2',
    },
  });

  writeJson(path.join(fixtureDir, 'components.json'), {
    $schema: 'https://ui.shadcn.com/schema/registry.json',
    style: 'base-nova',
    rsc: fixture.rsc,
    tsx: true,
    tailwind: {
      config: '',
      css: 'src/styles/globals.css',
      baseColor: 'neutral',
      cssVariables: true,
      prefix: '',
    },
    iconLibrary: 'lucide',
    rtl: false,
    aliases: {
      components: '@/components',
      utils: fixture.utilsAlias,
      ui: fixture.uiAlias,
      lib: fixture.libAlias,
      hooks: '@/hooks',
    },
    registries: { '@rubric': `${registryBaseUrl}/{name}.json` },
  });

  writeJson(path.join(fixtureDir, 'tsconfig.json'), {
    compilerOptions: {
      target: 'ES2023',
      module: 'ESNext',
      moduleResolution: 'bundler',
      lib: ['ES2023', 'DOM', 'DOM.Iterable'],
      jsx: 'react-jsx',
      jsxImportSource: 'react',
      types: ['node'],
      strict: true,
      noUncheckedIndexedAccess: true,
      noEmit: true,
      isolatedModules: true,
      verbatimModuleSyntax: true,
      skipLibCheck: true,
      paths: fixture.tsPaths,
    },
    include: ['src/**/*.ts', 'src/**/*.tsx'],
  });

  const aliasEntries = fixture.viteAliases
    .map((e) => `      '${e.find}': path.resolve(import.meta.dirname, '${e.target}'),`)
    .join('\n');
  fs.writeFileSync(
    path.join(fixtureDir, 'vite.config.ts'),
    `import path from 'node:path';\nimport tailwindcss from '@tailwindcss/vite';\nimport react from '@vitejs/plugin-react';\nexport default {\n  plugins: [react(), tailwindcss()],\n  resolve: {\n    alias: {\n${aliasEntries}\n    },\n  },\n  build: { outDir: 'dist', emptyOutDir: true },\n};\n`,
    'utf8',
  );
  fs.writeFileSync(
    path.join(fixtureDir, 'index.html'),
    `<!doctype html><html lang="en"><head><meta charset="UTF-8" /><title>${fixture.name}</title></head><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>\n`,
    'utf8',
  );
  fs.writeFileSync(
    path.join(fixtureDir, 'src', 'vite-env.d.ts'),
    "declare module '*.css';\n",
    'utf8',
  );
  fs.writeFileSync(
    path.join(fixtureDir, 'src', 'styles', 'globals.css'),
    "@import 'tailwindcss';\n",
    'utf8',
  );
  fs.writeFileSync(
    path.join(fixtureDir, 'src', 'main.tsx'),
    "import { StrictMode } from 'react';\nimport { createRoot } from 'react-dom/client';\nimport { SmokeApp } from './SmokeApp';\nimport './styles/globals.css';\nconst rootEl = document.getElementById('root');\nif (rootEl !== null) createRoot(rootEl).render(<StrictMode><SmokeApp /></StrictMode>);\n",
    'utf8',
  );
  fs.writeFileSync(
    path.join(fixtureDir, 'src', 'SmokeApp.tsx'),
    buildSmokeAppSource(fixture.uiAlias),
    'utf8',
  );

  if (fixture.precreateUtilsPath !== undefined) {
    const utilsAbsPath = path.join(fixtureDir, fixture.precreateUtilsPath);
    fs.mkdirSync(path.dirname(utilsAbsPath), { recursive: true });
    // WHY: Realistic pre-existing custom cn module matching aliases.utils when it differs from <aliases.lib>/utils.
    fs.writeFileSync(
      utilsAbsPath,
      "import { clsx, type ClassValue } from 'clsx';\nimport { twMerge } from 'tailwind-merge';\nexport function cn(...inputs: ClassValue[]): string { return twMerge(clsx(inputs)); }\n",
      'utf8',
    );
  }
}

function assertNoStrayImports(dirPath: string, prefixes: readonly string[], label: string): void {
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const absPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      assertNoStrayImports(absPath, prefixes, label);
    } else if (entry.isFile() && /\.(?:ts|tsx)$/.test(entry.name)) {
      const content = fs.readFileSync(absPath, 'utf8');
      for (const prefix of prefixes) {
        if (content.includes(`'${prefix}`) || content.includes(`"${prefix}`)) {
          throw new Error(`[${label}] Unrewritten import prefix "${prefix}" in ${absPath}.`);
        }
      }
    }
  }
}

function assertEmittedCss(fixtureDir: string, fixtureName: string): number {
  const assetsDir = path.join(fixtureDir, 'dist', 'assets');
  const cssFiles = fs.existsSync(assetsDir)
    ? fs.readdirSync(assetsDir).filter((file) => file.endsWith('.css'))
    : [];
  if (cssFiles.length === 0) {
    throw new Error(`[${fixtureName}] No emitted CSS files found in dist/assets/.`);
  }
  const combined = cssFiles
    .map((file) => fs.readFileSync(path.join(assetsDir, file), 'utf8'))
    .join('\n');
  for (const token of [
    '--destructive',
    '--control-h-md',
    '.rubric-prose',
    'prefers-reduced-motion',
  ]) {
    if (!combined.includes(token)) {
      throw new Error(`[${fixtureName}] Emitted CSS missing "${token}".`);
    }
  }
  return Buffer.byteLength(combined, 'utf8');
}

async function verifyFixture(
  tempRoot: string,
  fixture: FixtureSpec,
  registryBaseUrl: string,
  rootPkg: PackageJsonLite,
  installItems: readonly string[],
): Promise<void> {
  const fixtureDir = path.join(tempRoot, fixture.name);
  writeFixtureScaffold(fixtureDir, fixture, registryBaseUrl, rootPkg);

  console.log(`[${fixture.name}] Installing ${installItems.length} registry items via shadcn...`);
  await runStep(
    `${fixture.name}: shadcn add`,
    SHADCN_BIN,
    ['add', '--yes', '--overwrite', '-c', fixtureDir, ...installItems],
    fixtureDir,
  );
  if (fs.existsSync(path.join(fixtureDir, '@'))) {
    throw new Error(`[${fixture.name}] shadcn wrote a literal "@/" directory.`);
  }
  for (const rel of fixture.expectedPaths) {
    if (!fs.existsSync(path.join(fixtureDir, rel))) {
      throw new Error(`[${fixture.name}] Expected installed file missing: ${rel}`);
    }
  }
  for (const check of fixture.expectedImportSnippets) {
    const content = fs.readFileSync(path.join(fixtureDir, check.file), 'utf8');
    if (!content.includes(check.snippet)) {
      throw new Error(`[${fixture.name}] Expected "${check.snippet}" in ${check.file}.`);
    }
  }
  if (fixture.forbiddenImportPrefixes !== undefined) {
    assertNoStrayImports(
      path.join(fixtureDir, 'src'),
      fixture.forbiddenImportPrefixes,
      fixture.name,
    );
  }
  console.log(`[${fixture.name}] Running TypeScript 7 typecheck (tsc --noEmit)...`);
  await runStep(`${fixture.name}: tsc --noEmit`, TSC_BIN, ['--noEmit'], fixtureDir);
  console.log(`[${fixture.name}] Running Vite build...`);
  await runStep(`${fixture.name}: vite build`, VITE_BIN, ['build'], fixtureDir);
  const cssBytes = assertEmittedCss(fixtureDir, fixture.name);
  console.log(`[${fixture.name}] PASSED (cssBytes: ${cssBytes}, prefers-reduced-motion: true).`);
}

async function main(): Promise<void> {
  const manifestPath = path.join(REGISTRY_OUT_DIR, 'registry.json');
  if (!fs.existsSync(manifestPath)) {
    throw new Error('app/public/r/registry.json missing. Run "pnpm registry:build" first.');
  }
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as {
    readonly items: readonly { readonly name: string; readonly type: string }[];
  };
  const uiItems = manifest.items
    .filter((item) => item.type === 'registry:ui')
    .map((item) => `@rubric/${item.name}`)
    .toSorted();
  if (uiItems.length !== 20) {
    throw new Error(`Expected 20 registry:ui items, found ${uiItems.length}.`);
  }
  const installItems = ['@rubric/style', ...uiItems, '@rubric/docs'];
  const rootPkg = JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, 'package.json'), 'utf8'),
  ) as PackageJsonLite;

  const { server, baseUrl } = await startRegistryServer(REGISTRY_OUT_DIR);
  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'rubric-smoke-'));
  try {
    for (const fixture of FIXTURES) {
      await verifyFixture(tempRoot, fixture, baseUrl, rootPkg, installItems);
    }
    console.log(
      `Smoke install passed: ${FIXTURES.length} fixtures installed ${installItems.length} items each and built cleanly.`,
    );
  } finally {
    await closeServer(server);
    fs.rmSync(tempRoot, { recursive: true, force: true });
  }
}

const isDirectExecution =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isDirectExecution) {
  await main();
}
