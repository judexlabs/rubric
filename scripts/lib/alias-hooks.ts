import fs from 'node:fs';
import { registerHooks } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const LIB_PREFIX = '@/lib/';
const LIB_ROOT = path.resolve(import.meta.dirname, '../../registry/default/lib');

function resolveLibCandidate(rest: string): string | undefined {
  const basePath = path.resolve(LIB_ROOT, rest);
  if (basePath !== LIB_ROOT && !basePath.startsWith(`${LIB_ROOT}${path.sep}`)) {
    return undefined;
  }
  const candidates = rest.endsWith('.ts')
    ? [basePath]
    : [`${basePath}.ts`, path.join(basePath, 'index.ts')];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate;
    }
  }
  return undefined;
}

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith(LIB_PREFIX)) {
      const rest = specifier.slice(LIB_PREFIX.length);
      const resolvedPath = resolveLibCandidate(rest);
      if (resolvedPath !== undefined) {
        return {
          url: pathToFileURL(resolvedPath).href,
          shortCircuit: true,
        };
      }
    }
    return nextResolve(specifier, context);
  },
});
