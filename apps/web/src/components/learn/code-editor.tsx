'use client';
import { python } from '@codemirror/lang-python';
import { indentUnit } from '@codemirror/language';
import { EditorView, basicSetup } from 'codemirror';
import { useEffect, useRef } from 'react';
export default function CodeEditor({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  const host = useRef<HTMLDivElement>(null), view = useRef<EditorView | null>(null), cb = useRef(onChange);
  const first = useRef({ value, label });
  useEffect(() => { cb.current = onChange; }, [onChange]);
  useEffect(() => {
    const v = new EditorView({ doc: first.current.value, parent: host.current!, extensions: [basicSetup, python(), indentUnit.of('    '), EditorView.lineWrapping, EditorView.contentAttributes.of({ 'aria-label': first.current.label, autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false' }), EditorView.updateListener.of((u) => { if (u.docChanged) cb.current(u.state.doc.toString()); }), EditorView.theme({ '&': { backgroundColor: '#fff', border: '2px solid #d3dbf1' }, '.cm-gutters': { backgroundColor: '#eef2fc', color: '#525c8a', border: 'none', borderRadius: '10px 0 0 10px' }, '.cm-scroller': { fontFamily: 'var(--font-mono)', minHeight: '11rem', maxHeight: '60vh' }, '.cm-activeLine, .cm-activeLineGutter': { backgroundColor: '#eef2fc88' } })] });
    view.current = v;
    return () => { v.destroy(); view.current = null; };
  }, []);
  // Applies outside changes, such as Reset, without moving the cursor while the learner types.
  useEffect(() => { const v = view.current; if (v && v.state.doc.toString() !== value) v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: value } }); }, [value]);
  return <div ref={host} />;
}
