'use client';
import { useEffect, useRef } from 'react';
import type { Program } from '@aen/shared';
import { Blockly, START, theme, toolbox, toProgram } from './block-defs';
export interface CanvasHandle { highlight: (path: string | null) => void; reset: () => void }
export type Saved = Record<string, unknown>;
export default function BlockCanvas({ groups, saved, onChange, onHandle }: { groups: readonly string[]; saved: Saved | null; onChange: (s: Saved, p: Program, loose: number) => void; onHandle: (h: CanvasHandle | null) => void }) {
  const host = useRef<HTMLDivElement>(null), cb = useRef(onChange), give = useRef(onHandle), first = useRef({ groups, saved });
  useEffect(() => { cb.current = onChange; }, [onChange]);
  useEffect(() => {
    const small = window.matchMedia('(max-width: 700px)').matches;
    const ws = Blockly.inject(host.current!, { toolbox: toolbox(first.current.groups) as never, renderer: 'zelos', theme, media: '/blockly-media/', trashcan: true, /* no list of deleted blocks: its empty scrollbar covers the corner */ maxTrashcanContents: 0, sounds: false, horizontalLayout: small, toolboxPosition: small ? 'end' : 'start', zoom: { controls: !small, pinch: true, startScale: small ? 0.68 : 0.82, maxScale: 1.4, minScale: 0.45 }, move: { scrollbars: true, drag: true, wheel: false } });
    const at: { ids: Record<string, string> } = { ids: {} };
    const load = (s: Saved) => { Blockly.Events.disable(); try { Blockly.serialization.workspaces.load(s, ws); } catch { ws.clear(); Blockly.serialization.workspaces.load(START, ws); } finally { Blockly.Events.enable(); } if (!ws.getTopBlocks().some((b) => b.type === 'aen_start')) Blockly.serialization.blocks.append({ type: 'aen_start', x: 24, y: 24, deletable: false } as never, ws); at.ids = toProgram(ws).ids; };
    load(first.current.saved?.blocks ? first.current.saved : START);
    const listen = (e: Blockly.Events.Abstract) => { if (e.isUiEvent || ws.isDragging()) return; const p = toProgram(ws); at.ids = p.ids; cb.current(Blockly.serialization.workspaces.save(ws) as Saved, p.program, p.loose); };
    ws.addChangeListener(listen);
    const send = give.current;
    send({ highlight: (p) => ws.highlightBlock(p ? (at.ids[p] ?? null) : null), reset: () => { load(START); const p = toProgram(ws); cb.current(Blockly.serialization.workspaces.save(ws) as Saved, p.program, 0); } });
    const ro = new ResizeObserver(() => Blockly.svgResize(ws));
    ro.observe(host.current!);
    return () => { ro.disconnect(); send(null); ws.dispose(); };
  }, []);
  return <div ref={host} className="h-[30rem] overflow-hidden rounded-xl border-2 border-line sm:h-[27rem]" />;
}
