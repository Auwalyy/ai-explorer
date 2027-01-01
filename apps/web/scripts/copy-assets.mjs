// Self-hosts the Python runtime and Blockly media, so children's browsers never contact a third-party CDN.
import { cpSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
const require = createRequire(import.meta.url);
const pub = new URL('../public/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const py = dirname(require.resolve('pyodide/package.json'));
mkdirSync(join(pub, 'pyodide'), { recursive: true });
for (const f of ['pyodide.mjs', 'pyodide.asm.mjs', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json']) cpSync(join(py, f), join(pub, 'pyodide', f));
cpSync(join(dirname(require.resolve('blockly')), 'media'), join(pub, 'blockly-media'), { recursive: true });
