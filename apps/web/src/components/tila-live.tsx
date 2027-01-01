'use client';
import { useEffect, useRef, useState } from 'react';
import { cx } from '@/lib/style';
import { Tila } from './art';
import { Bubble } from './ui';
/** Tila follows the pointer with its eyes, and says something new each time it is tapped. */
export function TilaLive({ lines, className, size = 'w-44', first = 0 }: { lines: readonly string[]; className?: string; size?: string; first?: number }) {
  const box = useRef<HTMLButtonElement>(null), [n, setN] = useState(first), [hop, setHop] = useState(0);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(pointer: fine)').matches) return;
    const look = (e: PointerEvent) => { const b = box.current, eyes = b?.querySelector<SVGGElement>('.tila-eyes'); if (!b || !eyes) return; const r = b.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * 0.56), d = Math.hypot(dx, dy) || 1, k = Math.min(5, d / 40); eyes.setAttribute('transform', `translate(${(dx / d) * k} ${(dy / d) * k})`); };
    addEventListener('pointermove', look, { passive: true });
    return () => removeEventListener('pointermove', look);
  }, []);
  return <div className={cx('flex flex-col items-center gap-3', className)}><div aria-live="polite" className="w-full max-w-72"><Bubble key={n} side="bottom" className={cx('text-center', hop > 0 && 'pop')}>{lines[n % lines.length]}</Bubble></div><button ref={box} type="button" aria-label="Tila the lantern. Tap to hear something new" onClick={() => { setN(n + 1); setHop(hop + 1); }} className="rounded-3xl"><span key={hop} className={cx('block', hop > 0 ? 'pop' : 'bob')}><Tila className={size} mood={n % 3 === 1 ? 'think' : n % 3 === 2 ? 'wow' : 'happy'} /></span></button></div>;
}
