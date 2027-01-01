/// <reference lib="dom" />
/// <reference lib="dom.iterable" />
/**
 * Turns packages/curriculum/ebooks/*.md into A5 PDFs at apps/api/assets/ebooks/<slug>.pdf.
 *
 *   npm run ebooks:build
 *   npm run ebooks:build -- --png <folder>   also saves every page as a PNG, for checking by eye
 *
 * Pages are laid out in the browser by `paginate`, so the contents page has real page numbers and
 * the build fails if anything does not fit.
 *
 * Markdown supported: frontmatter, # to ###, paragraphs, lists, "- [ ]" checklists, tables, code fences,
 * ":::activity|example|note Title" … ":::" boxes, "___ n" for n writing lines, and {{brand}}.
 * Fence labels: "python run|app|part|bug", "output", "output error", "text". Only the first word and
 * "bug"/"error" change the look; the rest says how the sample is meant to be checked.
 */
import { mkdir, readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, type Browser } from '@playwright/test';
import { brand } from '../packages/shared/src/config.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = path.join(root, 'packages/curriculum/ebooks');
const OUT = path.join(root, 'apps/api/assets/ebooks');
const MAX_BYTES = 1.5 * 1024 * 1024;
const C = { indigo: '#1B2559', marigold: '#FFB31A', pink: '#C2255C', green: '#0B7A55', tint: '#EEF2FC', white: '#FFFFFF' };

