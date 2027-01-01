import { Fragment, type ReactNode } from 'react';
/** Small, safe formatter: text becomes React elements, never raw HTML. */
function inline(s: string): ReactNode[] {
  return s.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*\s][^*]*\*)/g).map((p, i) =>
    p.startsWith('**') && p.length > 4 ? <strong key={i}>{p.slice(2, -2)}</strong> : p.startsWith('`') && p.length > 2 ? <code key={i} className="rounded bg-tint px-1.5 py-0.5 font-mono text-[0.92em] break-words">{p.slice(1, -1)}</code> : p.startsWith('*') && p.length > 2 ? <em key={i}>{p.slice(1, -1)}</em> : <Fragment key={i}>{p}</Fragment>);
}
export function Markdown({ text, className }: { text: string; className?: string }) {
  const out: ReactNode[] = [];
  const lines = text.replace(/\r/g, '').split('\n');
  for (let i = 0; i < lines.length; ) {
    const l = lines[i]!;
    if (!l.trim()) { i++; continue; }
    if (l.startsWith('```')) { const code: string[] = []; i++; while (i < lines.length && !lines[i]!.startsWith('```')) code.push(lines[i++]!); i++; out.push(<pre key={i} className="overflow-x-auto rounded-xl bg-ink-deep p-4 font-mono text-[0.95rem] leading-relaxed text-white"><code>{code.join('\n')}</code></pre>); continue; }
    const kind = /^\s*[-•] /.test(l) ? 'ul' : /^\s*\d+[.)] /.test(l) ? 'ol' : null;
    if (kind) {
      const items: string[] = [];
      const re = kind === 'ul' ? /^\s*[-•] / : /^\s*\d+[.)] /;
      while (i < lines.length && re.test(lines[i]!)) items.push(lines[i++]!.replace(re, ''));
      const Tag = kind;
      out.push(<Tag key={i} className={`${kind === 'ul' ? 'list-disc' : 'list-decimal'} space-y-1.5 pl-6 marker:font-bold marker:text-adire`}>{items.map((t, k) => <li key={k}>{inline(t)}</li>)}</Tag>);
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && lines[i]!.trim() && !/^\s*([-•]|\d+[.)]) /.test(lines[i]!) && !lines[i]!.startsWith('```')) para.push(lines[i++]!);
    out.push(<p key={i} className="whitespace-pre-line">{inline(para.join('\n'))}</p>);
  }
  return <div className={`space-y-4 ${className ?? ''}`}>{out}</div>;
}
