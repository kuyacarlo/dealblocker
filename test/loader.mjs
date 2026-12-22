// ESM loader for `node --test`: Forge sources use extensionless relative
// imports (bundler-style) and `import Resolver from '@forge/resolver'`
// relies on esbuild CJS interop that plain node ESM does not provide.
// This hook (a) retries failed relative specifiers with .js/.mjs/.jsx and
// (b) redirects '@forge/resolver' to a shim that exposes the real default.
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const RESOLVER_SHIM = new URL('./shims/forge-resolver.mjs', import.meta.url).href;
const EXTS = ['.js', '.mjs', '.jsx'];

export async function resolve(specifier, context, nextResolve) {
  if (specifier === '@forge/resolver') {
    return { url: RESOLVER_SHIM, shortCircuit: true };
  }
  try {
    return await nextResolve(specifier, context);
  } catch (err) {
    if (
      err &&
      err.code === 'ERR_MODULE_NOT_FOUND' &&
      (specifier.startsWith('./') || specifier.startsWith('../')) &&
      context.parentURL &&
      context.parentURL.startsWith('file:')
    ) {
      const base = path.dirname(fileURLToPath(context.parentURL));
      for (const ext of EXTS) {
        const candidate = pathToFileURL(path.resolve(base, specifier + ext));
        if (existsSync(fileURLToPath(candidate))) {
          return nextResolve(specifier + ext, context);
        }
      }
      // Directory import -> <dir>/index.js
      const indexCandidate = pathToFileURL(path.resolve(base, specifier, 'index.js'));
      if (existsSync(fileURLToPath(indexCandidate))) {
        return nextResolve(specifier + '/index.js', context);
      }
    }
    throw err;
  }
}
