// Plain-node ESM shim for '@forge/resolver'. The package is CJS with
// __esModule; node's default interop yields module.exports (a namespace
// object), while Forge/esbuild yields exports.default (the Resolver class).
// Src code does `import Resolver from '@forge/resolver'; new Resolver()`,
// so re-export the real class as default.
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const pkg = require('@forge/resolver');

const Resolver = pkg.default ?? pkg;
export default Resolver;
export const makeResolver = pkg.makeResolver;
