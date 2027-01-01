import { build } from 'esbuild';
import { rm } from 'node:fs/promises';
await rm('dist', { recursive: true, force: true });
// Workspace TypeScript is bundled; npm packages stay external and are installed in the image.
const external = { name: 'external', setup(b) { b.onResolve({ filter: /^[^./]/ }, (a) => (/^[A-Za-z]:/.test(a.path) || a.path.startsWith('@aen/') ? undefined : { path: a.path, external: true })); } };
await build({ entryPoints: { server: 'src/server.ts', seed: 'src/scripts/seed.ts', 'create-admin': 'src/scripts/create-admin.ts', jobs: 'src/scripts/reconcile.ts' }, outdir: 'dist', outExtension: { '.js': '.mjs' }, bundle: true, splitting: true, platform: 'node', format: 'esm', target: 'node22', sourcemap: true, plugins: [external], logLevel: 'info' });