// ---------------------------------------------------------------- Markdown

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const curly = (s: string) => s
  .replace(/(^|[\s(\[*])"/g, '$1“').replace(/"/g, '”')
  .replace(/(^|[\s(\[*“])'/g, '$1‘').replace(/'/g, '’')
  .replace(/\.\.\./g, '…');

function inline(text: string): string {
  return text.split(/(`[^`]+`)/).map((part) => part.startsWith('`') && part.length > 2
    ? `<code>${esc(part.slice(1, -1))}</code>`
    : curly(esc(part)).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/f-string/g, '<span class="whole">f-string</span>')).join('');
}

const PY = /(#.*$)|([fr]?"(?:[^"\\]|\\.)*"|[fr]?'(?:[^'\\]|\\.)*')|\b(def|return|if|elif|else|for|while|in|and|or|not|True|False)\b/gm;
const highlight = (code: string) => {
  let out = '', at = 0;
  for (const m of code.matchAll(PY)) {
    const cls = m[1] ? 'c' : m[2] ? 's' : 'k';
    out += esc(code.slice(at, m.index)) + `<span class="${cls}">${esc(m[0])}</span>`;
    at = m.index + m[0].length;
  }
  return out + esc(code.slice(at));
};

const cells = (row: string) => row.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
const BLOCK = /^(#{1,3} |```|:::|\||___ \d|- |\d+\. )/;

function render(md: string): string {
  const lines = md.split('\n');
  const out: string[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i]!;
    let m: RegExpMatchArray | null;
    if (!line.trim()) { i++; continue; }
    if ((m = line.match(/^(#{1,3}) (.+)$/))) {
      i++;
      if (m[1]!.length > 1) { out.push(`<h${m[1]!.length}>${inline(m[2]!)}</h${m[1]!.length}>`); continue; }
      const numbered = m[2]!.match(/^(\d+)\. (.+)$/);
      out.push(`<header class="chapter${numbered ? '' : ' plain'}" data-n="${numbered?.[1] ?? ''}">`
        + (numbered ? `<span class="n" aria-hidden="true">${numbered[1]}</span>` : '')
        + `<h1>${inline(numbered?.[2] ?? m[2]!)}</h1></header>`);
    } else if (line.startsWith('```')) {
      const info = line.slice(3).trim();
      const body: string[] = [];
      for (i++; i < lines.length && !lines[i]!.startsWith('```'); i++) body.push(lines[i]!);
      i++;
      const code = body.join('\n');
      if (info.startsWith('python')) {
        out.push(`<div class="code"><pre>${highlight(code)}</pre></div>`);
      } else if (info.startsWith('output')) {
        const html = `<div class="output"><span class="label">${info.includes('error') ? 'Error' : 'Output'}</span><pre>${esc(code)}</pre></div>`;
        // A program and what it prints stay together.
        if (out.at(-1)?.startsWith('<div class="code">')) out.push(`<div class="pair">${out.pop()}${html}</div>`);
        else out.push(html);
      } else out.push(`<div class="output"><pre>${esc(code)}</pre></div>`);
    } else if ((m = line.match(/^:::(activity|example|note) (.+)$/))) {
      const body: string[] = [];
      for (i++; i < lines.length && lines[i] !== ':::'; i++) body.push(lines[i]!);
      if (i >= lines.length) throw new Error(`Box is never closed: ${m[2]}`);
      i++;
      out.push(`<section class="box ${m[1]}"><h3 class="box-title">${inline(m[2]!)}</h3>${render(body.join('\n'))}</section>`);
    } else if (line.startsWith('|')) {
      const rows: string[][] = [];
      for (; i < lines.length && lines[i]!.startsWith('|'); i++) rows.push(cells(lines[i]!));
      const [head, , ...body] = rows;
      // Columns to write in need room: even widths for an empty grid, a wide last column for short answers.
      const fill = body.every((r) => !r.join('')) ? ' class="grid"' : body.every((r) => !r.at(-1)) ? ` class="fill${head!.length}"` : '';
      out.push(`<table${fill}><thead><tr>${head!.map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>`
        + body.map((r) => `<tr${r.at(-1) ? '' : ' class="write"'}>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('') + '</tbody></table>');
    } else if ((m = line.match(/^___ (\d+)$/))) {
      i++;
      out.push(`<div class="lines">${'<i></i>'.repeat(Number(m[1]))}</div>`);
    } else if (/^- /.test(line)) {
      const items: string[] = [];
      for (; i < lines.length && lines[i]!.startsWith('- '); i++) items.push(lines[i]!.slice(2));
      const check = items[0]!.startsWith('[ ] ');
      out.push(`<ul${check ? ' class="check"' : ''}>${items.map((t) => `<li>${inline(t.replace(/^\[ \] /, ''))}</li>`).join('')}</ul>`);
    } else if ((m = line.match(/^(\d+)\. /))) {
      const items: string[] = [];
      for (; i < lines.length && /^\d+\. /.test(lines[i]!); i++) items.push(lines[i]!.replace(/^\d+\. /, ''));
      out.push(`<ol start="${m[1]}">${items.map((t) => `<li>${inline(t)}</li>`).join('')}</ol>`);
    } else {
      const text: string[] = [line];
      for (i++; i < lines.length && lines[i]!.trim() && !BLOCK.test(lines[i]!); i++) text.push(lines[i]!);
      out.push(`<p>${inline(text.join(' '))}</p>`);
    }
  }
  return out.join('\n');
}

// ---------------------------------------------------------------- Artwork

/** Small seeded wobble: hand-tied and hand-painted cloth is never perfectly even. */
function wobble(seed: number) {
  let s = seed;
  return (by: number) => { s = (s * 16807) % 2147483647; return (s / 2147483647 - 0.5) * 2 * by; };
}
const f = (n: number) => n.toFixed(2);

/** Rings of dots, as made by tying the cloth round seeds. */
function rings(cx: number, cy: number, r: number, step: number, colour: string, w: (by: number) => number): string {
  // Dots are round-capped points, a few widths per cloth: far smaller in the PDF than hundreds of circles.
  const d = ['', '', ''];
  const dot = (x: number, y: number, size: number) => { d[size] += `M${f(x)} ${f(y)}h.01`; };
  dot(cx, cy, 2);
  for (let q = step; q <= r; q += step) {
    const count = Math.round((2 * Math.PI * q) / (step * 0.85));
    const from = w(3);
    for (let k = 0; k < count; k++) {
      const a = from + (k / count) * 2 * Math.PI;
      dot(cx + Math.cos(a) * q + w(0.15), cy + Math.sin(a) * q + w(0.15), Math.round(1 + w(1)));
    }
  }
  return d.map((path, k) => path && `<path d="${path}" stroke="${colour}" stroke-width="${f(step * (0.38 + k * 0.08))}" stroke-linecap="round"/>`).join('');
}
/** A comb: a bar with teeth, as drawn with starch paste. */
function comb(x: number, y: number, width: number, height: number, teeth: number, colour: string, w: (by: number) => number, up = false): string {
  const dir = up ? -1 : 1;
  let d = `M${f(x)} ${f(y)}h${f(width)}`;
  for (let k = 0; k < teeth; k++) d += `M${f(x + (k + 0.5) * (width / teeth))} ${f(y)}v${f(dir * (height + w(height * 0.07)))}`;
  return `<path d="${d}" stroke="${colour}" stroke-width="${f(width / teeth * 0.42)}" stroke-linecap="round" fill="none"/>`;
}
function spiral(cx: number, cy: number, r: number, turns: number, colour: string, width: number, flip = false, from = 0): string {
  let d = '';
  const steps = Math.round(turns * 22);
  for (let k = 0; k <= steps; k++) {
    const t = k / steps, a = from + (flip ? -1 : 1) * t * turns * 2 * Math.PI;
    d += `${k ? 'L' : 'M'}${f(cx + Math.cos(a) * r * t)} ${f(cy + Math.sin(a) * r * t)}`;
  }
  return `<path d="${d}" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
}

/** The lantern, about 44 wide and 76 tall, hanging from (0, 0). */
function lantern(frame: string, glass: string, flame: string, face: string): string {
  return `<path d="M-15 22C-20 2 20 2 15 22" fill="none" stroke="${frame}" stroke-width="2.4"/>
    <path d="M-5 9h10l3 6H-8z" fill="${frame}"/><path d="M-13 15h26l4 8H-17z" fill="${frame}"/>
    <path d="M-15 25h30c6 10 6 24 0 34h-30c-6-10-6-24 0-34z" fill="${glass}"/>
    <path d="M0 27.5c6 7 8.5 10.5 8.5 15a8.5 8.5 0 0 1-17 0c0-4.500 2.500-8 8.500-15z" fill="${flame}"/>
    <circle cx="-3.200" cy="43" r="1.250" fill="${face}"/><circle cx="3.200" cy="43" r="1.250" fill="${face}"/>
    <path d="M-2.400 46.300q2.400 2 4.800 0" fill="none" stroke="${face}" stroke-width=".9" stroke-linecap="round"/>
    <path d="M-20 25c-4 11-4 23 0 34M20 25c4 11 4 23 0 34" fill="none" stroke="${frame}" stroke-width="2"/>
    <path d="M-20 59h40l3 6h-46z" fill="${frame}"/><path d="M-17 67h34v7h-34z" fill="${frame}"/>`;
}

interface Look { accent: string; on: string; motif: (colour: string) => string; cover: () => string }
const svg = (inner: string) => `<svg class="art" viewBox="0 0 148 210" aria-hidden="true">${inner}</svg>`;

const LOOKS: Record<string, Look> = {
  // Tied circles spreading out from the light.
  'think-and-create-safely': {
    accent: C.indigo, on: C.white,
    motif: (c) => { const w = wobble(5); return [14, 42, 70].map((x) => rings(x, 15, 12, 3, c, w)).join(''); },
    cover: () => {
      const w = wobble(11);
      const small = [[10, 8], [138, 10], [6, 116], [142, 114]] as const;
      return svg(`<rect width="148" height="210" fill="${C.indigo}"/>${rings(74, 62, 76, 5.2, C.white, w)}
        <circle cx="74" cy="62" r="41" fill="${C.indigo}"/>
        ${small.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="19" fill="${C.indigo}"/>${rings(x, y, 16, 4, C.marigold, w)}`).join('')}
        <rect y="130" width="148" height="80" fill="${C.indigo}"/>
        <g transform="translate(74 24)">${lantern(C.white, C.tint, C.marigold, C.indigo)}</g>`);
    },
  },
  // Rows of combs, indented like lines of code.
  'code-without-fear': {
    accent: C.pink, on: C.white,
    motif: (c) => { const w = wobble(8); return [[2, 24], [32, 50]].map(([x, l], k) => comb(x!, 5 + k * 13, l!, 7, Math.round(l! / 3), c, w)).join('') + comb(32, 5, 24, 7, 8, c, w) + comb(2, 18, 24, 7, 8, c, w); },
    cover: () => {
      const w = wobble(21);
      const rows = [[8, 44, 0], [20, 30, 1], [20, 44, 0], [32, 22, 2], [32, 32, 0], [20, 34, 1], [8, 44, 0]] as const;
      return svg(`<rect width="148" height="210" fill="${C.pink}"/>
        ${rows.map(([x, l, tone], k) => comb(x, 92 + k * 14, l, 8.5, Math.round(l / 3.6), tone === 1 ? C.marigold : tone === 2 ? C.indigo : C.white, w)).join('')}
        <path d="M108 0V97" stroke="${C.white}" stroke-width="1.400"/>
        <circle cx="108" cy="142" r="33" fill="${C.indigo}"/>
        <g transform="translate(108 94) scale(1.150)">${lantern(C.white, C.tint, C.marigold, C.indigo)}</g>`);
    },
  },
  // A cloth divided into squares, each filled in its own way; the lantern takes the middle.
  'build-your-first-app-with-ai': {
    accent: C.green, on: C.white,
    motif: (c) => {
      const w = wobble(4);
      return [0, 1, 2].map((k) => `<rect x="${2 + k * 28}" y="3" width="24" height="24" fill="none" stroke="${c}" stroke-width="1.200"/>`).join('')
        + rings(14, 15, 9, 3, c, w) + comb(33, 9, 18, 12, 5, c, w) + spiral(70, 15, 9, 2.6, c, 1.3);
    },
    cover: () => {
      const w = wobble(31);
      const s = 29.6;
      let g = '';
      for (let row = 0; row < 5; row++) for (let col = 0; col < 5; col++) {
        if (col >= 1 && col <= 3 && row >= 1 && row <= 3) continue;
        const x = col * s, y = row * s, cx = x + s / 2, cy = y + s / 2, kind = (row * 2 + col) % 5;
        const ink = kind === 2 ? C.indigo : C.white;
        if (kind === 2) g += `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${C.marigold}"/>`;
        g += kind === 0 ? rings(cx, cy, 11, 3.6, ink, w)
          : kind === 1 ? comb(x + 5, y + 7, s - 10, 15, 6, ink, w)
          : kind === 2 ? spiral(cx, cy, 11, 3, ink, 1.6)
          : kind === 3 ? [0, 1, 2, 3].map((k) => `<path d="M${f(x + 5 + k * 6.5)} ${f(y + 5)}v${f(s - 10)}M${f(x + 5)} ${f(y + 5 + k * 6.5)}h${f(s - 10)}" stroke="${ink}" stroke-width="1.300" stroke-linecap="round"/>`).join('')
          : [4, 8, 12].map((r) => `<path d="M${f(cx)} ${f(cy - r)}L${f(cx + r)} ${f(cy)}L${f(cx)} ${f(cy + r)}L${f(cx - r)} ${f(cy)}z" fill="none" stroke="${ink}" stroke-width="1.400" stroke-linejoin="round"/>`).join('');
      }
      const lines = [0, 1, 2, 3, 4, 5].map((k) => `M0 ${f(k * s)}H148M${f(k * s)} 0V148`).join('');
      return svg(`<rect width="148" height="210" fill="${C.green}"/>${g}<path d="${lines}" stroke="${C.white}" stroke-width=".8" fill="none"/>
        <rect x="${s}" y="${s}" width="${s * 3}" height="${s * 3}" fill="${C.indigo}" stroke="${C.white}" stroke-width=".8"/>
        <g transform="translate(74 35)">${lantern(C.white, C.tint, C.marigold, C.indigo)}</g>`);
    },
  },
  // Spirals below a market awning.
  'ai-business-starter': {
    accent: C.marigold, on: C.indigo,
    motif: (c) => [15, 43, 71].map((x, k) => spiral(x, 15, 12, 3, c, 1.7, k % 2 === 1)).join(''),
    cover: () => {
      const stripe = 148 / 8;
      let awning = '';
      for (let k = 0; k < 8; k++) awning += `<path d="M${f(k * stripe)} 0h${f(stripe)}v26a${f(stripe / 2)} ${f(stripe / 2)} 0 0 1-${f(stripe)} 0z" fill="${k % 2 ? C.white : C.pink}"/>`;
      const at = [[17, 60, 15], [131, 60, 15], [22, 97, 19], [126, 97, 19]] as const;
      return svg(`<rect width="148" height="210" fill="${C.marigold}"/>
        ${at.map(([x, y, r], k) => spiral(x, y, r, 3.4, C.indigo, 2.3, k % 2 === 1, k)).join('')}
        ${awning}<path d="M74 26v18" stroke="${C.indigo}" stroke-width="1.400"/>
        <g transform="translate(74 40)">${lantern(C.indigo, C.white, C.pink, C.white)}</g>
        <rect y="126" width="148" height="84" fill="${C.indigo}"/>
        ${comb(0, 126, 148, 5, 37, C.marigold, wobble(41))}`);
    },
  },
};

// ---------------------------------------------------------------- Page design

async function fontCss(): Promise<string> {
  const load = async (pkg: string, sheet: string, family: string) => {
    const dir = path.join(root, 'node_modules/@fontsource-variable', pkg);
    const css = await readFile(path.join(dir, sheet), 'utf8');
    const faces = (css.match(/@font-face\s*\{[^}]+\}/g) ?? []).filter((face) => /-latin(-ext)?-wght-/.test(face));
    if (!faces.length) throw new Error(`No Latin fonts found in ${pkg}/${sheet}`);
    return Promise.all(faces.map(async (face) => {
      const file = face.match(/url\(["']?\.\/(files\/[^"')]+)/)![1]!;
      const data = (await readFile(path.join(dir, file))).toString('base64');
      return face.replace(/font-family:[^;]+;/, `font-family:'${family}';`).replace(/src:[^;]+;/, `src:url(data:font/woff2;base64,${data}) format('woff2');`);
    }));
  };
  return (await Promise.all([
    load('gabarito', 'index.css', 'Head'),
    load('atkinson-hyperlegible-next', 'index.css', 'Body'),
    load('atkinson-hyperlegible-next', 'wght-italic.css', 'Body'),
  ])).flat().join('\n');
}

const css = (look: Look) => `
@page { size: 148mm 210mm; margin: 0 }
* { box-sizing: border-box; margin: 0; padding: 0 }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact }
body { font: 400 10.2pt/1.5 Body, sans-serif; color: ${C.indigo}; background: #fff }
.page { position: relative; width: 148mm; height: 210mm; overflow: hidden; break-after: page; padding: 14mm 15mm 0 }
.page:last-child { break-after: auto }
.body { height: 177mm; display: flow-root }
.foot { position: absolute; left: 15mm; right: 15mm; bottom: 8mm; display: flex; justify-content: space-between; font-size: 8pt }
.foot b { font: 700 9.500pt/1 Head, Body }
h1, h2, h3, strong { font-weight: 700 }
h1, h2, h3 { font-family: Head, Body, sans-serif; line-height: 1.15; text-wrap: balance }
h2 { font-size: 14.500pt; margin: 5.500mm 0 2mm }
h3 { font-size: 11.500pt; margin: 4mm 0 1.500mm }
p, ul, ol, table, .lines, .pair, .code, .output, .box { margin-bottom: 2.800mm }
p { text-wrap: pretty }
.body > :first-child:not(.chapter) { margin-top: 0 }
ul, ol { padding-left: 5.500mm }
li { margin-bottom: 1mm; padding-left: .5mm }
li::marker { font-weight: 700 }
.check { list-style: none; padding-left: 0 }
.check li { position: relative; padding-left: 7mm; margin-bottom: 1.600mm }
.check li::before { content: ''; position: absolute; left: 0; top: .6mm; width: 3.800mm; height: 3.800mm; border: .35mm solid ${C.indigo}; border-radius: .7mm; background: #fff }
pre, code { font-family: Consolas, 'Cascadia Mono', 'DejaVu Sans Mono', 'Liberation Mono', monospace }
code { font-size: .92em; background: ${C.tint}; border-radius: .7mm; padding: 0 .8mm; overflow-wrap: anywhere }
.box.activity code, .output code { background: #fff }
pre { font-size: 8.600pt; line-height: 1.42; white-space: pre }
.code { background: ${C.indigo}; color: #fff; border-radius: 1.500mm; padding: 2.800mm 3.500mm }
.code .s { color: ${C.marigold} } .code .c { color: #C5D0F2 } .code .k { font-weight: 700 }
.output { background: ${C.tint}; border-radius: 1.500mm; padding: 2.400mm 3.500mm }
.activity .output { background: #fff }
.label { display: block; font: 700 8pt/1 Head, Body; margin-bottom: 1.500mm }
.pair > * { margin: 0 } .pair .code { border-radius: 1.500mm 1.500mm 0 0 } .pair .output { border-radius: 0 0 1.500mm 1.500mm }
.pair > :only-child { border-radius: 1.500mm !important }
table { width: 100%; border-collapse: collapse; font-size: 9.300pt; line-height: 1.35; font-variant-numeric: tabular-nums }
th { text-align: left; font-family: Head, Body; border-bottom: .5mm solid ${C.indigo}; padding: 1.200mm 2mm 1.200mm 0; vertical-align: bottom }
td { border-bottom: .2mm solid #A9B5DC; padding: 1.400mm 2mm 1.400mm 0; vertical-align: top }
.write td { height: 8mm } .write td + td { border-left: .2mm solid #A9B5DC; padding-left: 2mm }
.grid { table-layout: fixed }
.fill2 th:last-child { width: 36% } .fill3 th:last-child { width: 17% }
.whole { white-space: nowrap }
.lines i { display: block; height: 7.200mm; border-bottom: .25mm solid #7C8BC0 }
.box { border-radius: 2mm; padding: 4mm 4.500mm 1.700mm }
.box > :last-child { margin-bottom: 2.300mm }
.box-title { margin: 0 0 2mm; font-size: 12.500pt }
.box-title small { font: 400 8.500pt Body }
.activity { background: ${C.tint} }
.example { border: .4mm solid ${C.indigo} }
.note { background: ${C.marigold} }
.note code { background: #fff }
.chapter { position: relative; margin: -14mm -15mm 7mm; padding: 11mm 15mm 7mm; background: ${look.accent}; color: ${look.on}; min-height: 48mm; display: flex; flex-direction: column; justify-content: flex-end }
.chapter .n { font: 800 40pt/.9 Head, Body; margin-bottom: 2.500mm }
.chapter h1 { font-size: 22pt; line-height: 1.08 }
.chapter svg { position: absolute; right: 9mm; top: 7mm; width: 58mm; height: 20mm }
.chapter.plain { min-height: 38mm }
.chapter.plain svg { top: 5mm; width: 41mm; height: 14mm }
.toc h1 { font-size: 26pt; margin: 4mm 0 8mm }
.toc ol { list-style: none; padding: 0 }
.toc li { padding: 0; margin: 0 }
.toc a { display: grid; grid-template-columns: 9mm 1fr auto; align-items: baseline; color: inherit; text-decoration: none; padding: 1.900mm 0; border-bottom: .2mm solid #A9B5DC }
.toc a b { font: 700 11.500pt/1.3 Head, Body }
.toc .small { position: absolute; left: 15mm; right: 15mm; bottom: 17mm; font-size: 8.300pt; line-height: 1.45; margin: 0 }
.cover { padding: 0; color: #fff }
.art { position: absolute; inset: 0; width: 100%; height: 100% }
.cover .words { position: absolute; left: 13mm; right: 13mm }
.cover h1 { font-weight: 800; line-height: .98; letter-spacing: -.01em }
.cover .sub { font: 500 13pt/1.3 Head, Body; margin-top: 4mm }
.cover .who { font-size: 9pt; margin: 0 }
.cover .bottom { position: absolute; left: 13mm; right: 13mm; bottom: 10mm; display: flex; justify-content: space-between; align-items: baseline }
.cover .bottom b { font: 800 14pt/1 Head, Body }
.think-and-create-safely .words { top: 133mm } .think-and-create-safely h1 { font-size: 37pt }
.code-without-fear .words { top: 14mm; right: 46mm } .code-without-fear h1 { font-size: 40pt }
.build-your-first-app-with-ai .words { top: 153mm } .build-your-first-app-with-ai h1 { font-size: 31pt }
.ai-business-starter .words { top: 140mm } .ai-business-starter h1 { font-size: 36pt }
#source { position: absolute; left: -400mm; width: 118mm }
`;

// ---------------------------------------------------------------- Pagination (runs in the browser)

function paginate(opts: { title: string; motif: string }): { pages: number; problems: string[] } {
  const source = document.getElementById('source')!;
  const book = document.getElementById('book')!;
  const problems: string[] = [];
  const toc: { n: string; title: string; page: number; id: string }[] = [];
  let body!: HTMLElement;

  const newPage = () => {
    const page = document.createElement('div');
    page.className = 'page';
    page.innerHTML = `<div class="body"></div><div class="foot"><span>${opts.title}</span><b>${book.children.length + 1}</b></div>`;
    book.append(page);
    body = page.firstElementChild as HTMLElement;
  };
  const used = () => {
    const last = body.lastElementChild;
    return last ? last.getBoundingClientRect().bottom - body.getBoundingClientRect().top : 0;
  };
  const room = () => body.clientHeight;
  const fits = () => used() <= room() + 0.5;
  /** Must not be the last thing on a page or in a box: headings, lead-ins, questions above writing lines. */
  const keeps = (el: Element | null | undefined): boolean => !!el && el.hasAttribute('data-keep');
  const markKeeps = (parent: Element) => {
    for (const el of parent.children) {
      if (el.matches('section, .pair')) markKeeps(el);
      const text = (el.textContent ?? '').trim();
      const lead = el.matches('p') && (text.endsWith(':') || text.endsWith('?') && text.length < 110) && !!el.nextElementSibling;
      const opens = el.matches('p') && text.length < 150 && !!el.nextElementSibling?.matches('.pair, .code, .output, table, .check');
      if (el.matches('h2, h3, header') || lead || opens || (el.nextElementSibling?.matches('.lines') && el.matches('p, ol'))) el.setAttribute('data-keep', '');
    }
  };
  const canSplit = (el: Element) => el.matches('ul, ol, table, section');

  /** Moves as much of `el` as fits into `into`. Returns true if something useful was placed; `el` keeps the rest. */
  const split = (el: HTMLElement, into: HTMLElement): boolean => {
    const part = el.cloneNode(false) as HTMLElement;
    into.append(part);
    let from: HTMLElement = el, to: HTMLElement = part;
    if (el.matches('table')) {
      part.append(el.querySelector('thead')!.cloneNode(true));
      from = el.querySelector('tbody')!;
      to = document.createElement('tbody');
      part.append(to);
    }
    while (from.firstElementChild) {
      const child = from.firstElementChild as HTMLElement;
      to.append(child);
      if (fits()) continue;
      child.remove();
      from.prepend(child);
      if (canSplit(child)) split(child, to);
      break;
    }
    while (keeps(to.lastElementChild)) from.prepend(to.lastElementChild!);
    const least = el.matches('section') ? 3 : 2;
    const placed = to.children.length;
    if (placed < least || (from.children.length < 2 && !el.matches('section'))) {
      while (to.lastElementChild) from.prepend(to.lastElementChild);
      part.remove();
      return false;
    }
    if (el.matches('ol')) (el as HTMLOListElement).start = (part as HTMLOListElement).start + placed;
    if (el.matches('section')) {
      const title = part.querySelector('.box-title')!.cloneNode(true) as HTMLElement;
      if (!title.querySelector('small')) title.insertAdjacentHTML('beforeend', ' <small>(continued)</small>');
      el.prepend(title);
    }
    return true;
  };

  const place = (el: HTMLElement): void => {
    const before = used();
    body.append(el);
    if (fits()) return;
    const height = el.getBoundingClientRect().height;
    el.remove();
    const free = room() - before;
    if (canSplit(el) && (free > room() * 0.3 || height > room()) && split(el, body)) { newPage(); place(el); return; }
    if (!before) { problems.push(`Too tall for a page: ${(el.textContent ?? '').slice(0, 60)}`); body.append(el); newPage(); return; }
    const carry: Element[] = [];
    while (body.children.length > 1 && keeps(body.lastElementChild)) { carry.unshift(body.lastElementChild!); body.lastElementChild!.remove(); }
    newPage();
    body.append(...carry);
    place(el);
  };

  markKeeps(source);
  let contents: HTMLElement | undefined;
  for (const el of [...source.children] as HTMLElement[]) {
    if (el.matches('.chapter')) {
      if (!contents) { newPage(); contents = body; contents.parentElement!.classList.add('toc'); }
      newPage();
      el.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 86 30" aria-hidden="true">${opts.motif}</svg>`);
      el.id = `part-${toc.length + 1}`;
      toc.push({ n: el.dataset.n ?? '', title: el.querySelector('h1')!.innerHTML, page: book.children.length, id: el.id });
    }
    place(el);
  }
  source.remove();
  const note = document.getElementById('small-print')!;
  contents!.innerHTML = `<h1>Contents</h1><ol>${toc.map((t) => `<li><a href="#${t.id}"><b>${t.n}</b><span>${t.title}</span><b>${t.page}</b></a></li>`).join('')}</ol>`;
  contents!.append(note);

  // Nothing may be cut off, and no heading may end a page.
  for (const [k, page] of [...book.children].entries()) {
    const inner = page.querySelector<HTMLElement>('.body');
    if (!inner) continue;
    const box = inner.getBoundingClientRect();
    if (!inner.children.length) problems.push(`Page ${k + 1} is empty`);
    if (keeps(inner.lastElementChild)) problems.push(`Page ${k + 1} ends with a heading or lead-in`);
    for (const el of inner.querySelectorAll<HTMLElement>('*')) {
      if (el.closest('svg, .chapter, #small-print')) continue;
      const r = el.getBoundingClientRect();
      if (r.right > box.right + 1 || r.bottom > box.bottom + 1 || el.scrollWidth > el.clientWidth + 1 && el.matches('pre')) {
        problems.push(`Page ${k + 1} overflows at: ${(el.textContent ?? '').slice(0, 60)}`);
      }
    }
  }
  return { pages: book.children.length, problems };
}

// ---------------------------------------------------------------- Build

async function build(browser: Browser, file: string, fonts: string, pngDir?: string) {
  const text = (await readFile(path.join(SOURCE, file), 'utf8')).replace(/\r\n/g, '\n').replaceAll('{{brand}}', brand.name);
  const [, front, markdown] = text.match(/^---\n([\s\S]+?)\n---\n([\s\S]+)$/) ?? [];
  if (!front || !markdown) throw new Error(`${file}: missing frontmatter`);
  const meta = Object.fromEntries(front.split('\n').map((l) => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 1).trim()]));
  for (const key of ['title', 'subtitle', 'audience', 'slug', 'description']) if (!meta[key]) throw new Error(`${file}: frontmatter needs "${key}"`);
  const slug = meta.slug!;
  const look = LOOKS[slug];
  if (!look) throw new Error(`${file}: no cover design for "${slug}"`);

  const html = `<!doctype html><html lang="en-NG"><head><meta charset="utf-8"><title>${esc(meta.title!)}</title>
    <meta name="description" content="${esc(meta.description!).replace(/"/g, '&quot;')}"><style>${fonts}${css(look)}</style></head><body>
    <main id="book"><div class="page cover ${slug}">${look.cover()}
      <div class="words"><h1>${inline(meta.title!)}</h1><p class="sub">${inline(meta.subtitle!)}</p></div>
      <div class="bottom"><p class="who">${inline(meta.audience!)}</p><b>${esc(brand.name)}</b></div></div></main>
    <div id="source">${render(markdown)}</div>
    <p id="small-print" class="small">Published by ${esc(brand.name)}. The people, places and prices in the stories are invented. AI replies shown in this book were written for it; they are examples, not live answers.</p>
    </body></html>`;

  const page = await browser.newPage({ viewport: { width: 560, height: 794 }, deviceScaleFactor: pngDir ? 1.5 : 1 });
  try {
    await page.setContent(html);
    // tsx wraps named functions in a helper that does not exist in the page.
    await page.evaluate('globalThis.__name = (fn) => fn; Promise.all([...document.fonts].map((f) => f.load()))');
    const { pages, problems } = await page.evaluate(paginate, { title: inline(meta.title!), motif: look.motif(look.on) });
    if (pngDir) {
      await mkdir(path.join(pngDir, slug), { recursive: true });
      for (const [k, sheet] of (await page.locator('.page').all()).entries()) {
        await sheet.screenshot({ path: path.join(pngDir, slug, `${String(k + 1).padStart(2, '0')}.png`) });
      }
    }
    if (problems.length) throw new Error(`${file}:\n  ${problems.join('\n  ')}`);
    const out = path.join(OUT, `${slug}.pdf`);
    const pdf = await page.pdf({ path: out, preferCSSPageSize: true, printBackground: true, tagged: true, outline: true });
    const printed = (pdf.toString('latin1').match(/\/Type\s*\/Page\b/g) ?? []).length;
    if (printed !== pages) throw new Error(`${file}: laid out ${pages} pages but the PDF has ${printed}`);
    const { size } = await stat(out);
    if (size > MAX_BYTES) throw new Error(`${file}: PDF is ${(size / 1048576).toFixed(2)} MB, over the 1.5 MB limit`);
    return `${slug}.pdf  ${pages} pages  ${Math.round(size / 1024)} KB`;
  } finally {
    await page.close();
  }
}

const started = Date.now();
const flag = process.argv.indexOf('--png');
const pngDir = flag > 0 ? process.argv[flag + 1] : undefined;
if (flag > 0 && !pngDir) throw new Error('--png needs a folder');
await mkdir(OUT, { recursive: true });
const files = (await readdir(SOURCE)).filter((name) => name.endsWith('.md'));
const fonts = await fontCss();
const browser = await chromium.launch();
try {
  const results = await Promise.allSettled(files.map((file) => build(browser, file, fonts, pngDir)));
  for (const r of results) {
    if (r.status === 'fulfilled') console.log(r.value);
    else { console.error(r.reason instanceof Error ? r.reason.message : r.reason); process.exitCode = 1; }
  }
} finally {
  await browser.close();
}
console.log(`Finished in ${((Date.now() - started) / 1000).toFixed(1)} s`);
