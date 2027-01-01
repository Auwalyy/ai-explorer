import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { AwsClient } from 'aws4fetch';
import { env } from '../env';
import { ApiError } from './http';

const KEY = /^[a-z0-9][a-z0-9/_.-]{0,200}$/;
const here = dirname(fileURLToPath(import.meta.url));
/** Works from src/lib in development and from dist in the built server. */
const assets = [resolve(here, '../../assets'), resolve(here, '../assets')].find((p) => existsSync(p)) ?? resolve(here, '../assets');
const inside = (root: string, key: string) => {
  const p = resolve(root, key);
  if (!KEY.test(key) || key.includes('..') || !p.startsWith(resolve(root) + sep)) throw new Error('Invalid storage key');
  return p;
};
const s3 = () => new AwsClient({ accessKeyId: env.S3_ACCESS_KEY_ID!, secretAccessKey: env.S3_SECRET_ACCESS_KEY!, region: env.S3_REGION, service: 's3' });
const url = (key: string) => { if (!KEY.test(key) || key.includes('..')) throw new Error('Invalid storage key'); return `${env.S3_ENDPOINT!.replace(/\/$/, '')}/${env.S3_BUCKET}/${key}`; };

export async function putFile(key: string, body: Buffer, contentType: string) {
  if (env.STORAGE_PROVIDER === 'off') throw new ApiError(503, 'uploads_off', 'File uploads are not set up on this site yet.');
  if (env.STORAGE_PROVIDER === 's3') {
    const r = await s3().fetch(url(key), { method: 'PUT', body: new Uint8Array(body), headers: { 'content-type': contentType } });
    if (!r.ok) throw new Error(`Storage upload failed (${r.status})`);
    return;
  }
  const p = inside(env.STORAGE_LOCAL_DIR, key);
  await mkdir(dirname(p), { recursive: true });
  await writeFile(p, body);
}
/** Keys starting "builtin:" are files shipped with the application. */
export async function getFile(key: string): Promise<Buffer | null> {
  try {
    if (key.startsWith('builtin:')) return await readFile(inside(assets, key.slice(8)));
    if (env.STORAGE_PROVIDER === 's3') {
      const r = await s3().fetch(url(key));
      if (r.status === 404) return null;
      if (!r.ok) throw new Error(`Storage read failed (${r.status})`);
      return Buffer.from(await r.arrayBuffer());
    }
    if (env.STORAGE_PROVIDER === 'off') return null;
    return await readFile(inside(env.STORAGE_LOCAL_DIR, key));
  } catch (e) { if ((e as NodeJS.ErrnoException).code === 'ENOENT') return null; throw e; }
}

const SIG: { type: string; ext: string; test: (b: Buffer) => boolean }[] = [
  { type: 'image/png', ext: 'png', test: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  { type: 'image/jpeg', ext: 'jpg', test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { type: 'image/webp', ext: 'webp', test: (b) => b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP' },
  { type: 'application/pdf', ext: 'pdf', test: (b) => b.toString('latin1', 0, 5) === '%PDF-' },
  { type: 'audio/mpeg', ext: 'mp3', test: (b) => b.toString('latin1', 0, 3) === 'ID3' || (b[0] === 0xff && (b[1]! & 0xe0) === 0xe0) },
  { type: 'video/mp4', ext: 'mp4', test: (b) => b.toString('latin1', 4, 8) === 'ftyp' },
];
/** Trusts the bytes, never the name or declared type. SVG and HTML are refused because they can carry scripts. */
export const sniff = (b: Buffer) => SIG.find((s) => b.length > 12 && s.test(b)) ?? null;
