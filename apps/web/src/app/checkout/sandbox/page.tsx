'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Button, Notice } from '@/components/ui';
import { api, message } from '@/lib/api';
/** The API refuses these calls in production, where test payments cannot be switched on. */
export default function Sandbox() {
  const ref = useSearchParams().get('reference') ?? '', r = useRouter(); const [fail, setFail] = useState('');
  const go = async (outcome: 'success' | 'failed') => { try { await api(`/dev/sandbox/${encodeURIComponent(ref)}`, { body: { outcome } }); r.push(`/checkout/complete?reference=${encodeURIComponent(ref)}`); } catch (e) { setFail(message(e)); } };
  return <div className="space-y-5 rounded-3xl border-4 border-dashed border-zobo bg-white p-8"><h1 className="display-2">Test payment</h1><p>This stands in for the payment company during development. No money moves.</p>{fail && <Notice tone="bad">{fail}</Notice>}<div className="flex flex-wrap gap-3"><Button onClick={() => void go('success')}>Approve payment</Button><Button look="quiet" onClick={() => void go('failed')}>Decline payment</Button></div></div>;
}
