// The website needs its own API. Started alone, it would talk to whatever else uses the API port,
// so without an API address this starts the database, API and website together.
import { spawn } from 'node:child_process';
const own = !!process.env.API_INTERNAL_URL;
const root = new URL('../../../', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
if (!own) console.log('Starting the database, API and website together.');
const p = spawn(own ? 'next dev' : 'npm run dev', { cwd: own ? process.cwd() : decodeURIComponent(root), stdio: 'inherit', shell: true });
p.on('exit', (c) => process.exit(c ?? 1));
