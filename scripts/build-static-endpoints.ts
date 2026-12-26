import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { renderLlmsTxt, renderRouteMarkdown } from '../app/src/catalog/markdown.ts';
import { ALL_MARKDOWN_ROUTES, getMarkdownPathForRoute } from '../app/src/config/routes.ts';

async function fileExists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

function resolveSafeTarget(resolvedClientDir: string, relativePath: string): string {
  const trimmed = relativePath.replace(/^\/+/, '');
  const targetPath = path.resolve(resolvedClientDir, trimmed);
  if (!targetPath.startsWith(`${resolvedClientDir}${path.sep}`)) {
    throw new Error(`Refusing to write outside client output directory: ${relativePath}`);
  }
  return targetPath;
}

async function normalizeNotFoundHtml(resolvedClientDir: string): Promise<void> {
  const nestedNotFound = resolveSafeTarget(resolvedClientDir, '404/index.html');
  const flatNotFound = resolveSafeTarget(resolvedClientDir, '404.html');

  if (!(await fileExists(nestedNotFound))) {
    return;
  }

  if (!(await fileExists(flatNotFound))) {
    await fs.rename(nestedNotFound, flatNotFound);
  }

  const nestedDir = path.dirname(nestedNotFound);
  const remaining = await fs.readdir(nestedDir);
  if (remaining.length === 0) {
    await fs.rmdir(nestedDir);
  }
}

export async function buildStaticEndpoints(
  clientDir: string = path.resolve('dist/client'),
): Promise<void> {
  const resolvedClientDir = path.resolve(clientDir);
  await fs.mkdir(resolvedClientDir, { recursive: true });
  await normalizeNotFoundHtml(resolvedClientDir);

  for (const route of ALL_MARKDOWN_ROUTES) {
    const mdPath = getMarkdownPathForRoute(route);
    if (mdPath === null) {
      throw new Error(`Unable to resolve Markdown path for route: ${route}`);
    }
    const content = renderRouteMarkdown(route);
    if (content === null) {
      throw new Error(`Unable to render Markdown content for route: ${route}`);
    }
    const targetPath = resolveSafeTarget(resolvedClientDir, mdPath);
    await fs.mkdir(path.dirname(targetPath), { recursive: true });
    await fs.writeFile(targetPath, content, 'utf8');
  }

  const llmsTargetPath = resolveSafeTarget(resolvedClientDir, 'llms.txt');
  await fs.writeFile(llmsTargetPath, renderLlmsTxt(), 'utf8');
}

const isDirectExecution =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isDirectExecution) {
  await buildStaticEndpoints();
  console.log(
    `Emitted ${ALL_MARKDOWN_ROUTES.length} static Markdown mirrors and dist/client/llms.txt.`,
  );
}
