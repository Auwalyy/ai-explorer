// On Windows, editors often open folders as "c:\..." while Node resolves "C:\...". Vitest then loads twice and fails.
import { spawn } from 'node:child_process';
const cwd = process.cwd().replace(/^[a-z]:/, (d) => d.toUpperCase());
spawn(process.execPath, [`${cwd}/node_modules/vitest/vitest.mjs`, 'run', ...process.argv.slice(2)], { cwd, stdio: 'inherit' }).on('exit', (c) => process.exit(c ?? 1));
